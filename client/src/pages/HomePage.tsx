import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Sparkles, ArrowRight, TrendingUp, BookOpen, Layers } from 'lucide-react';
import { Blog, Category } from '../types';
import { blogApi, categoryApi } from '../api';
import { BlogCard } from '../components/blog/BlogCard';
import { BlogCardSkeleton } from '../components/common/SkeletonLoader';

export const HomePage: React.FC = () => {
  const [featuredBlog, setFeaturedBlog] = useState<Blog | null>(null);
  const [latestBlogs, setLatestBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [blogsRes, catsRes] = await Promise.all([
          blogApi.getBlogs({ limit: 7, sort: 'latest' }),
          categoryApi.getCategories(),
        ]);

        if (blogsRes.data.success && blogsRes.data.blogs.length > 0) {
          setFeaturedBlog(blogsRes.data.blogs[0]);
          setLatestBlogs(blogsRes.data.blogs.slice(1));
        }

        if (catsRes.data.success) {
          setCategories(catsRes.data.categories);
        }
      } catch (error) {
        console.error('Failed to load home page data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/blogs?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative pt-6 pb-12 text-center max-w-4xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-600 dark:text-sky-400 text-xs font-bold tracking-wide"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>The Next-Gen Publishing Platform for Developers & Creators</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight"
        >
          Discover Inspiring Ideas &{' '}
          <span className="bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 bg-clip-text text-transparent">
            Technical Insights
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-slate-600 dark:text-slate-300 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed"
        >
          Explore tutorials, software engineering practices, AI developments, and deep-dive articles curated by passionate developers around the globe.
        </motion.p>

        {/* Hero Search Bar */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          onSubmit={handleSearchSubmit}
          className="max-w-xl mx-auto flex items-center p-2 rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 shadow-xl"
        >
          <Search className="w-5 h-5 ml-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by topic, keyword, or author..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 text-base bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold text-sm shadow-md hover:from-sky-600 hover:to-indigo-700 transition-all shrink-0"
          >
            Search
          </button>
        </motion.form>
      </section>

      {/* Category Pills Bar */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Layers className="w-5 h-5 text-sky-500" />
            <span>Popular Topics</span>
          </h2>
          <Link to="/categories" className="text-sm font-semibold text-sky-500 hover:underline flex items-center space-x-1">
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-none">
          <Link
            to="/blogs"
            className="px-4 py-2 rounded-xl text-sm font-bold bg-sky-600 text-white shadow-md shadow-sky-500/20 shrink-0"
          >
            All Articles
          </Link>
          {categories.map(cat => (
            <Link
              key={cat._id}
              to={`/blogs?category=${cat.slug}`}
              className="px-4 py-2 rounded-xl text-sm font-semibold glass-card text-slate-700 dark:text-slate-300 hover:text-sky-500 shrink-0 flex items-center space-x-2"
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color || '#0284c7' }} />
              <span>{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Spotlight */}
      {featuredBlog && (
        <section className="space-y-4">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Featured Article</h2>
          </div>

          <Link
            to={`/blog/${featuredBlog.slug || featuredBlog._id}`}
            className="group glass-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 lg:p-8"
          >
            <div className="h-64 lg:h-80 rounded-2xl overflow-hidden relative">
              <img
                src={featuredBlog.coverImage}
                alt={featuredBlog.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span
                className="absolute top-4 left-4 px-3.5 py-1.5 text-xs font-bold rounded-full text-white backdrop-blur-md shadow-md"
                style={{ backgroundColor: typeof featuredBlog.category === 'object' ? featuredBlog.category.color : '#0284c7' }}
              >
                {typeof featuredBlog.category === 'object' ? featuredBlog.category.name : 'Featured'}
              </span>
            </div>

            <div className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-xs text-slate-400">
                  <span>{featuredBlog.readingTime || 5} min read</span>
                  <span>•</span>
                  <span>{featuredBlog.viewsCount || 0} views</span>
                </div>

                <h3 className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white group-hover:text-sky-500 transition-colors leading-snug">
                  {featuredBlog.title}
                </h3>

                <p className="text-slate-600 dark:text-slate-300 text-sm lg:text-base leading-relaxed line-clamp-3">
                  {featuredBlog.subtitle || featuredBlog.content.replace(/<[^>]*>?/gm, '').slice(0, 200)}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-3">
                  <img
                    src={typeof featuredBlog.author === 'object' ? featuredBlog.author.profileImage : ''}
                    alt="Author"
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      {typeof featuredBlog.author === 'object' ? featuredBlog.author.name : 'Author'}
                    </span>
                    <span className="text-xs text-slate-400">Published Author</span>
                  </div>
                </div>

                <span className="inline-flex items-center space-x-1 text-sm font-bold text-sky-500 group-hover:translate-x-1 transition-transform">
                  <span>Read Post</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Latest Posts Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <BookOpen className="w-6 h-6 text-sky-500" />
            <span>Latest Articles</span>
          </h2>
          <Link to="/blogs" className="text-sm font-semibold text-sky-500 hover:underline flex items-center space-x-1">
            <span>Explore All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <BlogCardSkeleton />
            <BlogCardSkeleton />
            <BlogCardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestBlogs.map(blog => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
