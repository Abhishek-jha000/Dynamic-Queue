import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiUsers, FiClock, FiCheckCircle, FiSettings, FiRefreshCw } from 'react-icons/fi';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { connected } = useSocket();
  const [stats, setStats] = useState({
    totalQueues: 0,
    waitingQueues: 0,
    calledQueues: 0,
    servedQueues: 0,
    totalCounters: 0,
    activeCounters: 0
  });
  const [recentQueues, setRecentQueues] = useState([]);
  const [counters, setCounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setRefreshing(true);
      await Promise.all([
        fetchQueueStats(),
        fetchRecentQueues(),
        fetchCounters()
      ]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchQueueStats = async () => {
    try {
      const response = await axios.get('/api/queue/all');
      const queues = response.data.data;
      
      setStats(prev => ({
        ...prev,
        totalQueues: queues.length,
        waitingQueues: queues.filter(q => q.status === 'waiting').length,
        calledQueues: queues.filter(q => q.status === 'called').length,
        servedQueues: queues.filter(q => q.status === 'served').length
      }));
    } catch (error) {
      console.error('Error fetching queue stats:', error);
    }
  };

  const fetchRecentQueues = async () => {
    try {
      const response = await axios.get('/api/queue/all?status=waiting');
      setRecentQueues(response.data.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching recent queues:', error);
    }
  };

  const fetchCounters = async () => {
    try {
      const response = await axios.get('/api/counters');
      const countersData = response.data.data;
      
      setCounters(countersData);
      setStats(prev => ({
        ...prev,
        totalCounters: countersData.length,
        activeCounters: countersData.filter(c => c.isActive).length
      }));
    } catch (error) {
      console.error('Error fetching counters:', error);
    }
  };

  const callNextToken = async (counterId) => {
    try {
      const response = await axios.put('/api/queue/call-next', { counterId });
      toast.success(`Token ${response.data.data.tokenNumber} called successfully`);
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to call next token');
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
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back, {user.name}. Manage your queue system.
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
            onClick={fetchDashboardData}
            disabled={refreshing}
            className="btn-secondary flex items-center space-x-2"
          >
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiUsers className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Queues</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalQueues}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiClock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Waiting</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.waitingQueues}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiSettings className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Called</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.calledQueues}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FiCheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Served</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.servedQueues}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Counter Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Counter Overview</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Counters</span>
              <span className="font-semibold">{stats.totalCounters}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Active Counters</span>
              <span className="font-semibold text-green-600">{stats.activeCounters}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Inactive Counters</span>
              <span className="font-semibold text-red-600">{stats.totalCounters - stats.activeCounters}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => window.location.href = '/admin/counters'}
              className="w-full btn-primary text-left"
            >
              Manage Counters
            </button>
            <button
              onClick={() => window.location.href = '/admin/queue'}
              className="w-full btn-secondary text-left"
            >
              Queue Management
            </button>
          </div>
        </div>
      </div>

      {/* Recent Queues */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Waiting Queues</h3>
        {recentQueues.length > 0 ? (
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
                    Joined At
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentQueues.map((queue) => (
                  <tr key={queue._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{queue.tokenNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {queue.user.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                      {queue.serviceType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(queue.status)}`}>
                        {queue.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(queue.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No waiting queues at the moment</p>
        )}
      </div>

      {/* Active Counters */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Active Counters</h3>
        {counters.filter(c => c.isActive).length > 0 ? (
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
        ) : (
          <p className="text-gray-500 text-center py-4">No active counters</p>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
