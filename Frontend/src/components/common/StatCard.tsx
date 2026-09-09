import React from 'react';
import { cn } from '../../lib/utils';
import { Theme } from '../../types';

interface StatCardProps {
  label: string;
  value: string;
  icon: any;
  trend?: string;
  color: string;
  theme: Theme;
}

export const StatCard = ({ label, value, icon: Icon, trend, color, theme }: StatCardProps) => (
  <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16 group-hover:bg-[var(--color-brand-cyan)]/10 transition-colors duration-500" />
    <div className="flex justify-between items-start mb-4 relative z-10">
      <div className={cn("p-2.5 rounded-xl shadow-lg border border-white/20", color)}>
        <Icon size={22} className="text-white drop-shadow-md" />
      </div>
      {trend && (
        <span className={cn("text-[11px] font-bold px-2.5 py-1 rounded-full border", trend.startsWith('+') ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-emerald-500/10 text-emerald-600 border-transparent")}>
          {trend}
        </span>
      )}
    </div>
    <p className="text-sm mb-1 text-slate-400 font-medium relative z-10">{label}</p>
    <h3 className="text-3xl font-bold text-white tracking-wide drop-shadow-md relative z-10">{value}</h3>
  </div>
);
