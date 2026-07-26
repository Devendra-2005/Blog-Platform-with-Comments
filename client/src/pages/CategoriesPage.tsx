import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowRight } from 'lucide-react';
import { Category } from '../types';
import { categoryApi } from '../api';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        setLoading(true);
        const res = await categoryApi.getCategories();
        if (res.data.success) {
          setCategories(res.data.categories);
        }
      } catch (error) {
        console.error('Failed to load categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCats();
  }, []);

  return (
    <div className="space-y-8">
      <div className="glass-panel p-8 rounded-3xl space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-3">
          <Layers className="w-8 h-8 text-sky-500" />
          <span>Browse All Topics & Categories</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xl">
          Explore specialized knowledge hubs tailored to your technical and personal interests.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
          <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map(cat => (
            <Link
              key={cat._id}
              to={`/blogs?category=${cat.slug}`}
              className="group glass-card p-6 rounded-3xl space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full shadow-sm"
                    style={{ backgroundColor: cat.color || '#0284c7' }}
                  />
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-sky-500 transition-colors">
                    {cat.name}
                  </h3>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                  {cat.description || 'Discover articles, tutorials, and insights on ' + cat.name + '.'}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-bold text-sky-500">
                <span>Explore Articles</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
