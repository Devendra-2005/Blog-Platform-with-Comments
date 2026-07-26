import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PenSquare, Save, Send, Image as ImageIcon, Sparkles, ChevronLeft } from 'lucide-react';
import { Category } from '../types';
import { blogApi, categoryApi } from '../api';
import { useToast } from '../context/ToastContext';
import { RichTextEditor } from '../components/blog/RichTextEditor';

export const CreateEditBlogPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const isEditing = !!id;

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const initData = async () => {
      try {
        const catRes = await categoryApi.getCategories();
        if (catRes.data.success) {
          setCategories(catRes.data.categories);
          if (catRes.data.categories.length > 0 && !category) {
            setCategory(catRes.data.categories[0]._id);
          }
        }

        if (isEditing && id) {
          setLoading(true);
          const blogRes = await blogApi.getBlogByIdOrSlug(id);
          if (blogRes.data.success && blogRes.data.blog) {
            const b = blogRes.data.blog;
            setTitle(b.title);
            setSubtitle(b.subtitle || '');
            setCoverImage(b.coverImage || '');
            setContent(b.content);
            setCategory(typeof b.category === 'object' ? b.category._id : b.category);
            setTags(Array.isArray(b.tags) ? b.tags.join(', ') : '');
            setStatus(b.status || 'published');
          }
        }
      } catch (error) {
        console.error('Failed to initialize editor form:', error);
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [id, isEditing]);

  const handleSubmit = async (e: React.FormEvent, targetStatus?: 'published' | 'draft') => {
    e.preventDefault();
    const finalStatus = targetStatus || status;

    if (!title.trim()) {
      showToast('Please enter an article title.', 'error');
      return;
    }

    if (!content.trim()) {
      showToast('Please write some content for your article.', 'error');
      return;
    }

    if (!category) {
      showToast('Please select a category.', 'error');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        title,
        subtitle,
        content,
        category,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        coverImage: coverImage || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=1200',
        status: finalStatus,
      };

      if (isEditing && id) {
        const res = await blogApi.updateBlog(id, payload);
        if (res.data.success) {
          showToast('Article updated successfully!', 'success');
          navigate(`/blog/${res.data.blog.slug || id}`);
        }
      } else {
        const res = await blogApi.createBlog(payload);
        if (res.data.success) {
          showToast(`Article ${finalStatus === 'draft' ? 'saved as draft' : 'published'}!`, 'success');
          navigate(`/blog/${res.data.blog.slug || res.data.blog._id}`);
        }
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to save article.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-500 hover:text-sky-500 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={e => handleSubmit(e, 'draft')}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sm flex items-center space-x-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={e => handleSubmit(e, 'published')}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold text-sm shadow-md hover:from-sky-600 hover:to-indigo-700 flex items-center space-x-2 transition-all"
          >
            <Send className="w-4 h-4" />
            <span>{isEditing ? 'Update Post' : 'Publish Article'}</span>
          </button>
        </div>
      </div>

      {/* Editor Card Form */}
      <form className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="flex items-center space-x-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <PenSquare className="w-6 h-6 text-sky-500" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isEditing ? 'Edit Post' : 'Write New Article'}
          </h1>
        </div>

        {/* Title Input */}
        <div className="space-y-2">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Article Title *
          </label>
          <input
            type="text"
            required
            placeholder="Enter a compelling title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full text-2xl font-bold bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* Subtitle Input */}
        <div className="space-y-2">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Subtitle / Short Excerpt
          </label>
          <input
            type="text"
            placeholder="A brief summary that appears on blog cards and search engines..."
            value={subtitle}
            onChange={e => setSubtitle(e.target.value)}
            className="w-full text-base bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* Category & Tags Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Category *
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none"
            >
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Tags (Comma Separated)
            </label>
            <input
              type="text"
              placeholder="React, TypeScript, WebDev..."
              value={tags}
              onChange={e => setTags(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Cover Image URL & Preview */}
        <div className="space-y-3">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Cover Image URL
          </label>
          <div className="flex items-center space-x-3">
            <div className="relative flex-1">
              <ImageIcon className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="https://images.unsplash.com/photo-..."
                value={coverImage}
                onChange={e => setCoverImage(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {coverImage && (
            <div className="relative h-44 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
              <img src={coverImage} alt="Cover Preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* Rich Text Editor */}
        <div className="space-y-2">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Article Content *
          </label>
          <RichTextEditor value={content} onChange={setContent} />
        </div>
      </form>
    </div>
  );
};
