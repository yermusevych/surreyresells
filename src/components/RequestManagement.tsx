'use client';

import { useState, useEffect } from 'react';
import { Request, Comment } from '@/types';
import { Modal, Toast } from './Modal';

interface RequestManagementProps {
  refreshTrigger?: number;
}

export default function RequestManagement({ refreshTrigger }: RequestManagementProps) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [showFiltered, setShowFiltered] = useState(false);

  // Modal and Toast state
  const [modal, setModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm?: () => void;
    type?: 'danger' | 'warning' | 'info';
  }>({
    isOpen: false,
    title: '',
    message: '',
  });

  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  }>({
    show: false,
    message: '',
    type: 'info',
  });

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setToast({ show: true, message, type });
  };

  const hideToast = () => {
    setToast({ show: false, message: '', type: 'info' });
  };

  const showModal = (
    title: string,
    message: string,
    onConfirm?: () => void,
    type: 'danger' | 'warning' | 'info' = 'info'
  ) => {
    setModal({ isOpen: true, title, message, onConfirm, type });
  };

  const hideModal = () => {
    setModal({ isOpen: false, title: '', message: '', onConfirm: undefined });
  };

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/requests');
      if (!response.ok) {
        throw new Error('Failed to fetch requests');
      }
      const data = await response.json();
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [refreshTrigger]);

  const handleReply = async (requestId: string) => {
    if (!replyContent.trim()) return;

    try {
      const response = await fetch(`/api/requests/${requestId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: replyContent,
          author: 'admin'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add reply');
      }

      setReplyContent('');
      fetchRequests();
      showToast('Reply added successfully!', 'success');
    } catch (error) {
      showToast(`Error adding reply: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  const handleDeleteComment = async (requestId: string, commentId: string) => {
    const confirmDelete = () => {
      // Actual delete logic here
      (async () => {
        try {
          const response = await fetch(`/api/requests/${requestId}/comments?commentId=${commentId}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            throw new Error('Failed to delete comment');
          }

          fetchRequests();
          showToast('Comment deleted successfully!', 'success');
        } catch (error) {
          showToast(`Error deleting comment: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
        }
      })();
    };

    showModal(
      'Delete Comment',
      'Are you sure you want to delete this comment? This action cannot be undone.',
      confirmDelete,
      'danger'
    );
  };

  const handleDeleteRequest = async (requestId: string) => {
    const confirmDelete = () => {
      // Actual delete logic here
      (async () => {
        try {
          const response = await fetch(`/api/requests/${requestId}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            throw new Error('Failed to delete request');
          }

          fetchRequests();
          showToast('Request deleted successfully!', 'success');
        } catch (error) {
          showToast(`Error deleting request: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
        }
      })();
    };

    showModal(
      'Delete Request',
      'Are you sure you want to delete this entire request and all its comments? This action cannot be undone.',
      confirmDelete,
      'danger'
    );
  };

  const handleStatusChange = async (requestId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/requests/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      fetchRequests();
      showToast('Status updated successfully!', 'success');
    } catch (error) {
      showToast(`Error updating status: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  const filteredRequests = requests.filter(request => {
    if (!showFiltered) {
      // Hide requests that only have filtered comments
      const visibleComments = request.comments?.filter(comment => !comment.isFiltered) || [];
      return visibleComments.length > 0 || !request.comments?.length;
    }
    return true;
  });

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-green mx-auto"></div>
        <p className="text-gray-400 mt-2">Loading requests...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-neon-green">Request Management</h2>
        <div className="flex items-center space-x-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={showFiltered}
              onChange={(e) => setShowFiltered(e.target.checked)}
              className="rounded"
            />
            <span className="text-white">Show filtered content</span>
          </label>
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-400">No requests found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((request) => (
            <div
              key={request.id}
              className="bg-gray-900/50 backdrop-blur-sm border border-neon-green/20 p-6 rounded-lg"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-white">{request.name}</h3>
                  <p className="text-gray-300 mt-2">{request.description}</p>
                  {request.contactInfo && (
                    <p className="text-gray-400 text-sm mt-2">
                      Contact: {request.contactInfo}
                    </p>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    value={request.status}
                    onChange={(e) => handleStatusChange(request.id, e.target.value)}
                    className="bg-gray-800 border border-neon-green/20 rounded px-3 py-1 text-white text-sm"
                  >
                    <option value="active">Active</option>
                    <option value="fulfilled">Fulfilled</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button
                    onClick={() => handleDeleteRequest(request.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition"
                    title="Delete this request"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Comments Section */}
              <div className="border-t border-gray-700 pt-4">
                <h4 className="text-lg font-medium text-neon-green mb-3">Comments</h4>

                {request.comments && request.comments.length > 0 ? (
                  <div className="space-y-3 mb-4">
                    {request.comments
                      .filter(comment => showFiltered || !comment.isFiltered)
                      .map((comment) => (
                        <div
                          key={comment.id}
                          className={`p-3 rounded ${
                            comment.isFiltered
                              ? 'bg-red-900/20 border border-red-500/20'
                              : comment.author === 'admin'
                              ? 'bg-neon-green/10 border border-neon-green/20'
                              : 'bg-gray-800/50'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <span className={`px-2 py-1 rounded text-xs ${
                                  comment.author === 'admin'
                                    ? 'bg-neon-green text-black'
                                    : 'bg-gray-600 text-white'
                                }`}>
                                  {comment.author}
                                </span>
                                {comment.isFiltered && (
                                  <span className="px-2 py-1 rounded text-xs bg-red-600 text-white">
                                    Filtered
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-300">{comment.content}</p>
                              <p className="text-gray-500 text-xs mt-1">
                                {new Date(comment.createdAt).toLocaleString()}
                              </p>
                            </div>
                            <button
                              onClick={() => handleDeleteComment(request.id, comment.id)}
                              className="text-red-500 hover:text-red-400 ml-2"
                              title="Delete comment"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm mb-4">No comments yet.</p>
                )}

                {/* Reply Form */}
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Type your reply..."
                    className="flex-1 p-2 bg-gray-800 border border-neon-green/20 rounded text-white placeholder-gray-400"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleReply(request.id);
                      }
                    }}
                  />
                  <button
                    onClick={() => handleReply(request.id)}
                    disabled={!replyContent.trim()}
                    className="bg-neon-green text-black px-4 py-2 rounded font-semibold hover:bg-opacity-80 transition disabled:opacity-50"
                  >
                    Reply
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal and Toast components */}
      <Modal
        isOpen={modal.isOpen}
        onClose={hideModal}
        title={modal.title}
        message={modal.message}
        onConfirm={modal.onConfirm}
        type={modal.type}
      />

      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
        />
      )}
    </div>
  );
}