import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiClock, FiUsers, FiCheckCircle, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

const QueueStatus = () => {
  const { user } = useAuth();
  const { connected } = useSocket();
  const [queueStatus, setQueueStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchQueueStatus();
  }, []);

  const fetchQueueStatus = async () => {
    try {
      setRefreshing(true);
      const response = await axios.get('/api/queue/my-status');
      setQueueStatus(response.data.data);
    } catch (error) {
      console.error('Error fetching queue status:', error);
      toast.error('Failed to fetch queue status');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const cancelQueue = async () => {
    try {
      await axios.put('/api/queue/cancel');
      setQueueStatus(null);
      toast.success('Queue cancelled successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel queue');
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
      case 'waiting': return <FiClock className="w-5 h-5" />;
      case 'called': return <FiAlertCircle className="w-5 h-5" />;
      case 'served': return <FiCheckCircle className="w-5 h-5" />;
      default: return <FiUsers className="w-5 h-5" />;
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!queueStatus) {
    return (
      <div className="text-center py-12">
        <FiUsers className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No active queue</h3>
        <p className="mt-1 text-sm text-gray-500">
          You don't have any active queue at the moment.
        </p>
        <div className="mt-6">
          <button
            onClick={() => window.location.href = '/'}
            className="btn-primary"
          >
            Join Queue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Queue Status</h1>
          <p className="text-gray-600 mt-1">
            Track your current position in the queue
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
            onClick={fetchQueueStatus}
            disabled={refreshing}
            className="btn-secondary flex items-center space-x-2"
          >
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Token Information */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Token Information</h2>
            <p className="text-gray-600">Your current token details</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-primary-600">
              #{queueStatus.tokenNumber}
            </div>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mt-2 ${getStatusColor(queueStatus.status)}`}>
              {getStatusIcon(queueStatus.status)}
              <span className="ml-1 capitalize">{queueStatus.status}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Service Type</label>
              <p className="mt-1 text-sm text-gray-900 capitalize">{queueStatus.serviceType}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Joined At</label>
              <p className="mt-1 text-sm text-gray-900">{formatTime(queueStatus.createdAt)}</p>
            </div>
            {queueStatus.estimatedWaitTime > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Estimated Wait Time</label>
                <p className="mt-1 text-sm text-gray-900">{queueStatus.estimatedWaitTime} minutes</p>
              </div>
            )}
          </div>
          <div className="space-y-4">
            {queueStatus.position && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Position in Queue</label>
                <p className="mt-1 text-sm text-gray-900">{queueStatus.position}</p>
              </div>
            )}
            {queueStatus.counter && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Assigned Counter</label>
                <p className="mt-1 text-sm text-gray-900">{queueStatus.counter.name}</p>
              </div>
            )}
            {queueStatus.calledAt && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Called At</label>
                <p className="mt-1 text-sm text-gray-900">{formatTime(queueStatus.calledAt)}</p>
              </div>
            )}
            {queueStatus.servedAt && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Served At</label>
                <p className="mt-1 text-sm text-gray-900">{formatTime(queueStatus.servedAt)}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Messages */}
      {queueStatus.status === 'waiting' && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center space-x-3">
            <FiClock className="w-6 h-6 text-blue-600" />
            <div>
              <h3 className="text-lg font-medium text-blue-900">Waiting in Queue</h3>
              <p className="text-blue-700">
                Your token is in the queue. Please wait for your turn to be called.
                {queueStatus.position && ` You are position ${queueStatus.position} in the queue.`}
              </p>
            </div>
          </div>
        </div>
      )}

      {queueStatus.status === 'called' && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-center space-x-3">
            <FiAlertCircle className="w-6 h-6 text-yellow-600" />
            <div>
              <h3 className="text-lg font-medium text-yellow-900">Your Turn!</h3>
              <p className="text-yellow-700">
                Your token has been called. Please proceed to {queueStatus.counter?.name || 'the assigned counter'}.
              </p>
            </div>
          </div>
        </div>
      )}

      {queueStatus.status === 'served' && (
        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center space-x-3">
            <FiCheckCircle className="w-6 h-6 text-green-600" />
            <div>
              <h3 className="text-lg font-medium text-green-900">Service Completed</h3>
              <p className="text-green-700">
                Your service has been completed. Thank you for using our queue system!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Actions</h3>
        <div className="flex flex-wrap gap-4">
          {queueStatus.status === 'waiting' && (
            <button
              onClick={cancelQueue}
              className="btn-danger"
            >
              Cancel Queue
            </button>
          )}
          <button
            onClick={fetchQueueStatus}
            disabled={refreshing}
            className="btn-secondary flex items-center space-x-2"
          >
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Status</span>
          </button>
          <button
            onClick={() => window.location.href = '/'}
            className="btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default QueueStatus;
