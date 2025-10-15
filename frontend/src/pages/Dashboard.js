import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiClock, FiUsers, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();
  const { connected } = useSocket();
  const [queueStatus, setQueueStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    fetchQueueStatus();
  }, []);

  const fetchQueueStatus = async () => {
    try {
      const response = await axios.get('/api/queue/my-status');
      setQueueStatus(response.data.data);
    } catch (error) {
      console.error('Error fetching queue status:', error);
    } finally {
      setLoading(false);
    }
  };

  const joinQueue = async (serviceType) => {
    setJoining(true);
    try {
      const response = await axios.post('/api/queue/join', { serviceType });
      setQueueStatus(response.data.data);
      toast.success('Successfully joined the queue!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to join queue');
    } finally {
      setJoining(false);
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
      case 'waiting': return <FiClock className="w-4 h-4" />;
      case 'called': return <FiAlertCircle className="w-4 h-4" />;
      case 'served': return <FiCheckCircle className="w-4 h-4" />;
      default: return <FiUsers className="w-4 h-4" />;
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
      {/* Welcome Section */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user.name}!
            </h1>
            <p className="text-gray-600 mt-1">
              Manage your queue status and join new queues
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm text-gray-600">
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Queue Status */}
      {queueStatus ? (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Queue Status</h2>
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="text-3xl font-bold text-primary-600">
                  #{queueStatus.tokenNumber}
                </div>
                <div>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(queueStatus.status)}`}>
                    {getStatusIcon(queueStatus.status)}
                    <span className="ml-1 capitalize">{queueStatus.status}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Service: {queueStatus.serviceType}
                  </p>
                </div>
              </div>
            </div>

            {queueStatus.position && (
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  Your position in queue: <span className="font-semibold">{queueStatus.position}</span>
                </p>
                <p className="text-sm text-gray-600">
                  Estimated wait time: <span className="font-semibold">{queueStatus.estimatedWaitTime} minutes</span>
                </p>
              </div>
            )}

            {queueStatus.counter && (
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  Counter: <span className="font-semibold">{queueStatus.counter.name}</span>
                </p>
                {queueStatus.calledAt && (
                  <p className="text-sm text-gray-600">
                    Called at: <span className="font-semibold">
                      {new Date(queueStatus.calledAt).toLocaleTimeString()}
                    </span>
                  </p>
                )}
              </div>
            )}

            {queueStatus.status === 'waiting' && (
              <button
                onClick={cancelQueue}
                className="btn-danger"
              >
                Cancel Queue
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Join Queue</h2>
          <p className="text-gray-600 mb-6">
            Select a service type to join the queue
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => joinQueue('general')}
              disabled={joining}
              className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiUsers className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">General</h3>
                  <p className="text-sm text-gray-600">Standard service</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => joinQueue('priority')}
              disabled={joining}
              className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <FiAlertCircle className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Priority</h3>
                  <p className="text-sm text-gray-600">Faster service</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => joinQueue('express')}
              disabled={joining}
              className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <FiCheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Express</h3>
                  <p className="text-sm text-gray-600">Quick service</p>
                </div>
              </div>
            </button>
          </div>

          {joining && (
            <div className="mt-4 text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto"></div>
              <p className="text-sm text-gray-600 mt-2">Joining queue...</p>
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={fetchQueueStatus}
            className="btn-secondary"
          >
            Refresh Status
          </button>
          {queueStatus && (
            <button
              onClick={() => window.location.href = '/queue-status'}
              className="btn-primary"
            >
              View Detailed Status
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
