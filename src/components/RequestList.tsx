'use client';

import { useState, useEffect } from 'react';
import { Request } from '@/types';
import { useToast } from './useToast';

interface RequestListProps {
  refreshTrigger: number;
}

export default function RequestList({ refreshTrigger }: RequestListProps) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});
  const [showComments, setShowComments] = useState<{ [key: string]: boolean }>({});
  const { showToast, ToastPortal } = useToast();

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/requests');
      if (!response.ok) {
        throw new Error('Failed to fetch requests');
      }
      const data = await response.json();
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [refreshTrigger]);

  const handleAddComment = async (requestId: string) => {
    const content = commentInputs[requestId]?.trim();
    if (!content) return;

    try {
      const response = await fetch(`/api/requests/${requestId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          author: 'user'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add comment');
      }

      setCommentInputs(prev => ({ ...prev, [requestId]: '' }));
      fetchRequests();
    } catch (error) {
      showToast(`Error adding comment: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  const toggleComments = (requestId: string) => {
    setShowComments(prev => ({ ...prev, [requestId]: !prev[requestId] }));
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-green mx-auto"></div>
        <p className="text-gray-400 mt-2">Loading requests...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Error: {error}</p>
        <button
          onClick={fetchRequests}
          className="mt-4 bg-neon-green text-black px-4 py-2 rounded hover:bg-opacity-80 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400">No requests yet. Be the first to request an item!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-neon-green mb-4">Recent Requests</h2>
      {requests.map((request) => (
        <div
          key={request.id}
          className="bg-gray-900/50 backdrop-blur-sm border border-neon-green/20 p-4 rounded-lg"
        >
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-semibold text-white">{request.name}</h3>
            <span className={`px-2 py-1 rounded text-xs ${
              request.status === 'active'
                ? 'bg-green-600 text-white'
                : request.status === 'fulfilled'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-600 text-white'
            }`}>
              {request.status}
            </span>
          </div>

          <p className="text-gray-300 mb-3">{request.description}</p>

          {request.contactInfo && (
            <p className="text-gray-400 text-sm mb-2">
              <span className="font-medium">Contact:</span> {request.contactInfo}
            </p>
          )}

          <div className="flex justify-between items-center text-gray-500 text-xs mb-3">
            <span>Posted {new Date(request.createdAt).toLocaleDateString()}</span>
            {request.comments && request.comments.length > 0 && (
              <button
                onClick={() => toggleComments(request.id)}
                className="text-neon-green hover:text-white transition"
              >
                {showComments[request.id] ? 'Hide' : 'Show'} Comments ({request.comments.length})
              </button>
            )}
          </div>

          {/* Comments Section */}
          {showComments[request.id] && request.comments && request.comments.length > 0 && (
            <div className="border-t border-gray-700 pt-3 mb-3">
              <div className="space-y-2 mb-3">
                {request.comments
                  .filter(comment => !comment.isFiltered) // Hide filtered comments for users
                  .map((comment) => (
                    <div
                      key={comment.id}
                      className={`p-2 rounded text-sm ${
                        comment.author === 'admin'
                          ? 'bg-neon-green/10 border border-neon-green/20'
                          : 'bg-gray-800/50'
                      }`}
                    >
                      <div className="flex items-center space-x-2 mb-1">
                        <span className={`px-1 py-0.5 rounded text-xs ${
                          comment.author === 'admin'
                            ? 'bg-neon-green text-black'
                            : 'bg-gray-600 text-white'
                        }`}>
                          {comment.author}
                        </span>
                        <span className="text-gray-500 text-xs">
                          {new Date(comment.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gray-300">{comment.content}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Add Comment Form */}
          <div className="border-t border-gray-700 pt-3">
            <div className="flex space-x-2">
              <input
                type="text"
                value={commentInputs[request.id] || ''}
                onChange={(e) => setCommentInputs(prev => ({ ...prev, [request.id]: e.target.value }))}
                placeholder="Add a comment..."
                className="flex-1 p-2 bg-gray-800 border border-neon-green/20 rounded text-white placeholder-gray-400 text-sm"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddComment(request.id);
                  }
                }}
              />
              <button
                onClick={() => handleAddComment(request.id)}
                disabled={!commentInputs[request.id]?.trim()}
                className="bg-neon-green text-black px-3 py-2 rounded text-sm font-semibold hover:bg-opacity-80 transition disabled:opacity-50"
              >
                Comment
              </button>
            </div>
          </div>
        </div>
      ))}
      <ToastPortal />
    </div>
  );
}