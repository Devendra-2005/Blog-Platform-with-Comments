import React from 'react';

export const BlogCardSkeleton: React.FC = () => {
  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-pulse flex flex-col h-full">
      <div className="h-48 bg-slate-200 dark:bg-slate-800 w-full"></div>
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
          <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
        </div>
        <div className="flex items-center space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800"></div>
          <div className="space-y-1.5 flex-1">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BlogDetailsSkeleton: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-pulse">
      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800"></div>
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/6"></div>
        </div>
      </div>
      <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-3xl w-full"></div>
      <div className="space-y-4">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-4/5"></div>
      </div>
    </div>
  );
};
