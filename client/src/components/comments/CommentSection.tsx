import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Reply, Edit2, Trash2, ShieldCheck, CornerDownRight } from 'lucide-react';
import { Comment } from '../../types';
import { commentApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatRelativeTime } from '../../utils';

interface CommentSectionProps {
  blogId: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ blogId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCommentText, setNewCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const { user, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();

  const fetchComments = async () => {
    try {
      setLoading(true);
      const res = await commentApi.getComments(blogId);
      if (res.data.success) {
        setComments(res.data.comments || []);
      }
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (blogId) fetchComments();
  }, [blogId]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please log in to leave a comment.', 'info');
      return;
    }

    if (!newCommentText.trim()) return;

    try {
      const res = await commentApi.addComment({
        blogId,
        content: newCommentText.trim(),
      });

      if (res.data.success) {
        setNewCommentText('');
        showToast('Comment posted successfully!', 'success');
        fetchComments();
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to post comment.', 'error');
    }
  };

  const handlePostReply = async (parentCommentId: string) => {
    if (!isAuthenticated) {
      showToast('Please log in to reply.', 'info');
      return;
    }

    if (!replyText.trim()) return;

    try {
      const res = await commentApi.addComment({
        blogId,
        content: replyText.trim(),
        parentCommentId,
      });

      if (res.data.success) {
        setReplyText('');
        setReplyingToId(null);
        showToast('Reply posted!', 'success');
        fetchComments();
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to post reply.', 'error');
    }
  };

  const handleUpdateComment = async (commentId: string) => {
    if (!editText.trim()) return;

    try {
      const res = await commentApi.updateComment(commentId, editText.trim());
      if (res.data.success) {
        setEditingId(null);
        showToast('Comment updated.', 'success');
        fetchComments();
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to update comment.', 'error');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      const res = await commentApi.deleteComment(commentId);
      if (res.data.success) {
        showToast('Comment deleted.', 'success');
        fetchComments();
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to delete comment.', 'error');
    }
  };

  // Separate top level vs replies
  const topLevelComments = comments.filter(c => !c.parentComment);
  const getReplies = (parentId: string) => comments.filter(c => c.parentComment === parentId);

  return (
    <div className="mt-16 pt-10 border-t border-slate-200 dark:border-slate-800 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center space-x-3">
          <MessageSquare className="w-6 h-6 text-sky-500" />
          <span>Comments ({comments.length})</span>
        </h3>
      </div>

      {/* Write New Comment */}
      {isAuthenticated ? (
        <form onSubmit={handlePostComment} className="glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-start space-x-3">
            <img
              src={user?.profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=me'}
              alt={user?.name}
              className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <textarea
              value={newCommentText}
              onChange={e => setNewCommentText(e.target.value)}
              placeholder="What are your thoughts on this article?"
              rows={3}
              className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!newCommentText.trim()}
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm flex items-center space-x-2 shadow-md disabled:opacity-50 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Post Comment</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="glass-panel p-6 rounded-2xl text-center space-y-3">
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">
            Join the discussion! Log in or create an account to share your thoughts.
          </p>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full"></div>
          <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full"></div>
        </div>
      ) : topLevelComments.length === 0 ? (
        <p className="text-slate-400 text-sm italic py-4">No comments yet. Be the first to start the conversation!</p>
      ) : (
        <div className="space-y-6">
          {topLevelComments.map(comment => {
            const author = comment.author || { name: 'Anonymous', profileImage: '' };
            const replies = getReplies(comment._id);

            const canManage = user && (user._id === author._id || isAdmin);

            return (
              <div key={comment._id} className="space-y-4">
                {/* Main Comment */}
                <div className="glass-card p-5 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img
                        src={author.profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=author'}
                        alt={author.name}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">{author.name}</span>
                          {author.role === 'admin' && (
                            <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center space-x-1">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Admin</span>
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">{formatRelativeTime(comment.createdAt)}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    {canManage && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingId(comment._id);
                            setEditText(comment.content);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Edit comment"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Delete comment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Comment Body */}
                  {editingId === comment._id ? (
                    <div className="space-y-3 pt-2">
                      <textarea
                        value={editText}
                        onChange={e => setEditText(e.target.value)}
                        rows={2}
                        className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm"
                      />
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleUpdateComment(comment._id)}
                          className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed">{comment.content}</p>
                  )}

                  {/* Reply Action */}
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      onClick={() => setReplyingToId(replyingToId === comment._id ? null : comment._id)}
                      className="flex items-center space-x-1 text-xs font-semibold text-slate-500 hover:text-sky-500 transition-colors"
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span>Reply</span>
                    </button>
                  </div>

                  {/* Reply Input Box */}
                  {replyingToId === comment._id && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                      <textarea
                        value={replyText}
                        onChange={e => setReplyText(e.target.value)}
                        placeholder={`Reply to ${author.name}...`}
                        rows={2}
                        className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white"
                      />
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => setReplyingToId(null)}
                          className="px-3 py-1.5 rounded-lg text-xs text-slate-500"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handlePostReply(comment._id)}
                          className="px-4 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold"
                        >
                          Send Reply
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Nested Replies Thread */}
                {replies.length > 0 && (
                  <div className="pl-6 sm:pl-10 space-y-3 border-l-2 border-slate-200 dark:border-slate-800">
                    {replies.map(reply => {
                      const replyAuthor = reply.author || { name: 'Anonymous', profileImage: '' };
                      const canManageReply = user && (user._id === replyAuthor._id || isAdmin);

                      return (
                        <div key={reply._id} className="glass-card p-4 rounded-xl space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <CornerDownRight className="w-4 h-4 text-sky-500" />
                              <img
                                src={replyAuthor.profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                                alt={replyAuthor.name}
                                className="w-7 h-7 rounded-full object-cover"
                              />
                              <span className="font-bold text-xs text-slate-900 dark:text-white">
                                {replyAuthor.name}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {formatRelativeTime(reply.createdAt)}
                              </span>
                            </div>

                            {canManageReply && (
                              <button
                                onClick={() => handleDeleteComment(reply._id)}
                                className="text-slate-400 hover:text-rose-500 p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 text-xs pl-6">{reply.content}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
