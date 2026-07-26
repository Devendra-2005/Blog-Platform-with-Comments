import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: LucideIcon;
  gradient: string;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon: Icon, gradient }) => {
  return (
    <div className="glass-card rounded-3xl p-6 relative overflow-hidden flex items-center justify-between">
      <div className="space-y-2 z-10">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</p>
        <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{value}</h3>
        {subtitle && <p className="text-xs text-slate-400 font-medium">{subtitle}</p>}
      </div>

      <div className={`w-14 h-14 rounded-2xl ${gradient} flex items-center justify-center text-white shadow-lg shrink-0`}>
        <Icon className="w-7 h-7" />
      </div>
    </div>
  );
};
