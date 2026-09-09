import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Terminal, RefreshCw, Download, Filter, ChevronLeft, ChevronRight, Shield, User, Server, AlertTriangle, CreditCard, Settings, Search, X, Activity, BarChart3, Clock, ShieldCheck, Plus, Trash2, Edit, Wifi, Zap, ToggleLeft, ToggleRight, ListFilter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { AuditLogsApi, type AuditLogEntry } from '../services/api';
import { formatDateOnlyVi, formatDateTime, formatTimestampRelativeAbsolute } from '../utils/dateUtils';
import { createSignalRConnection } from '../services/api';

const PAGE_SIZE = 25;
const AUTO_REFRESH_INTERVAL = 30000;

const ACTION_CATEGORIES: { label: string; actions: string[] }[] = [
  { label: 'Xác thực', actions: ['LOGIN','LOGOUT','LOGIN_FAILED','PASSWORD_CHANGED','PASSWORD_RESET','TWO_FA_ENABLED','TWO_FA_DISABLED'] },
  { label: 'Người dùng', actions: ['USER_CREATED','USER_UPDATED','USER_DELETED','USER_ROLE_CHANGED'] },
  { label: 'Server', actions: ['SERVER_ADDED','SERVER_UPDATED','SERVER_DELETED','API_KEY_CREATED','API_KEY_REVOKED','API_KEY_REGENERATED'] },
  { label: 'Cảnh báo', actions: ['ALERT_TRIGGERED','ALERT_ACKNOWLEDGED','ALERT_RESOLVED','ALERT_DELETED'] },
  { label: 'Block IP', actions: ['AUTO_BLOCKED','MANUAL_BLOCK','IP_UNBLOCKED','RATE_LIMIT_BLOCKED'] },
  { label: 'Whitelist', actions: ['WHITELIST_ADDED','WHITELIST_REMOVED'] },
  { label: 'Ticket', actions: ['TICKET_CREATED','TICKET_STATUS_CHANGED','TICKET_ASSIGNED','TICKET_COMMENT_ADDED'] },
  { label: 'Thanh toán', actions: ['PAYMENT_INITIATED','PAYMENT_COMPLETED','PAYMENT_FAILED'] },
  { label: 'Gói cước', actions: ['TRIAL_SUBSCRIPTION_CREATED','SUBSCRIPTION_CREATED','SUBSCRIPTION_UPDATED','SUBSCRIPTION_CANCELLED'] },
  { label: 'Khác', actions: ['SETTINGS_UPDATED','DEFENSE_TRIGGERED','NOTIFICATION_SENT'] },
];

function getActionCategory(action: string): string {
  for (const cat of ACTION_CATEGORIES) if (cat.actions.some(a => action.toUpperCase().includes(a))) return cat.label;
  return 'Khác';
}

function getActionColor(action: string): { bg: string; text: string; border: string; dot: string } {
  const a = action.toUpperCase();
  if (a.includes('FAILED') || a.includes('DELETED') || a.includes('ERROR')) return { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20', dot: 'bg-rose-500' };
  if (a.includes('CREATED') || a.includes('ADDED') || a.includes('LOGIN') || a.includes('TRIGGERED')) return { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', dot: 'bg-emerald-500' };
  if (a.includes('UPDATED') || a.includes('CHANGED')) return { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', dot: 'bg-amber-500' };
  if (a.includes('BLOCKED')) return { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20', dot: 'bg-orange-500' };
  if (a.includes('ACKNOWLEDGED') || a.includes('RESOLVED')) return { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', dot: 'bg-blue-500' };
  return { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20', dot: 'bg-slate-500' };
}

function getActionIcon(action: string): React.ReactNode {
  const a = action.toUpperCase();
  if (a.includes('LOGIN')) return <Wifi size={14} />;
  if (a.includes('USER')) return <User size={14} />;
  if (a.includes('SERVER') || a.includes('API_KEY')) return <Server size={14} />;
  if (a.includes('ALERT') || a.includes('BLOCKED')) return <Shield size={14} />;
  if (a.includes('WHITELIST')) return <ShieldCheck size={14} />;
  if (a.includes('PAYMENT') || a.includes('SUBSCRIPTION')) return <CreditCard size={14} />;
  if (a.includes('TICKET')) return <Plus size={14} />;
  if (a.includes('DELETED')) return <Trash2 size={14} />;
  if (a.includes('UPDATED') || a.includes('CHANGED')) return <Edit size={14} />;
  return <Activity size={14} />;
}

const ENTITY_ICONS: Record<string, React.ReactNode> = {
  User: <User size={14} />, Server: <Server size={14} />, Alert: <AlertTriangle size={14} />, BlockedIP: <Shield size={14} />,
  Payment: <CreditCard size={14} />, Subscription: <CreditCard size={14} />, Settings: <Settings size={14} />, Ticket: <Plus size={14} />,
  Whitelist: <ShieldCheck size={14} />, TrafficLog: <Activity size={14} />,
};

interface SystemLogsProps { theme: Theme; t: any; }
interface AuditStat { action: string; count: number; }
interface TimelinePoint { Date: string; Count: number; }
interface TopUser { UserId: string; UserName: string; Email: string; ActionCount: number; }

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const SystemLogs = ({ theme, t }: SystemLogsProps) => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [stats, setStats] = useState<AuditStat[]>([]);
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);
  const [topUsers, setTopUsers] = useState<TopUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [auditAccessDenied, setAuditAccessDenied] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [selectedEntity, setSelectedEntity] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const [daysRange, setDaysRange] = useState(7);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [newLogsCount, setNewLogsCount] = useState(0);
  const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');
  const [exporting, setExporting] = useState(false);
  const autoRefreshRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastLoadTime = useRef<string>(new Date().toISOString());

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const [statsRes, timelineRes, topUsersRes] = await Promise.allSettled([ AuditLogsApi.getStats(daysRange), AuditLogsApi.getTimeline(daysRange), AuditLogsApi.getTopUsers(daysRange, 5) ]);
      if ([statsRes, timelineRes, topUsersRes].some(r => r.status === 'fulfilled' && !r.value.success && r.value.httpStatus === 403)) setAuditAccessDenied(true);
      if (statsRes.status === 'fulfilled' && statsRes.value.success) setStats(statsRes.value.data as AuditStat[]);
      if (timelineRes.status === 'fulfilled' && timelineRes.value.success) setTimeline(timelineRes.value.data as TimelinePoint[]);
      if (topUsersRes.status === 'fulfilled' && topUsersRes.value.success) setTopUsers(topUsersRes.value.data as TopUser[]);
    } catch { } finally { setStatsLoading(false); }
  }, [daysRange]);

  const loadLogs = useCallback(async (pageNum = 1) => {
    setLoading(true); setError(null);
    try {
      const filters: any = {};
      if (selectedAction) filters.action = selectedAction;
      if (selectedEntity) filters.entityType = selectedEntity;
      if (dateFrom) filters.fromDate = dateFrom;
      if (dateTo) filters.toDate = dateTo;
      const res = await AuditLogsApi.getAll(pageNum, PAGE_SIZE, filters);
      if (res.success && res.data) {
        setAuditAccessDenied(false); setLogs(res.data.items ?? []); setPage(res.data.page); setTotalPages(res.data.totalPages); setTotalCount(res.data.totalCount);
        lastLoadTime.current = new Date().toISOString(); return;
      }
      if (res.httpStatus === 403) { setAuditAccessDenied(true); setError('Bạn không có quyền xem nhật ký hệ thống. Chỉ tài khoản Admin hoặc SuperAdmin mới được phép (vai trò User không xem được).'); return; }
      if (res.httpStatus === 401) return setError(res.message || 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      setError(res.message?.trim() || 'Không tải được nhật ký. Kiểm tra API đang chạy và tài khoản của bạn.');
    } catch (err) { setError('Lỗi kết nối đến máy chủ.'); } finally { setLoading(false); }
  }, [selectedAction, selectedEntity, dateFrom, dateTo]);

  const checkNewLogs = useCallback(async () => {
    try {
      const res = await AuditLogsApi.getCountSince(lastLoadTime.current, selectedAction || undefined, selectedEntity || undefined);
      if (res.success && res.data && (res.data as any).count > 0) setNewLogsCount((res.data as any).count);
    } catch { }
  }, [selectedAction, selectedEntity]);

  useEffect(() => { loadStats(); loadLogs(1); }, [loadStats, loadLogs]);

  useEffect(() => {
    if (autoRefresh) autoRefreshRef.current = setInterval(() => { loadLogs(page); loadStats(); checkNewLogs(); }, AUTO_REFRESH_INTERVAL);
    else { if (autoRefreshRef.current) clearInterval(autoRefreshRef.current); setNewLogsCount(0); }
    return () => { if (autoRefreshRef.current) clearInterval(autoRefreshRef.current); };
  }, [autoRefresh, loadLogs, loadStats, checkNewLogs, page]);

  useEffect(() => {
    const { connect, disconnect } = createSignalRConnection({
      onAuditLogReceived: (auditLog) => {
        setLogs(prev => [auditLog as unknown as AuditLogEntry, ...prev.slice(0, PAGE_SIZE - 1)]);
        setTotalCount(prev => prev + 1); setNewLogsCount(prev => prev + 1);
      },
    });
    connect(); return disconnect;
  }, []);

  const displayLogs = searchQuery.trim() ? logs.filter(log => log.action.toLowerCase().includes(searchQuery.toLowerCase()) || (log.details ?? '').toLowerCase().includes(searchQuery.toLowerCase()) || (log.userName ?? '').toLowerCase().includes(searchQuery.toLowerCase()) || (log.ipAddress ?? '').includes(searchQuery)) : logs;

  const handleExport = async () => {
    setExporting(true);
    try { await AuditLogsApi.exportCsv({ action: selectedAction || undefined, entityType: selectedEntity || undefined, fromDate: dateFrom || undefined, toDate: dateTo || undefined }); }
    catch { } finally { setExporting(false); }
  };

  const topActions = stats.slice(0, 8);
  const totalActivity = stats.reduce((sum, s) => sum + s.count, 0);
  const maxCount = topActions.length > 0 ? topActions[0].count : 1;
  const maxTimeline = timeline.length > 0 ? Math.max(...timeline.map(t => t.Count), 1) : 1;
  const recentLogs = logs.slice(0, 5);

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 relative">
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex justify-between items-start md:items-end gap-4 flex-col md:flex-row">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide flex items-center gap-3">
            <Activity size={32} className="text-blue-400" /> Nhật Ký Hệ Thống
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium tracking-wide">
            {totalCount > 0 ? `${totalCount.toLocaleString('vi-VN')} hoạt động — trang ${page}/${totalPages}` : 'Theo dõi mọi hoạt động trong hệ thống'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {newLogsCount > 0 && (
            <button onClick={() => { loadLogs(1); setNewLogsCount(0); }} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-widest shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-pulse transition-all">
              <Zap size={14} /> {newLogsCount} mới
            </button>
          )}
          <button onClick={() => setAutoRefresh(v => !v)} className={cn("flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border", autoRefresh ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-white/5 hover:bg-white/10 text-slate-300 border-white/5")}>
            {autoRefresh ? <ToggleRight size={16} /> : <ToggleLeft size={16} />} <span className="hidden sm:inline">{autoRefresh ? 'Auto: Bật' : 'Auto: Tắt'}</span>
          </button>
          <button onClick={() => setViewMode(v => v === 'table' ? 'timeline' : 'table')} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 transition-all">
            {viewMode === 'table' ? <Clock size={16} /> : <BarChart3 size={16} />}
          </button>
          <button onClick={() => { loadLogs(page); loadStats(); setNewLogsCount(0); }} className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 transition-all">
            <RefreshCw size={16} className={loading ? 'animate-spin text-blue-400' : ''} />
          </button>
          <button onClick={handleExport} disabled={displayLogs.length === 0 || exporting} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-black uppercase tracking-widest shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all">
            {exporting ? <RefreshCw size={14} className="animate-spin" /> : <Download size={14} />} <span className="hidden sm:inline">{exporting ? 'Đang xuất…' : 'Xuất CSV'}</span>
          </button>
        </div>
      </motion.div>

      {/* Error state */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className={cn("rounded-2xl border px-5 py-4 text-sm font-bold flex items-center gap-3 shadow-[0_0_15px_rgba(0,0,0,0.3)]", auditAccessDenied ? "border-amber-500/30 bg-amber-500/10 text-amber-400" : "border-rose-500/20 bg-rose-500/10 text-rose-400")}>
            <AlertTriangle size={20} className="shrink-0" /> {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Stats & Filters */}
        <motion.div variants={itemVariants} className="xl:col-span-3 space-y-6">
          <div className="glass-panel rounded-3xl border border-white/5 p-6 relative overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><BarChart3 size={14} className="text-blue-400" /> Thống Kê</h3>
              <div className="flex gap-1 bg-black/40 p-1 rounded-lg border border-white/5">
                {[7, 30, 90].map(d => (
                  <button key={d} onClick={() => setDaysRange(d)} className={cn("px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest transition-all", daysRange === d ? "bg-blue-600 text-white" : "text-slate-500 hover:text-white")}>{d}D</button>
                ))}
              </div>
            </div>

            {statsLoading ? (
              <div className="flex flex-col items-center justify-center py-10 opacity-50"><RefreshCw size={24} className="animate-spin text-blue-500 mb-2" /><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Đang tải...</p></div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3">
                  <StatCard label="Tổng H.Động" value={totalActivity} color="blue" icon={<Activity size={16} />} />
                  <StatCard label="Tạo/Đ.Nhập" value={stats.filter(s => s.action.includes('CREATED') || s.action.includes('ADDED') || s.action.includes('LOGIN')).reduce((sum, s) => sum + s.count, 0)} color="emerald" icon={<Plus size={16} />} />
                  <StatCard label="Cập nhật" value={stats.filter(s => s.action.includes('UPDATED') || s.action.includes('CHANGED')).reduce((sum, s) => sum + s.count, 0)} color="amber" icon={<Edit size={16} />} />
                  <StatCard label="Cảnh báo" value={stats.filter(s => s.action.includes('FAILED') || s.action.includes('DELETED') || s.action.includes('BLOCKED')).reduce((sum, s) => sum + s.count, 0)} color="rose" icon={<Shield size={16} />} />
                </div>

                {topActions.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Top Hành Động</h4>
                    <div className="space-y-2">
                      {topActions.map((stat) => {
                        const color = getActionColor(stat.action);
                        const pct = (stat.count / maxCount) * 100;
                        return (
                          <button key={stat.action} onClick={() => { setSelectedAction(stat.action); setPage(1); loadLogs(1); }} className="w-full flex items-center gap-3 p-2 rounded-xl bg-black/40 border border-white/5 hover:bg-white/[0.02] transition-colors group">
                            <span className={cn('text-[10px] font-black uppercase tracking-widest min-w-[120px] text-left truncate', color.text)}>{stat.action}</span>
                            <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden"><div className={cn('h-full rounded-full transition-all', color.dot)} style={{ width: `${pct}%` }} /></div>
                            <span className="text-[10px] font-mono text-slate-400 font-bold">{stat.count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="glass-panel rounded-3xl border border-white/5 p-6 relative overflow-hidden">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-6"><ListFilter size={14} className="text-blue-400" /> Tìm Kiếm & Lọc</h3>
             <div className="space-y-4">
                <div className="relative">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input type="text" placeholder="Tìm theo action, user, IP..." value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
                    className="w-full pl-11 pr-4 py-3 text-sm rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 block mb-1.5">Loại hành động</label>
                  <select value={selectedAction} onChange={e => { setSelectedAction(e.target.value); setPage(1); }} className="w-full px-4 py-3 text-sm rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer">
                    <option value="" className="bg-slate-900">Tất cả hành động</option>
                    {ACTION_CATEGORIES.flatMap(cat => cat.actions.map(a => <option key={a} value={a} className="bg-slate-900">{cat.label}: {a.replace(/_/g, ' ')}</option>))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 block mb-1.5">Đối tượng</label>
                  <select value={selectedEntity} onChange={e => { setSelectedEntity(e.target.value); setPage(1); }} className="w-full px-4 py-3 text-sm rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer">
                    <option value="" className="bg-slate-900">Tất cả đối tượng</option>
                    {['User', 'Server', 'Alert', 'Ticket', 'BlockedIP', 'Whitelist', 'Payment', 'Subscription'].map(e => <option key={e} value={e} className="bg-slate-900">{e}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 block mb-1.5">Từ ngày</label>
                    <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} className="w-full px-4 py-3 text-sm rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-blue-500 transition-all" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 block mb-1.5">Đến ngày</label>
                    <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} className="w-full px-4 py-3 text-sm rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-blue-500 transition-all" />
                  </div>
                </div>
                {(selectedAction || selectedEntity || dateFrom || dateTo) && (
                  <button onClick={() => { setSelectedAction(''); setSelectedEntity(''); setDateFrom(''); setDateTo(''); setPage(1); }} className="w-full py-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs font-black uppercase tracking-widest hover:bg-rose-500/20 transition-all">
                    Xóa Bộ Lọc
                  </button>
                )}
             </div>
          </div>
        </motion.div>

        {/* Right Column: Logs List */}
        <motion.div variants={itemVariants} className="xl:col-span-9">
          <div className="glass-panel rounded-3xl border border-white/5 overflow-hidden flex flex-col h-full min-h-[700px]">
            <div className="overflow-x-auto flex-1 scrollbar-thin scrollbar-thumb-white/10">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] uppercase tracking-widest text-slate-500 bg-black/40 border-b border-white/5">
                    <th className="px-6 py-5 font-black">Hành động</th>
                    <th className="px-6 py-5 font-black">Đối tượng</th>
                    <th className="px-6 py-5 font-black hidden md:table-cell">Chi tiết</th>
                    <th className="px-6 py-5 font-black">Người dùng & IP</th>
                    <th className="px-6 py-5 font-black">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loading ? (
                    <tr><td colSpan={5} className="px-6 py-32 text-center"><RefreshCw size={24} className="animate-spin text-blue-500 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Đang tải nhật ký hệ thống...</p></td></tr>
                  ) : displayLogs.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-32 text-center opacity-50"><Terminal size={32} className="text-slate-500 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Không tìm thấy nhật ký phù hợp</p></td></tr>
                  ) : (
                    displayLogs.map(log => {
                      const { bg, text, border } = getActionColor(log.action);
                      const ts = formatTimestampRelativeAbsolute(log.timestamp);
                      return (
                        <tr key={log.id} onClick={() => setSelectedLog(log)} className="transition-colors hover:bg-white/[0.02] cursor-pointer group">
                          <td className="px-6 py-4 align-top">
                            <span className={cn('text-[10px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-lg border whitespace-nowrap inline-flex items-center gap-1.5', bg, text, border)}>
                              {getActionIcon(log.action)} {log.action}
                            </span>
                            <p className="text-[10px] text-slate-500 mt-2 font-bold">{getActionCategory(log.action)}</p>
                          </td>
                          <td className="px-6 py-4 align-top">
                            {log.entityType ? (
                              <div className="flex items-center gap-2 text-xs">
                                <span className="p-1.5 rounded-md bg-white/5 border border-white/10 text-slate-400 shadow-inner">{ENTITY_ICONS[log.entityType] ?? <Terminal size={14} />}</span>
                                <span className="font-bold text-white">{log.entityType}</span>
                              </div>
                            ) : <span className="text-xs text-slate-600">—</span>}
                            {log.entityId && <p className="text-[10px] font-mono text-slate-500 mt-2 truncate max-w-[120px]" title={log.entityId}>{log.entityId.slice(0, 8)}…</p>}
                          </td>
                          <td className="px-6 py-4 align-top hidden md:table-cell">
                            <p className="text-sm font-medium text-slate-400 leading-relaxed max-w-sm line-clamp-2 group-hover:text-slate-300 transition-colors" title={log.details ?? undefined}>
                              {log.details ? log.details : <span className="text-slate-600">—</span>}
                            </p>
                          </td>
                          <td className="px-6 py-4 align-top">
                            {log.userName ? <span className="text-sm font-bold text-blue-400 block mb-1">{log.userName}</span> : <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">Hệ thống</span>}
                            {log.ipAddress ? <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black/40 border border-white/5 text-slate-400">{log.ipAddress}</span> : <span className="text-xs text-slate-600">—</span>}
                          </td>
                          <td className="px-6 py-4 align-top">
                            <div title={ts.absolute} className="text-xs font-bold text-slate-400 whitespace-nowrap">{ts.relative}</div>
                            <div className="text-[10px] font-mono text-slate-500 mt-1">{formatDateOnlyVi(log.timestamp)}</div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-between p-5 border-t border-white/5 bg-black/20">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Hiển thị {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, totalCount)} / {totalCount.toLocaleString('vi-VN')} bản ghi
                </p>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setPage(p => Math.max(1, p - 1)); loadLogs(page - 1); }} disabled={page <= 1} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-400 disabled:opacity-30 transition-all">
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    let p: number;
                    if (totalPages <= 7) p = i + 1;
                    else if (page <= 4) { p = i + 1; if (i === 6) p = totalPages; }
                    else if (page >= totalPages - 3) p = i === 0 ? 1 : totalPages - 6 + i;
                    else p = i === 0 ? 1 : i === 6 ? totalPages : page - 3 + i;
                    return (
                      <button key={p} onClick={() => { setPage(p); loadLogs(p); }} className={cn('w-9 h-9 text-xs font-black rounded-xl border transition-all', page === p ? 'bg-blue-600 border-blue-500 text-white shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-400')}>
                        {p}
                      </button>
                    );
                  })}
                  <button onClick={() => { setPage(p => Math.min(totalPages, p + 1)); loadLogs(page + 1); }} disabled={page >= totalPages} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-400 disabled:opacity-30 transition-all">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Log Detail Modal */}
      <AnimatePresence>
        {selectedLog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedLog(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg relative z-10 glass-panel rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center gap-4">
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center border shadow-inner', getActionColor(selectedLog.action).bg, getActionColor(selectedLog.action).border)}>
                    <Terminal size={24} className={cn("drop-shadow-[0_0_8px_currentColor]", getActionColor(selectedLog.action).text)} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white">Chi Tiết Hoạt Động</h3>
                    <p className="text-[10px] font-mono text-slate-500 mt-1">ID: {selectedLog.id}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedLog(null)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><X size={16} /></button>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex items-center gap-3">
                  <span className={cn('text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border', getActionColor(selectedLog.action).bg, getActionColor(selectedLog.action).text, getActionColor(selectedLog.action).border)}>
                    {selectedLog.action}
                  </span>
                  <span className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-black/40 border border-white/5 text-slate-400">
                    {getActionCategory(selectedLog.action)}
                  </span>
                </div>

                <div className="bg-black/40 rounded-2xl p-5 border border-white/5 space-y-4 shadow-inner">
                  {[
                    { label: 'Chi tiết', value: selectedLog.details ?? '—', mono: false },
                    { label: 'Đối tượng', value: selectedLog.entityType ?? '—', mono: false },
                    { label: 'Entity ID', value: selectedLog.entityId ?? '—', mono: true },
                    { label: 'Người thực hiện', value: selectedLog.userName ?? 'Hệ thống', mono: false },
                    { label: 'Địa chỉ IP', value: selectedLog.ipAddress ?? '—', mono: true },
                    { label: 'Thời gian', value: formatDateTime(selectedLog.timestamp), mono: false },
                  ].map(({ label, value, mono }) => (
                    <div key={label} className="flex gap-4">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 min-w-[120px] shrink-0 pt-0.5">{label}</span>
                      <span className={cn('text-sm flex-1 break-all', mono ? 'font-mono text-slate-400' : 'text-slate-300 font-medium', label === 'Người thực hiện' && selectedLog.userName ? 'text-blue-400 font-bold' : '')}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end p-6 border-t border-white/5 bg-white/[0.02]">
                <button onClick={() => setSelectedLog(null)} className="px-6 py-2.5 rounded-xl font-black text-sm bg-white/5 hover:bg-white/10 text-white transition-all border border-white/5">Đóng</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

function StatCard({ label, value, color, icon }: { label: string; value: number; color: 'blue' | 'emerald' | 'amber' | 'rose' | 'orange'; icon: React.ReactNode; }) {
  const colors = {
    blue: 'bg-blue-600/10 border-blue-500/20 text-blue-400', emerald: 'bg-emerald-600/10 border-emerald-500/20 text-emerald-400',
    amber: 'bg-amber-600/10 border-amber-500/20 text-amber-400', rose: 'bg-rose-600/10 border-rose-500/20 text-rose-400',
    orange: 'bg-orange-600/10 border-orange-500/20 text-orange-400',
  };
  return (
    <div className={cn('rounded-2xl p-4 border text-center shadow-inner', colors[color])}>
      <div className="flex items-center justify-center gap-2 mb-2 opacity-80">{icon}</div>
      <p className="text-2xl font-black mb-1 drop-shadow-[0_0_8px_currentColor]">{value.toLocaleString('vi-VN')}</p>
      <p className="text-[10px] opacity-70 uppercase font-bold tracking-widest">{label}</p>
    </div>
  );
}
