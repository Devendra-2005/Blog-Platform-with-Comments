import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Edit, Trash2, Eye, Plus, FileText } from 'lucide-react';
import { Blog } from '../types';
import { blogApi } from '../api';
import { formatDate } from '../utils';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/common/EmptyState';

export const MyBlogsPage: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [activeTab, setActiveTab] = useState<'published' | 'draft'>('published');
  const [loading, setLoading] = useState(true);

  const { showToast } = useToast();

  const fetchMyBlogs = async () => {
    try {
      setLoading(true);
      const res = await blogApi.getMyBlogs();
      if (res.data.success) {
        setBlogs(res.data.blogs || []);
      }
    } catch (error) {
      console.error('Failed to fetch my blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBlogs();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await blogApi.deleteBlog(id);
      if (res.data.success) {
        showToast('Article deleted successfully.', 'success');
        fetchMyBlogs();
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to delete article.', 'error');
    }
  };

  const filteredBlogs = blogs.filter(b => b.status === activeTab);
  const totalViews = blogs.reduce((acc, b) => acc + (b.viewsCount || 0), 0);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center md:justify-start space-x-3">
            <BookOpen className="w-8 h-8 text-sky-500" />
            <span>My Dashboard & Articles</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Manage your published articles, edit drafts, and track reader engagement.
          </p>
        </div>

        <Link
          to="/create-blog"
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold text-sm shadow-md hover:from-sky-600 hover:to-indigo-700 flex items-center space-x-2 transition-all shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>Write New Post</span>
        </Link>
      </div>

      {/* Overview Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card p-5 rounded-2xl flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase">Published Posts</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {blogs.filter(b => b.status === 'published').length}
            </h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase">Saved Drafts</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {blogs.filter(b => b.status === 'draft').length}
            </h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase">Total Views</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalViews}</h3>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('published')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
            activeTab === 'published'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Published ({blogs.filter(b => b.status === 'published').length})
        </button>
        <button
          onClick={() => setActiveTab('draft')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
            activeTab === 'draft'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Drafts ({blogs.filter(b => b.status === 'draft').length})
        </button>
      </div>

      {/* Blog List Table */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      ) : filteredBlogs.length === 0 ? (
        <EmptyState
          title={`No ${activeTab} posts`}
          description={`You don't have any ${activeTab} articles yet.`}
          actionText="Create Post"
          onAction={() => window.location.assign('/create-blog')}
        />
      ) : (
        <div className="space-y-4">
          {filteredBlogs.map(blog => (
            <div
              key={blog._id}
              className="glass-card p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                <img
                  src={blog.coverImage}
                  alt={blog.title}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-800"
                />
                <div className="space-y-1">
                  <Link
                    to={`/blog/${blog.slug || blog._id}`}
                    className="font-bold text-base text-slate-900 dark:text-white hover:text-sky-500 transition-colors line-clamp-1"
                  >
                    {blog.title}
                  </Link>
                  <div className="flex items-center space-x-3 text-xs text-slate-400">
                    <span>{formatDate(blog.createdAt)}</span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{blog.viewsCount || 0} views</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto justify-end border-t sm:border-t-0 border-slate-100 dark:border-slate-800 pt-3 sm:pt-0">
                <Link
                  to={`/blog/${blog.slug || blog._id}`}
                  className="p-2 rounded-xl text-slate-400 hover:text-sky-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="View Article"
                >
                  <Eye className="w-4 h-4" />
                </Link>
                <Link
                  to={`/edit-blog/${blog._id}`}
                  className="p-2 rounded-xl text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Edit Article"
                >
                  <Edit className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => handleDelete(blog._id, blog.title)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Delete Article"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
