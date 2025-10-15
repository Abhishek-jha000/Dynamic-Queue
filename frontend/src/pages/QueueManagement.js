import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiRefreshCw, FiCheckCircle, FiClock, FiUsers } from 'react-icons/fi';

const QueueManagement = () => {
  const { user } = useAuth();
  const { connected, emitTokenCalled, emitTokenServed } = useSocket();
  const [queues, setQueues] = useState([]);
  const [counters, setCounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCounter, setSelectedCounter] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setRefreshing(true);
      await Promise.all([
        fetchQueues(),
        fetchCounters()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchQueues = async () => {
    try {
      const response = await axios.get('/api/queue/all');
      setQueues(response.data.data);
    } catch (error) {
      console.error('Error fetching queues:', error);
    }
  };

  const fetchCounters = async () => {
    try {
      const response = await axios.get('/api/counters');
      setCounters(response.data.data);
    } catch (error) {
      console.error('Error fetching counters:', error);
    }
  };

  const callNextToken = async (counterId) => {
    try {
      const response = await axios.put('/api/queue/call-next', { counterId });
      const tokenData = response.data.data;
      
      toast.success(`Token ${tokenData.tokenNumber} called successfully`);
      fetchQueues();
      
      // Emit socket event
      emitTokenCalled({
        tokenNumber: tokenData.tokenNumber,
        counterName: tokenData.counter?.name,
        userId: tokenData.user._id,
        user: tokenData.user
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to call next token');
    }
  };

  const markAsServed = async (tokenId) => {
    try {
      const response = await axios.put(`/api/queue/serve/${tokenId}`);
      const tokenData = response.data.data;
      
      toast.success(`Token ${tokenData.tokenNumber} marked as served`);
      fetchQueues();
      
      // Emit socket event
      emitTokenServed({
        tokenNumber: tokenData.tokenNumber,
        userId: tokenData.user._id,
        user: tokenData.user
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark as served');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'waiting': return 'text-yellow-600 bg-yellow-100';
      case 'called': return 'text-blue-600 bg-blue-100';
      case 'served': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'waiting': return <FiClock className="w-4 h-4" />;
      case 'called': return <FiUsers className="w-4 h-4" />;
      case 'served': return <FiCheckCircle className="w-4 h-4" />;
      default: return <FiClock className="w-4 h-4" />;
    }
  };

  const filteredQueues = queues.filter(queue => {
    if (filter !== 'all' && queue.status !== filter) return false;
    if (selectedCounter && queue.counter?._id !== selectedCounter) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Queue Management</h1>
          <p className="text-gray-600 mt-1">
            Manage and monitor all queue tokens
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm text-gray-600">
              {connected ? 'Live Updates' : 'Offline'}
            </span>
          </div>
          <button
            onClick={fetchData}
            disabled={refreshing}
            className="btn-secondary flex items-center space-x-2"
          >
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="waiting">Waiting</option>
              <option value="called">Called</option>
              <option value="served">Served</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Counter
            </label>
            <select
              value={selectedCounter}
              onChange={(e) => setSelectedCounter(e.target.value)}
              className="input-field"
            >
              <option value="">All Counters</option>
              {counters.map((counter) => (
                <option key={counter._id} value={counter._id}>
                  {counter.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Counters Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Call Next Token</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {counters.filter(c => c.isActive).map((counter) => (
            <div key={counter._id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{counter.name}</h4>
                <span className="text-sm text-green-600 font-medium">Active</span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Services: {counter.serviceTypes.join(', ')}
              </p>
              <p className="text-sm text-gray-600 mb-3">
                Current Token: #{counter.currentToken || 'None'}
              </p>
              <button
                onClick={() => callNextToken(counter._id)}
                className="w-full btn-primary text-sm"
              >
                Call Next Token
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Queues Table */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          All Queues ({filteredQueues.length})
        </h3>
        {filteredQueues.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Token
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Counter
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joined At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredQueues.map((queue) => (
                  <tr key={queue._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{queue.tokenNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{queue.user.name}</div>
                        <div className="text-gray-500">{queue.user.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                      {queue.serviceType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(queue.status)}`}>
                        {getStatusIcon(queue.status)}
                        <span className="ml-1 capitalize">{queue.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {queue.counter?.name || 'Not assigned'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(queue.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {queue.status === 'called' && (
                        <button
                          onClick={() => markAsServed(queue._id)}
                          className="text-green-600 hover:text-green-900"
                        >
                          Mark as Served
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <FiUsers className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No queues found</h3>
            <p className="mt-1 text-sm text-gray-500">
              No queues match your current filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QueueManagement;
