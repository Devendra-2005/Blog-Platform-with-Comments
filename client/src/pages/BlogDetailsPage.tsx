import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Clock,
  Eye,
  Bookmark,
  Share2,
  Twitter,
  Linkedin,
  Copy,
  ChevronLeft,
  Calendar,
  Tag,
} from 'lucide-react';
import { Blog } from '../types';
import { blogApi } from '../api';
import { formatDate } from '../utils';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ReadingProgressBar } from '../components/common/ReadingProgressBar';
import { BlogDetailsSkeleton } from '../components/common/SkeletonLoader';
import { CommentSection } from '../components/comments/CommentSection';
import { BlogCard } from '../components/blog/BlogCard';

export const BlogDetailsPage: React.FC = () => {
  const { identifier } = useParams<{ identifier: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [relatedBlogs, setRelatedBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  const { user, isAuthenticated, updateUser } = useAuth();
  const { showToast } = useToast();

  const isBookmarked = blog && user?.bookmarks?.includes(blog._id);

  useEffect(() => {
    const fetchBlogDetails = async () => {
      if (!identifier) return;
      try {
        setLoading(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        const res = await blogApi.getBlogByIdOrSlug(identifier);
        if (res.data.success && res.data.blog) {
          const currentBlog = res.data.blog;
          setBlog(currentBlog);

          // Fetch related blogs in same category
          const categoryId = typeof currentBlog.category === 'object' ? currentBlog.category._id : currentBlog.category;
          const relatedRes = await blogApi.getBlogs({ category: categoryId, limit: 4 });
          if (relatedRes.data.success) {
            setRelatedBlogs(relatedRes.data.blogs.filter((b: Blog) => b._id !== currentBlog._id).slice(0, 3));
          }
        }
      } catch (error) {
        console.error('Failed to load blog details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogDetails();
  }, [identifier]);

  const handleBookmarkToggle = async () => {
    if (!isAuthenticated || !blog) {
      showToast('Please log in to save bookmarks.', 'info');
      return;
    }

    try {
      const res = await blogApi.toggleBookmark(blog._id);
      if (res.data.success) {
        showToast(res.data.message, 'success');
        if (res.data.bookmarks) {
          updateUser({ bookmarks: res.data.bookmarks });
        }
      }
    } catch (error) {
      showToast('Failed to update bookmark.', 'error');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Article link copied to clipboard!', 'success');
  };

  if (loading) {
    return (
      <div className="py-12">
        <BlogDetailsSkeleton />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="text-center py-20 glass-panel rounded-3xl">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Article Not Found</h2>
        <p className="text-slate-500 mt-2 mb-6">The post you are looking for does not exist or has been removed.</p>
        <Link to="/blogs" className="px-5 py-2.5 bg-sky-600 text-white rounded-xl font-semibold">
          Back to Articles
        </Link>
      </div>
    );
  }

  const authorObj = typeof blog.author === 'object' ? blog.author : { name: 'Author', profileImage: '', bio: '' };
  const categoryObj = typeof blog.category === 'object' ? blog.category : { name: 'General', color: '#0284c7' };

  return (
    <>
      <ReadingProgressBar />

      <article className="max-w-4xl mx-auto space-y-10 py-6">
        {/* Breadcrumb Navigation */}
        <Link
          to="/blogs"
          className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-500 hover:text-sky-500 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Articles</span>
        </Link>

        {/* Article Title & Metadata Header */}
        <div className="space-y-6">
          <span
            className="px-3.5 py-1.5 text-xs font-extrabold rounded-full text-white inline-block shadow-sm"
            style={{ backgroundColor: categoryObj.color || '#0284c7' }}
          >
            {categoryObj.name}
          </span>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            {blog.title}
          </h1>

          {blog.subtitle && (
            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
              {blog.subtitle}
            </p>
          )}

          {/* Author Info Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-y border-slate-200 dark:border-slate-800 py-4">
            <div className="flex items-center space-x-3">
              <img
                src={authorObj.profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=author'}
                alt={authorObj.name}
                className="w-11 h-11 rounded-full object-cover border-2 border-sky-500/30"
              />
              <div>
                <span className="text-base font-bold text-slate-900 dark:text-white block">{authorObj.name}</span>
                <div className="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(blog.createdAt)}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{blog.readingTime || 4} min read</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center space-x-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{blog.viewsCount || 0} views</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Social Share & Bookmark Actions */}
            <div className="flex items-center space-x-2">
              <button
                onClick={handleBookmarkToggle}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-amber-500 hover:border-amber-500/50 transition-colors"
                title="Bookmark article"
              >
                <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
              </button>
              <button
                onClick={handleCopyLink}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-sky-500 hover:border-sky-500/50 transition-colors"
                title="Copy link"
              >
                <Copy className="w-5 h-5" />
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(blog.title)}&url=${encodeURIComponent(
                  window.location.href
                )}`}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-sky-400 transition-colors"
                title="Share on Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors"
                title="Share on LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Cover Image */}
        <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[450px] w-full">
          <img src={blog.coverImage} alt={blog.title} className="w-full h-full object-cover" />
        </div>

        {/* Main Article Content Renderer */}
        <div className="prose-content" dangerouslySetInnerHTML={{ __html: blog.content }} />

        {/* Tags Section */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center space-x-2 flex-wrap gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <Tag className="w-3.5 h-3.5" />
              <span>Tags:</span>
            </span>
            {blog.tags.map((tag, idx) => (
              <Link
                key={idx}
                to={`/blogs?tag=${encodeURIComponent(tag)}`}
                className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950 hover:text-sky-500 transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Author Bio Box */}
        <div className="glass-panel p-6 rounded-3xl flex items-center space-x-5 border border-slate-200 dark:border-slate-800">
          <img
            src={authorObj.profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=author'}
            alt={authorObj.name}
            className="w-16 h-16 rounded-full object-cover shrink-0 border-2 border-sky-500/40"
          />
          <div className="space-y-1">
            <h4 className="text-lg font-bold text-slate-900 dark:text-white">Written by {authorObj.name}</h4>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              {authorObj.bio || 'Passionate writer and contributor sharing insights on Blogify.'}
            </p>
          </div>
        </div>

        {/* Related Blogs Section */}
        {relatedBlogs.length > 0 && (
          <div className="space-y-6 pt-10 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedBlogs.map(rel => (
                <BlogCard key={rel._id} blog={rel} />
              ))}
            </div>
          </div>
        )}

        {/* Comments Section */}
        <CommentSection blogId={blog._id} />
      </article>
    </>
  );
};
