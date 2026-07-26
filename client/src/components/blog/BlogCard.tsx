import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clock, Eye, ArrowUpRight } from 'lucide-react';
import { Blog } from '../../types';
import { formatDate, truncateText } from '../../utils';
import { blogApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface BlogCardProps {
  blog: Blog;
  layout?: 'grid' | 'list';
}

export const BlogCard: React.FC<BlogCardProps> = ({ blog, layout = 'grid' }) => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const { showToast } = useToast();

  const isInitiallyBookmarked = user?.bookmarks?.includes(blog._id) || false;
  const [isBookmarked, setIsBookmarked] = useState(isInitiallyBookmarked);

  const handleBookmarkToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast('Please log in to save bookmarks.', 'info');
      return;
    }

    try {
      const res = await blogApi.toggleBookmark(blog._id);
      if (res.data.success) {
        setIsBookmarked(res.data.isBookmarked);
        showToast(res.data.message, 'success');
        if (res.data.bookmarks) {
          updateUser({ bookmarks: res.data.bookmarks });
        }
      }
    } catch (error) {
      showToast('Failed to update bookmark.', 'error');
    }
  };

  const authorObj = typeof blog.author === 'object' ? blog.author : { name: 'Author', profileImage: '' };
  const categoryObj = typeof blog.category === 'object' ? blog.category : { name: 'General', color: '#0284c7' };

  if (layout === 'list') {
    return (
      <Link
        to={`/blog/${blog.slug || blog._id}`}
        className="group glass-card rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-6"
      >
        <div className="w-full sm:w-56 h-40 shrink-0 rounded-2xl overflow-hidden relative">
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <span
            className="absolute top-3 left-3 px-3 py-1 text-xs font-bold rounded-full text-white backdrop-blur-md shadow-sm"
            style={{ backgroundColor: categoryObj.color || '#0284c7' }}
          >
            {categoryObj.name}
          </span>
        </div>

        <div className="flex-1 flex flex-col justify-between space-y-3 w-full">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{blog.readingTime || 4} min read</span>
              </span>
              <button
                onClick={handleBookmarkToggle}
                className="p-1.5 rounded-full text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
              </button>
            </div>

            <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-sky-500 transition-colors line-clamp-1 mt-1">
              {blog.title}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2 mt-1">
              {blog.subtitle || truncateText(blog.content, 120)}
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
            <div className="flex items-center space-x-2.5">
              <img
                src={authorObj.profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                alt={authorObj.name}
                className="w-7 h-7 rounded-full object-cover"
              />
              <span className="font-semibold text-slate-700 dark:text-slate-300">{authorObj.name}</span>
            </div>
            <span className="text-slate-400">{formatDate(blog.createdAt)}</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/blog/${blog.slug || blog._id}`}
      className="group glass-card rounded-3xl overflow-hidden flex flex-col h-full"
    >
      {/* Cover Image Container */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={blog.coverImage}
          alt={blog.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <span className="text-xs font-semibold text-white flex items-center space-x-1">
            <span>Read Article</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>

        {/* Category Pill */}
        <span
          className="absolute top-3 left-3 px-3 py-1 text-xs font-bold rounded-full text-white backdrop-blur-md shadow-sm"
          style={{ backgroundColor: categoryObj.color || '#0284c7' }}
        >
          {categoryObj.name}
        </span>

        {/* Bookmark Button */}
        <button
          onClick={handleBookmarkToggle}
          className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/40 backdrop-blur-md text-white hover:text-amber-400 hover:bg-slate-900/70 transition-all shadow-md"
        >
          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
        </button>
      </div>

      {/* Body Content */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{blog.readingTime || 3} min read</span>
            </span>
            <span className="flex items-center space-x-1">
              <Eye className="w-3.5 h-3.5" />
              <span>{blog.viewsCount || 0} views</span>
            </span>
          </div>

          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-sky-500 transition-colors line-clamp-2 leading-snug">
            {blog.title}
          </h3>

          <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed line-clamp-2">
            {blog.subtitle || truncateText(blog.content, 110)}
          </p>
        </div>

        {/* Author Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center space-x-2.5">
            <img
              src={authorObj.profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=author'}
              alt={authorObj.name}
              className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">
              {authorObj.name}
            </span>
          </div>
          <span className="text-[11px] font-medium text-slate-400">{formatDate(blog.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
};
