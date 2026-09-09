import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell, Check, CheckCheck, Trash2, RefreshCw, ChevronLeft, ChevronRight,
  AlertTriangle, Ticket, Server, Shield, Info, ExternalLink, Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { NotificationsApi } from '../services/api';
import { formatRelativeNotification } from '../utils/dateUtils';

const PAGE_SIZE = 20;

const TYPE_CONFIG: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string; glow: string; label: string }> = {
  Ticket:  { icon: <Ticket size={16} />, color: 'text-purple-400', bg: 'bg-purple-500/20', border: 'border-purple-500/30', glow: 'shadow-[0_0_15px_rgba(168,85,247,0.3)]', label: 'Ticket' },
  Alert:   { icon: <AlertTriangle size={16} />, color: 'text-rose-400', bg: 'bg-rose-500/20', border: 'border-rose-500/30', glow: 'shadow-[0_0_15px_rgba(244,63,94,0.3)]', label: 'Cảnh báo' },
  Server:  { icon: <Server size={16} />, color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500/30', glow: 'shadow-[0_0_15px_rgba(59,130,246,0.3)]', label: 'Server' },
  Security:{ icon: <Shield size={16} />, color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', glow: 'shadow-[0_0_15px_rgba(16,185,129,0.3)]', label: 'Bảo mật' },
};

function typeConfig(type: string) {
  return TYPE_CONFIG[type] ?? { icon: <Info size={16} />, color: 'text-slate-400', bg: 'bg-slate-500/20', border: 'border-slate-500/30', glow: '', label: type };
}

interface NotificationCenterProps {
  theme: Theme;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
};

export const NotificationCenter = ({ theme }: NotificationCenterProps) => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filterRead, setFilterRead] = useState<string>('');
  const [filterType, setFilterType] = useState('');

  const load = useCallback(async (pageNum = 1) => {
    setLoading(true); setError(null);
    try {
      const [dataRes, countRes] = await Promise.all([
        NotificationsApi.getNotifications(pageNum, PAGE_SIZE, filterRead ? filterRead === 'true' : undefined, filterType || undefined),
        NotificationsApi.getUnreadCount(),
      ]);
      if (dataRes) {
        setNotifications(dataRes.items);
        setPage(dataRes.page);
        setTotalPages(dataRes.totalPages);
        setTotalCount(dataRes.totalCount);
      } else setError('Không tải được thông báo.');
      setUnreadCount(countRes);
    } catch { setError('Lỗi kết nối'); }
    finally { setLoading(false); }
  }, [filterRead, filterType]);

  useEffect(() => { load(1); }, [load]);

  const handleMarkRead = async (id: string) => {
    await NotificationsApi.markAsRead(id);
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, isRead: true } : n));
    setUnreadCount(c => Math.max(0, c - 1));
  };

  const handleMarkAllRead = async () => {
    await NotificationsApi.markAllAsRead();
    setNotifications(ns => ns.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleDelete = async (id: string) => {
    await NotificationsApi.deleteNotification(id);
    setNotifications(ns => ns.filter(n => n.id !== id));
  };

  const handleClearRead = async () => {
    await NotificationsApi.clearRead();
    setNotifications(ns => ns.filter(n => !n.isRead));
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-6xl mx-auto space-y-6">
      
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide">
            Trung Tâm Thông Báo
          </h2>
          <p className="text-blue-300/80 font-mono text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread / ${totalCount} total notifications` : `${totalCount} notifications`}
          </p>
        </div>
        <div className="flex gap-3">
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-500/30 text-xs font-bold transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]">
              <CheckCheck size={16} /> Đánh dấu tất cả đã đọc
            </button>
          )}
          <button onClick={handleClearRead} className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-400 transition-all hover:text-rose-400 hover:border-rose-500/30">
            <Trash2 size={16} />
          </button>
          <button onClick={() => load(page)} className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-400 transition-all hover:text-white">
            <RefreshCw size={16} className={loading ? 'animate-spin text-blue-400' : ''} />
          </button>
        </div>
      </motion.div>

      {/* Filter bar */}
      <motion.div variants={itemVariants} className="glass-panel rounded-2xl p-4 flex flex-wrap gap-4 items-center border border-white/5">
        <div className="flex items-center gap-2 text-slate-400 font-bold uppercase text-xs tracking-wider shrink-0 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
          <Filter size={14} /> Filters
        </div>
        <select value={filterRead} onChange={e => { setFilterRead(e.target.value); setPage(1); }}
          className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 transition-all">
          <option value="">Trạng thái (Tất cả)</option>
          <option value="false">Chưa đọc</option>
          <option value="true">Đã đọc</option>
        </select>
        <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }}
          className="bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 transition-all">
          <option value="">Loại cảnh báo (Tất cả)</option>
          <option value="Ticket">Ticket</option>
          <option value="Alert">Alert (Cảnh báo)</option>
          <option value="Server">Server</option>
          <option value="Security">Security (Bảo mật)</option>
        </select>
      </motion.div>

      {error && <motion.div variants={itemVariants} className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-rose-400 font-bold">{error}</motion.div>}

      {/* Notification list */}
      <motion.div variants={itemVariants} className="glass-panel rounded-3xl border border-white/5 overflow-hidden flex flex-col min-h-[500px] relative">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="flex-1 divide-y divide-white/5 z-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-slate-500">
              <RefreshCw size={32} className="animate-spin mb-4 text-blue-500/50" />
              <p className="font-bold tracking-widest text-sm uppercase">Đang đồng bộ dữ liệu...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-slate-500">
              <Bell size={48} className="mb-4 text-slate-600 opacity-50" />
              <p className="font-bold tracking-widest text-sm uppercase text-slate-400">
                {filterRead || filterType ? 'Không tìm thấy thông báo phù hợp' : 'Hòm thư trống'}
              </p>
            </div>
          ) : (
            notifications.map((n) => {
              const tc = typeConfig(n.type);
              return (
                <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  className={cn(
                    "flex items-start gap-5 px-6 py-5 transition-all duration-300 group hover:bg-white/[0.03]",
                    !n.isRead && "bg-blue-500/5 border-l-4 border-l-blue-500 pl-5"
                  )}>
                  
                  {/* Icon */}
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border", tc.bg, tc.color, tc.border, tc.glow)}>
                    {tc.icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4">
                      <p className={cn("text-base font-bold truncate", n.isRead ? "text-slate-400" : "text-white")}>
                        {n.title}
                      </p>
                      <span className="text-xs font-mono text-slate-500 shrink-0 whitespace-nowrap">{formatRelativeNotification(n.createdAt)}</span>
                    </div>
                    <p className="text-sm mt-1 leading-relaxed text-slate-400 pr-10">
                      {n.message}
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className={cn("text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded bg-black/40 border border-white/5", tc.color)}>
                        {tc.label}
                      </span>
                      {!n.isRead && <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div> NEW</span>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 duration-300">
                    {!n.isRead && (
                      <button onClick={() => handleMarkRead(n.id)} className="p-2 rounded-xl bg-black/40 border border-white/10 hover:bg-emerald-500/20 hover:border-emerald-500/40 hover:text-emerald-400 text-slate-400 transition-all" title="Mark as read">
                        <Check size={16} />
                      </button>
                    )}
                    {n.link && (
                      <a href={n.link} target="_blank" rel="noopener noreferrer" className="p-2 rounded-xl bg-black/40 border border-white/10 hover:bg-blue-500/20 hover:border-blue-500/40 hover:text-blue-400 text-slate-400 transition-all" title="Open link">
                        <ExternalLink size={16} />
                      </a>
                    )}
                    <button onClick={() => handleDelete(n.id)} className="p-2 rounded-xl bg-black/40 border border-white/10 hover:bg-rose-500/20 hover:border-rose-500/40 hover:text-rose-400 text-slate-400 transition-all" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/5 bg-black/20 z-10">
            <p className="text-xs font-mono text-slate-500">
              Showing {((page - 1) * PAGE_SIZE) + 1} to {Math.min(page * PAGE_SIZE, totalCount)} of {totalCount.toLocaleString('vi-VN')}
            </p>
            <div className="flex gap-2">
              <button onClick={() => { setPage(p => Math.max(1, p - 1)); load(page - 1); }} disabled={page <= 1}
                className="p-2 rounded-xl bg-black/40 border border-white/10 text-slate-400 hover:bg-white/10 transition-all disabled:opacity-30">
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let p: number;
                if (totalPages <= 5) p = i + 1;
                else if (page <= 3) p = i === 4 ? totalPages : i + 1;
                else if (page >= totalPages - 2) p = i === 0 ? 1 : totalPages - 4 + i;
                else p = i === 0 ? 1 : i === 4 ? totalPages : page - 2 + i;
                return (
                  <button key={p} onClick={() => { setPage(p); load(p); }}
                    className={cn('w-10 h-10 text-sm font-bold rounded-xl border transition-all',
                      page === p ? 'bg-blue-600 border-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]' : 'bg-black/40 border-white/10 hover:bg-white/10 text-slate-400')}>
                    {p}
                  </button>
                );
              })}
              <button onClick={() => { setPage(p => Math.min(totalPages, p + 1)); load(page + 1); }} disabled={page >= totalPages}
                className="p-2 rounded-xl bg-black/40 border border-white/10 text-slate-400 hover:bg-white/10 transition-all disabled:opacity-30">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default NotificationCenter;
