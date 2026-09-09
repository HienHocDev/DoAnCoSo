import React, { useState, useEffect, useCallback } from 'react';
import { TicketIcon, Plus, Search, RefreshCw, ChevronLeft, ChevronRight, AlertTriangle, Clock, User as UserIcon, MessageSquare, X, Check, Filter, Eye, ChevronDown, Send, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { TicketsApi, UsersApi, type Ticket, type TicketComment, type User } from '../services/api';
import { getStoredUser } from '../services/api';
import { formatDateTime, formatRelativeLongTruoc } from '../utils/dateUtils';

const PAGE_SIZE = 15;

const STATUS_OPTIONS = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'OPEN', label: 'Mở', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { value: 'IN_PROGRESS', label: 'Đang xử lý', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  { value: 'PENDING', label: 'Chờ phản hồi', color: 'text-orange-400', bg: 'bg-orange-500/10' },
  { value: 'RESOLVED', label: 'Đã giải quyết', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { value: 'CLOSED', label: 'Đóng', color: 'text-slate-400', bg: 'bg-slate-500/10' },
];

const PRIORITY_OPTIONS = [
  { value: '', label: 'Tất cả mức độ' },
  { value: 'Critical', label: 'Nghiêm trọng', color: 'text-rose-400', bg: 'bg-rose-500/10' },
  { value: 'High', label: 'Cao', color: 'text-orange-400', bg: 'bg-orange-500/10' },
  { value: 'Medium', label: 'Trung bình', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  { value: 'Low', label: 'Thấp', color: 'text-blue-400', bg: 'bg-blue-500/10' },
];

const CATEGORY_OPTIONS = ['', 'An ninh mạng', 'Hệ thống', 'Ứng dụng', 'Mạng', 'Phần cứng', 'Khác'];

const STATUS_COLORS: Record<string, string> = {
  OPEN: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  IN_PROGRESS: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  PENDING: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  RESOLVED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  CLOSED: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
};

const STATUS_DOT: Record<string, string> = {
  OPEN: 'bg-blue-400 shadow-[0_0_8px_#60a5fa]',
  IN_PROGRESS: 'bg-yellow-400 shadow-[0_0_8px_#facc15]',
  PENDING: 'bg-orange-400 shadow-[0_0_8px_#fb923c]',
  RESOLVED: 'bg-emerald-400 shadow-[0_0_8px_#34d399]',
  CLOSED: 'bg-slate-400',
};

const PRIORITY_COLORS: Record<string, string> = {
  Critical: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  High: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  Medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  Low: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
};

// ─── Detail Modal ──────────────────────────────────────────────────────────────

function TicketDetailModal({ ticket, onClose, onRefresh }: { ticket: Ticket | null; onClose: () => void; onRefresh: () => void; }) {
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const currentUser = getStoredUser();

  const handleStatusChange = async (newStatus: string) => {
    if (!ticket || !currentUser) return;
    setSubmitting(true);
    try {
      await TicketsApi.updateStatus(ticket.id, newStatus, currentUser.id);
      onRefresh(); onClose();
    } catch { alert('Lỗi cập nhật trạng thái'); } finally { setSubmitting(false); }
  };

  const handleAddComment = async () => {
    if (!ticket || !comment.trim() || !currentUser) return;
    setSubmitting(true);
    try {
      await TicketsApi.addComment(ticket.id, currentUser.id, comment.trim());
      setComment(''); onRefresh();
    } catch { alert('Lỗi thêm bình luận'); } finally { setSubmitting(false); }
  };

  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-2xl relative z-10 glass-panel rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-white/5 bg-white/[0.02] shrink-0">
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-3 mb-3">
              <span className={cn('inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border', STATUS_COLORS[ticket.status])}>
                <span className={cn('w-2 h-2 rounded-full', STATUS_DOT[ticket.status])} /> {ticket.status.replace('_', ' ')}
              </span>
              <span className={cn('text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border', PRIORITY_COLORS[ticket.priority])}>
                {ticket.priority}
              </span>
            </div>
            <h3 className="text-xl font-black text-white truncate">{ticket.title}</h3>
            <p className="text-xs font-mono text-slate-500 mt-1">{ticket.ticketNumber}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors shrink-0"><X size={16} /></button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10">
          {/* Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 rounded-2xl bg-black/40 p-5 border border-white/5 shadow-inner">
            {[
              { label: 'Người tạo', value: ticket.createdByName ?? '—' },
              { label: 'Người xử lý', value: ticket.assignedToName ?? 'Chưa phân công', highlight: !ticket.assignedToName },
              { label: 'Danh mục', value: ticket.category ?? '—' },
              { label: 'Hạn xử lý', value: ticket.dueDate ? formatDateTime(ticket.dueDate) : '—' },
              { label: 'Tạo lúc', value: formatDateTime(ticket.createdAt) },
              { label: 'Cập nhật', value: formatDateTime(ticket.updatedAt) },
            ].map((m, i) => (
              <div key={i}>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{m.label}</p>
                <p className={cn('text-sm font-bold', m.highlight ? 'text-amber-400' : 'text-slate-300')}>{m.value}</p>
              </div>
            ))}
          </div>

          {/* Description */}
          {ticket.description && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-2"><AlertTriangle size={12} className="text-blue-400" /> Mô tả chi tiết</p>
              <p className="text-sm leading-relaxed rounded-2xl p-5 bg-black/40 text-slate-300 border border-white/5 shadow-inner whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>
          )}

          {/* Comments */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
              <MessageSquare size={12} className="text-purple-400" /> Phản hồi ({ticket.comments?.length ?? 0})
            </p>
            <div className="space-y-3">
              {(!ticket.comments || ticket.comments.length === 0) ? (
                <div className="p-8 text-center rounded-2xl border border-white/5 border-dashed opacity-50">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Chưa có phản hồi nào.</p>
                </div>
              ) : (
                ticket.comments.map(c => (
                  <div key={c.id} className={cn('rounded-2xl p-4 text-sm relative overflow-hidden',
                    c.isInternal ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-black/40 border border-white/5 shadow-inner'
                  )}>
                    {c.isInternal && <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/10 rounded-full blur-[20px] pointer-events-none" />}
                    <div className="flex items-center justify-between mb-2 relative z-10">
                      <span className={cn('text-xs font-black uppercase tracking-widest', c.isInternal ? 'text-amber-400' : 'text-blue-400')}>{c.userName}</span>
                      <div className="flex items-center gap-3">
                        {c.isInternal && <span className="text-[9px] text-black bg-amber-400 font-black px-1.5 py-0.5 rounded uppercase tracking-widest">NỘI BỘ</span>}
                        <span className="text-[10px] font-mono text-slate-500">{formatRelativeLongTruoc(c.createdAt)}</span>
                      </div>
                    </div>
                    <p className="leading-relaxed text-slate-300 relative z-10 whitespace-pre-wrap">{c.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-white/5 bg-white/[0.02] shrink-0 space-y-4">
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.filter(s => s.value && s.value !== ticket.status).map(s => (
              <button key={s.value} onClick={() => handleStatusChange(s.value!)} disabled={submitting}
                className="px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl bg-black/40 border border-white/10 hover:bg-white/10 text-slate-300 transition-all disabled:opacity-40">
                Chuyển: {s.label}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <input type="text" value={comment} onChange={e => setComment(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') handleAddComment(); }} placeholder="Viết phản hồi của bạn…"
              className="flex-1 rounded-xl px-5 py-3 text-sm bg-black/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all" />
            <button onClick={handleAddComment} disabled={!comment.trim() || submitting} className="px-6 py-3 rounded-xl font-black text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all flex items-center justify-center">
              <Send size={16} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Create Ticket Modal ───────────────────────────────────────────────────────

function CreateTicketModal({ currentUser, tenantId, onClose, onSuccess }: { currentUser: any; tenantId?: string; onClose: () => void; onSuccess: () => void; }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium', category: '', selectedTenantId: tenantId || '' });
  const [submitting, setSubmitting] = useState(false);
  const isSuperAdmin = currentUser?.role === 'SuperAdmin';

  const handleSubmit = async () => {
    if (!form.title.trim()) return alert('Vui lòng nhập tiêu đề');
    setSubmitting(true);
    try {
      const payload: any = { title: form.title, description: form.description, priority: form.priority, category: form.category || undefined, createdBy: currentUser.id };
      if (form.selectedTenantId && form.selectedTenantId.trim()) payload.tenantId = form.selectedTenantId;
      const res = await TicketsApi.create(payload);
      if (res.success) { onSuccess(); onClose(); } else alert(res.message || 'Tạo ticket thất bại');
    } catch { alert('Lỗi tạo ticket'); } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-lg relative z-10 glass-panel rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/[0.02]">
          <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2"><Plus size={16} className="text-blue-400" /> Tạo Ticket Hỗ Trợ</h3>
          <button onClick={onClose} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><X size={14} /></button>
        </div>
        <div className="p-6 space-y-5">
          {isSuperAdmin && (
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tenant ID (Optional)</label>
              <input value={form.selectedTenantId} onChange={e => setForm({ ...form, selectedTenantId: e.target.value })} placeholder="Nhập Tenant ID hoặc để trống"
                className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-bold" />
              <p className="text-[10px] text-slate-500 mt-1 ml-1 font-bold">Để trống để tạo ticket cho chính bạn</p>
            </div>
          )}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tiêu đề *</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Tóm tắt vấn đề..."
              className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mô tả chi tiết</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Cung cấp chi tiết để chúng tôi hỗ trợ tốt nhất..."
              className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-medium resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mức ưu tiên</label>
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white outline-none focus:border-blue-500 transition-all text-sm font-bold appearance-none cursor-pointer">
                {PRIORITY_OPTIONS.filter(p => p.value).map(p => <option key={p.value} value={p.value} className="bg-slate-900">{p.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Danh mục</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white outline-none focus:border-blue-500 transition-all text-sm font-bold appearance-none cursor-pointer">
                <option value="" className="bg-slate-900">—</option>
                {CATEGORY_OPTIONS.filter(c => c).map(c => <option key={c} value={c} className="bg-slate-900">{c}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="flex gap-3 p-6 border-t border-white/5 bg-black/20">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl font-black text-sm bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-white/5">Hủy</button>
          <button onClick={handleSubmit} disabled={submitting} className="flex-1 py-3 rounded-xl font-black text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all disabled:opacity-50">
            {submitting ? 'Đang tạo…' : 'Gửi Yêu Cầu'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const TicketManagement = ({ theme, userRole }: { theme: Theme; userRole?: string; }) => {
  const isStaff = userRole === 'Staff';
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [detailTicket, setDetailTicket] = useState<Ticket | null>(null);

  const currentUser = getStoredUser();

  const load = useCallback(async (pageNum = 1) => {
    setLoading(true); setError(null);
    try {
      const res = await TicketsApi.getAll(pageNum, PAGE_SIZE, { status: filterStatus || undefined, priority: filterPriority || undefined, category: filterCategory || undefined });
      if (res.success && res.data) { setTickets(res.data.items as Ticket[]); setPage(res.data.page); setTotalPages(res.data.totalPages); setTotalCount(res.data.totalCount); } 
      else setError(res.message || 'Không tải được tickets');
    } catch { setError('Lỗi kết nối'); } finally { setLoading(false); }
  }, [filterStatus, filterPriority, filterCategory]);

  useEffect(() => { load(1); }, [load]);

  const displayTickets = search.trim() ? tickets.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.ticketNumber.toLowerCase().includes(search.toLowerCase())) : tickets;

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 relative">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex justify-between items-start md:items-end gap-4 flex-col md:flex-row">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide flex items-center gap-3">
            <TicketIcon size={32} className="text-blue-400" /> Quản Lý Hỗ Trợ
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium tracking-wide">
            {totalCount > 0 ? `${totalCount} ticket — trang ${page}/${totalPages}` : 'Theo dõi và xử lý sự cố hệ thống'}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => load(page)} className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 transition-all">
            <RefreshCw size={16} className={loading ? 'animate-spin text-blue-400' : ''} />
          </button>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-black shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all">
            <Plus size={16} /> Tạo Ticket
          </button>
        </div>
      </motion.div>

      {/* Filter bar */}
      <motion.div variants={itemVariants} className="glass-panel rounded-2xl border border-white/5 p-4 flex flex-wrap gap-3 items-center shadow-inner">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm theo mã hoặc tiêu đề..."
            className="w-full pl-11 pr-4 py-2.5 text-sm font-bold rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all" />
        </div>
        <div className="flex gap-3 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
          <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} className="px-4 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer">
            {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value} className="bg-slate-900">{s.label}</option>)}
          </select>
          <select value={filterPriority} onChange={e => { setFilterPriority(e.target.value); setPage(1); }} className="px-4 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer">
            {PRIORITY_OPTIONS.map(p => <option key={p.value} value={p.value} className="bg-slate-900">{p.label}</option>)}
          </select>
          <select value={filterCategory} onChange={e => { setFilterCategory(e.target.value); setPage(1); }} className="px-4 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer">
              <option value="" className="bg-slate-900">Tất cả danh mục</option>
              {CATEGORY_OPTIONS.filter(c => c).map(c => <option key={c} value={c} className="bg-slate-900">{c}</option>)}
          </select>
        </div>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-5 py-4 text-rose-400 text-sm font-bold flex items-center gap-2">
            <AlertTriangle size={18} /> {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <motion.div variants={itemVariants} className="glass-panel rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-white/10">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-slate-500 bg-black/40 border-b border-white/5">
                <th className="px-6 py-5 font-black">Mã & Tiêu đề</th>
                <th className="px-6 py-5 font-black hidden sm:table-cell">Trạng thái</th>
                <th className="px-6 py-5 font-black hidden md:table-cell">Mức độ</th>
                <th className="px-6 py-5 font-black hidden lg:table-cell">Danh mục</th>
                <th className="px-6 py-5 font-black">Người xử lý</th>
                <th className="px-6 py-5 font-black hidden xl:table-cell">Thời gian</th>
                <th className="px-6 py-5 font-black text-right">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={7} className="px-6 py-20 text-center"><RefreshCw size={24} className="animate-spin text-blue-500 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Đang đồng bộ...</p></td></tr>
              ) : displayTickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center opacity-50">
                    <div className="w-16 h-16 rounded-full border border-dashed border-slate-500 flex items-center justify-center mx-auto mb-4"><TicketIcon size={24} className="text-slate-400" /></div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{search || filterStatus || filterPriority || filterCategory ? 'Không có kết quả phù hợp' : 'Chưa có ticket nào'}</p>
                  </td>
                </tr>
              ) : (
                displayTickets.map(t => (
                  <tr key={t.id} className="transition-colors hover:bg-white/[0.02] cursor-pointer group" onClick={() => setDetailTicket(t)}>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-white mb-1 truncate max-w-[250px] group-hover:text-blue-400 transition-colors">{t.title}</p>
                      <p className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/5 inline-block text-slate-400">{t.ticketNumber}</p>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <span className={cn('inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-lg border', STATUS_COLORS[t.status])}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', STATUS_DOT[t.status])} /> {t.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className={cn('text-[10px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-lg border', PRIORITY_COLORS[t.priority])}>{t.priority}</span>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell text-xs font-bold text-slate-400">{t.category ?? '—'}</td>
                    <td className="px-6 py-4">
                      {t.assignedToName ? <span className="text-xs font-black uppercase tracking-widest text-blue-400">{t.assignedToName}</span> : <span className="text-xs font-bold text-slate-600 italic">Chưa phân công</span>}
                    </td>
                    <td className="px-6 py-4 hidden xl:table-cell text-[10px] font-mono text-slate-500 whitespace-nowrap">{formatRelativeLongTruoc(t.createdAt)}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={e => { e.stopPropagation(); setDetailTicket(t); }} className="p-2 rounded-xl bg-black/40 border border-white/5 hover:bg-blue-500/20 text-slate-400 hover:text-blue-400 transition-all opacity-0 group-hover:opacity-100">
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between p-5 border-t border-white/5 bg-black/20">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Hiển thị {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, totalCount)} / {totalCount.toLocaleString('vi-VN')}</p>
            <div className="flex gap-2">
              <button onClick={() => { setPage(p => Math.max(1, p - 1)); load(page - 1); }} disabled={page <= 1} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-400 disabled:opacity-30 transition-all"><ChevronLeft size={16} /></button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                let p: number;
                if (totalPages <= 7) p = i + 1;
                else if (page <= 4) p = i === 6 ? totalPages : i + 1;
                else if (page >= totalPages - 3) p = i === 0 ? 1 : totalPages - 6 + i;
                else p = i === 0 ? 1 : i === 6 ? totalPages : page - 3 + i;
                return (
                  <button key={p} onClick={() => { setPage(p); load(p); }} className={cn('w-9 h-9 text-xs font-black rounded-xl border transition-all', page === p ? 'bg-blue-600 border-blue-500 text-white shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-400')}>{p}</button>
                );
              })}
              <button onClick={() => { setPage(p => Math.min(totalPages, p + 1)); load(page + 1); }} disabled={page >= totalPages} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-400 disabled:opacity-30 transition-all"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {showCreate && currentUser && <CreateTicketModal currentUser={currentUser} tenantId={currentUser.tenantId || ''} onClose={() => setShowCreate(false)} onSuccess={() => load(1)} />}
        {detailTicket && <TicketDetailModal ticket={detailTicket} onClose={() => setDetailTicket(null)} onRefresh={() => load(page)} />}
      </AnimatePresence>
    </motion.div>
  );
};

export default TicketManagement;
