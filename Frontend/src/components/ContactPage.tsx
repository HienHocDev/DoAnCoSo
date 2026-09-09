import React, { useState, useEffect, useCallback } from 'react';
import {
  Mail, Phone, MapPin, Send, MessageSquare, Clock,
  CheckCircle2, RefreshCw, User, Reply, Trash2,
  Inbox, MessageCircle, BarChart3, Eye, ShieldAlert,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { getToken } from '../services/api';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ── API helpers ───────────────────────────────────────────────────────────────
async function apiGet(path: string) {
  try {
    const r = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${getToken()}` } });
    return r.json();
  } catch {
    return { success: false, data: null };
  }
}
async function apiPut(path: string) {
  try {
    const r = await fetch(`${API}${path}`, { method: 'PUT', headers: { Authorization: `Bearer ${getToken()}` } });
    return r.json();
  } catch {
    return { success: false };
  }
}
async function apiDelete(path: string) {
  try {
    const r = await fetch(`${API}${path}`, { method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` } });
    return r.json();
  } catch {
    return { success: false };
  }
}
async function apiPost(path: string, body: any, auth = false) {
  const headers: any = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = `Bearer ${getToken()}`;
  try {
    const r = await fetch(`${API}${path}`, { method: 'POST', headers, body: JSON.stringify(body) });
    return r.json();
  } catch {
    return { success: false, message: 'Không kết nối được server.' };
  }
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface ContactMsg {
  id: string; name: string; email: string; subject?: string;
  message: string; status: 'unread' | 'read' | 'replied';
  reply?: string; repliedByName?: string; repliedAt?: string;
  ipAddress?: string; createdAt: string;
}
interface Stats { total: number; unread: number; read: number; replied: number; }

// ── Contact info ──────────────────────────────────────────────────────────────
const CONTACT_INFO = [
  { icon: Mail,   label: 'Email hỗ trợ',  value: 'support@TrustIDS.vn',       href: 'mailto:support@TrustIDS.vn', color: 'text-blue-400', bg: 'bg-blue-500/20' },
  { icon: Phone,  label: 'Hotline 24/7',  value: '1800 6868',                   href: 'tel:18006868', color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
  { icon: MapPin, label: 'Trụ sở chính',  value: '123 Nguyễn Huệ, Q.1, TP.HCM', href: null, color: 'text-purple-400', bg: 'bg-purple-500/20' },
  { icon: Clock,  label: 'Giờ hoạt động SOC',  value: '24/7/365',           href: null, color: 'text-amber-400', bg: 'bg-amber-500/20' },
];

const STATUS_MAP = {
  unread:  { label: 'Chưa đọc',    cls: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
  read:    { label: 'Đã đọc',      cls: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  replied: { label: 'Đã phản hồi', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
};

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

// ── Main ──────────────────────────────────────────────────────────────────────
export const ContactPage = ({ theme, userRole }: { theme: Theme; userRole?: string }) => {
  const isSuperAdmin = userRole?.toLowerCase() === 'superadmin';
  const [adminTab, setAdminTab] = useState<'inbox' | 'reply' | 'stats'>('inbox');

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');

  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, unread: 0, read: 0, replied: 0 });
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'unread' | 'read' | 'replied'>('all');
  const [selected, setSelected] = useState<ContactMsg | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);

  const card = 'glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden';

  const fetchMessages = useCallback(async () => {
    if (!isSuperAdmin) return;
    setLoading(true);
    try {
      const [msgRes, statRes] = await Promise.all([
        apiGet(`/api/contact?page=1&pageSize=50${filterStatus !== 'all' ? `&status=${filterStatus}` : ''}`),
        apiGet('/api/contact/stats'),
      ]);
      if (msgRes.success) setMessages(msgRes.data?.items ?? []);
      if (statRes.success) setStats(statRes.data);
    } finally { setLoading(false); }
  }, [isSuperAdmin, filterStatus]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { setFormError('Vui lòng điền đầy đủ thông tin.'); return; }
    setSending(true); setFormError('');
    try {
      const res = await apiPost('/api/contact', form);
      if (res.success) {
        setSent(true);
        setForm({ name: '', email: '', subject: '', message: '' });
      } else {
        setFormError(res.message || 'Gửi thất bại. Vui lòng thử lại.');
      }
    } catch {
      setFormError('Không kết nối được server. Vui lòng thử lại.');
    } finally {
      setSending(false);
    }
  };

  const openMsg = async (msg: ContactMsg) => {
    setSelected(msg); setReplyText('');
    if (msg.status === 'unread') {
      await apiPut(`/api/contact/${msg.id}/read`);
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, status: 'read' } : m));
      setStats(prev => ({ ...prev, unread: Math.max(0, prev.unread - 1), read: prev.read + 1 }));
    }
  };

  const sendReply = async () => {
    if (!replyText.trim() || !selected) return;
    setReplying(true);
    const res = await apiPost(`/api/contact/${selected.id}/reply`, { reply: replyText }, true);
    if (res.success) {
      const updated = { ...selected, status: 'replied' as const, reply: replyText, repliedAt: new Date().toISOString() };
      setMessages(prev => prev.map(m => m.id === selected.id ? updated : m));
      setSelected(updated);
      setStats(prev => ({ ...prev, replied: prev.replied + 1, read: Math.max(0, prev.read - 1) }));
      setReplyText('');
    }
    setReplying(false);
  };

  const deleteMsg = async (id: string) => {
    await apiDelete(`/api/contact/${id}`);
    setMessages(prev => prev.filter(m => m.id !== id));
    if (selected?.id === id) setSelected(null);
    setStats(prev => ({ ...prev, total: Math.max(0, prev.total - 1) }));
  };

  const filtered = filterStatus === 'all' ? messages : messages.filter(m => m.status === filterStatus);
  const inputCls = 'w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-medium';

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-7xl mx-auto space-y-8 relative">
      
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative z-10">
        <div>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide">Trung Tâm Hỗ Trợ</h1>
          <p className="text-slate-400 text-sm mt-2 font-medium tracking-wide">
            {isSuperAdmin ? 'Quản lý yêu cầu hỗ trợ và phản hồi khách hàng' : 'Gửi yêu cầu hỗ trợ hoặc báo cáo sự cố 24/7'}
          </p>
        </div>
      </motion.div>

      {/* ── Contact info + Form ── */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
        {/* Info */}
        <div className="space-y-6">
          <div className={card}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[50px] -z-10" />
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
              <ShieldAlert size={14} className="text-blue-400" /> Liên Hệ Khẩn Cấp
            </h2>
            <div className="space-y-5">
              {CONTACT_INFO.map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-white/5 shadow-inner', item.bg)}>
                    <item.icon size={20} className={cn(item.color, "drop-shadow-[0_0_8px_currentColor] group-hover:scale-110 transition-transform")} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">{item.label}</p>
                    {item.href ? (
                      <a href={item.href} className="text-base font-bold text-white hover:text-blue-400 transition-colors drop-shadow-sm">{item.value}</a>
                    ) : (
                      <p className="text-base font-bold text-white drop-shadow-sm">{item.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-2">
          <div className={card}>
            <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px] -z-10" />
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
              <MessageSquare size={14} className="text-emerald-400" /> Gửi Yêu Cầu Hỗ Trợ
            </h2>
            
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center gap-6 py-16">
                  <div className="w-24 h-24 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)] relative">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping opacity-20"></div>
                    <CheckCircle2 size={48} className="text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-black text-white tracking-wide">Đã Gửi Yêu Cầu Thành Công!</p>
                    <p className="text-sm font-medium text-slate-400 mt-2">Đội ngũ SOC sẽ phân tích và phản hồi bạn qua email trong thời gian sớm nhất.</p>
                  </div>
                  <button onClick={() => setSent(false)} className="px-8 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold transition-all mt-4">
                    Gửi yêu cầu khác
                  </button>
                </motion.div>
              ) : (
                <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-1">Họ tên *</label>
                      <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="John Doe" className={inputCls} />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-1">Email liên hệ *</label>
                      <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="john@example.com" className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-1">Chủ đề sự cố / yêu cầu</label>
                    <input value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} placeholder="Báo cáo mã độc, Yêu cầu điều tra..." className={inputCls} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-1">Mô tả chi tiết *</label>
                    <textarea rows={6} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Mô tả chi tiết về sự cố bạn đang gặp phải..." className={cn(inputCls, 'resize-none')} />
                  </div>
                  {formError && <p className="text-sm font-bold text-rose-400 bg-rose-500/10 p-3 rounded-xl border border-rose-500/20 text-center">{formError}</p>}
                  
                  <button type="submit" disabled={sending} className={cn('w-full py-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg',
                    sending ? 'bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/20 hover:shadow-blue-500/40')}>
                    {sending ? <><RefreshCw size={18} className="animate-spin" /> Đang truyền dữ liệu...</> : <><Send size={18} /> Gửi Báo Cáo Tới SOC</>}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* ── Kiểm tra phản hồi (dành cho khách) ── */}
      {!isSuperAdmin && (
        <motion.div variants={itemVariants}>
          <CheckReplySection />
        </motion.div>
      )}

      {/* ── SuperAdmin section ── */}
      {isSuperAdmin && (
        <motion.div variants={itemVariants} className="space-y-6 relative z-10">
          {/* Tab bar */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-black/40 border border-white/5 w-fit backdrop-blur-md">
            {([
              { key: 'inbox', icon: Inbox,         label: 'Hộp thư đến', badge: stats.unread },
              { key: 'reply', icon: MessageCircle,  label: 'Phản hồi' },
              { key: 'stats', icon: BarChart3,       label: 'Thống kê' },
            ] as const).map(tab => (
              <button key={tab.key} onClick={() => setAdminTab(tab.key)}
                className={cn('flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all relative',
                  adminTab === tab.key ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                )}>
                <tab.icon size={16} />
                {tab.label}
                {'badge' in tab && tab.badge > 0 && <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow-[0_0_10px_rgba(244,63,94,0.5)] border border-rose-400">{tab.badge}</span>}
              </button>
            ))}
            <div className="w-px h-8 bg-white/10 mx-2" />
            <button onClick={fetchMessages} className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all">
              <RefreshCw size={16} className={loading ? 'animate-spin text-blue-400' : ''} />
            </button>
          </div>

          {/* ── Tab: Inbox ── */}
          {adminTab === 'inbox' && (
            <div className={card}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4 border-b border-white/5 pb-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Inbox size={14} className="text-blue-400" /> Tất Cả Yêu Cầu ({filtered.length})
                </h3>
                <div className="flex gap-2 flex-wrap">
                  {(['all','unread','read','replied'] as const).map(f => (
                    <button key={f} onClick={() => setFilterStatus(f)}
                      className={cn('px-4 py-1.5 rounded-xl text-xs font-bold transition-all border',
                        filterStatus === f ? 'bg-white/10 text-white border-white/20' : 'bg-transparent border-white/5 text-slate-500 hover:text-slate-300'
                      )}>
                      {f === 'all' ? 'Tất cả' : STATUS_MAP[f].label}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse" />)}</div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <Inbox size={48} className="mx-auto mb-4 text-slate-600 opacity-50" />
                  <p className="text-sm font-bold text-slate-400 tracking-wide uppercase">Không có dữ liệu phù hợp</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map(msg => (
                    <div key={msg.id} onClick={() => { openMsg(msg); setAdminTab('reply'); }}
                      className={cn('p-5 rounded-2xl border cursor-pointer transition-all hover:bg-white/[0.02]',
                        msg.status === 'unread' ? 'border-rose-500/30 bg-rose-500/5' : 'border-white/5',
                      )}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <p className="text-base font-bold text-white truncate">{msg.name}</p>
                            <span className={cn('px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border', STATUS_MAP[msg.status].cls)}>{STATUS_MAP[msg.status].label}</span>
                          </div>
                          <p className="text-sm font-bold text-slate-300 truncate mb-1">{msg.subject || '(Không có chủ đề)'}</p>
                          <p className="text-xs font-mono text-slate-500 truncate">{msg.email}</p>
                        </div>
                        <div className="flex flex-col items-end gap-3 shrink-0">
                          <p className="text-[10px] font-mono text-slate-500 bg-black/40 px-2 py-1 rounded-md">{new Date(msg.createdAt).toLocaleDateString('vi-VN')}</p>
                          <button onClick={e => { e.stopPropagation(); deleteMsg(msg.id); }} className="p-2 rounded-lg bg-black/40 border border-white/5 hover:bg-rose-500/20 hover:border-rose-500/40 text-slate-500 hover:text-rose-400 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Tab: Reply ── */}
          {adminTab === 'reply' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Message list sidebar */}
              <div className="lg:col-span-4 glass-panel border border-white/5 rounded-3xl p-4 flex flex-col h-[600px]">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 px-2">Danh sách Yêu cầu</h3>
                <div className="space-y-2 overflow-y-auto pr-2 flex-1 scrollbar-thin scrollbar-thumb-white/10">
                  {messages.map(msg => (
                    <div key={msg.id} onClick={() => openMsg(msg)}
                      className={cn('p-4 rounded-2xl border cursor-pointer transition-all',
                        selected?.id === msg.id ? 'border-blue-500/50 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.1)]' : 'border-white/5 hover:bg-white/[0.02]',
                        msg.status === 'unread' && !selected && 'border-l-4 border-l-rose-500/50 bg-rose-500/5'
                      )}>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="text-sm font-bold text-white truncate">{msg.name}</p>
                        <span className={cn('w-2 h-2 rounded-full', msg.status === 'unread' ? 'bg-rose-500 shadow-[0_0_5px_#f43f5e]' : msg.status === 'replied' ? 'bg-emerald-500' : 'bg-amber-500')} />
                      </div>
                      <p className="text-xs text-slate-400 truncate">{msg.subject || msg.message.slice(0, 30)}</p>
                    </div>
                  ))}
                  {messages.length === 0 && <p className="text-sm font-bold text-slate-500 text-center py-10 uppercase tracking-widest">Trống</p>}
                </div>
              </div>

              {/* Detail + reply */}
              <div className="lg:col-span-8 glass-panel border border-white/5 rounded-3xl p-6 h-[600px] flex flex-col relative overflow-hidden">
                {selected ? (
                  <>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[80px] pointer-events-none" />
                    
                    {/* Header info */}
                    <div className="flex items-start justify-between border-b border-white/5 pb-4 mb-4 shrink-0">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h2 className="text-xl font-black text-white">{selected.name}</h2>
                          <span className={cn('px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border', STATUS_MAP[selected.status].cls)}>{STATUS_MAP[selected.status].label}</span>
                        </div>
                        <p className="text-sm font-mono text-blue-400">{selected.email}</p>
                        {selected.ipAddress && <p className="text-[10px] font-mono text-slate-500 mt-1 bg-white/5 inline-block px-2 py-0.5 rounded">IP: {selected.ipAddress}</p>}
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Ngày gửi</p>
                        <p className="text-sm font-mono text-slate-300">{new Date(selected.createdAt).toLocaleString('vi-VN')}</p>
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-thin scrollbar-thumb-white/10">
                      {selected.subject && (
                        <div className="bg-white/5 border border-white/10 px-4 py-3 rounded-xl inline-block">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Chủ đề</p>
                          <p className="text-base font-bold text-white">{selected.subject}</p>
                        </div>
                      )}

                      {/* Message bubble */}
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-400 flex items-center gap-2"><User size={14} className="text-blue-400" /> Tin nhắn của khách hàng</p>
                        <div className="bg-black/40 border border-white/10 rounded-2xl p-5 text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
                          {selected.message}
                        </div>
                      </div>

                      {/* Existing reply */}
                      {selected.reply && (
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-emerald-400 flex items-center gap-2"><Reply size={14} /> Phản hồi từ SOC {selected.repliedAt && <span className="text-[10px] text-slate-500 font-mono ml-2">({new Date(selected.repliedAt).toLocaleString('vi-VN')})</span>}</p>
                          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 text-sm leading-relaxed text-slate-200 whitespace-pre-wrap shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                            {selected.reply}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Reply box */}
                    <div className="mt-4 pt-4 border-t border-white/5 shrink-0 bg-[#030816]">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">
                        {selected.reply ? 'Cập nhật phản hồi' : 'Soạn phản hồi mới'}
                      </label>
                      <div className="flex gap-3">
                        <textarea rows={2} value={replyText} onChange={e => setReplyText(e.target.value)}
                          placeholder="Nhập nội dung phản hồi cho khách hàng..."
                          className="flex-1 px-4 py-3 rounded-2xl bg-black/60 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 resize-none transition-all text-sm scrollbar-thin" />
                        <button onClick={sendReply} disabled={replying || !replyText.trim()}
                          className={cn('px-6 rounded-2xl font-black text-sm flex flex-col items-center justify-center gap-1 transition-all shadow-lg min-w-[120px]',
                            (replying || !replyText.trim()) ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20')}>
                          {replying ? <RefreshCw size={18} className="animate-spin" /> : <Send size={18} />}
                          {replying ? 'Gửi...' : 'Gửi'}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-4 opacity-50">
                    <div className="w-20 h-20 rounded-full border border-dashed border-slate-500 flex items-center justify-center">
                      <MessageSquare size={32} className="text-slate-400" />
                    </div>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Chọn yêu cầu để xem chi tiết</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Tab: Stats ── */}
          {adminTab === 'stats' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Tổng số Yêu cầu', value: stats.total,   color: 'text-blue-400',   bg: 'bg-blue-500/10 border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]' },
                { label: 'Cần xử lý (Unread)', value: stats.unread,  color: 'text-rose-400',    bg: 'bg-rose-500/10 border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.2)]'  },
                { label: 'Đang điều tra (Read)', value: stats.read,    color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]' },
                { label: 'Đã giải quyết', value: stats.replied, color: 'text-emerald-400',  bg: 'bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]' },
              ].map((s, i) => (
                <div key={i} className="glass-panel p-6 rounded-3xl border border-white/5 flex flex-col items-center gap-4 text-center">
                  <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center border', s.bg)}>
                    <BarChart3 size={24} className={cn(s.color, "drop-shadow-[0_0_8px_currentColor]")} />
                  </div>
                  <p className={cn('text-5xl font-black font-mono', s.color, "drop-shadow-md")}>{s.value}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
};

// ── Check reply section ───────────────────────────────────────────────────────
const CheckReplySection = () => {
  const [email, setEmail] = useState('');
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState<any[] | null>(null);
  const [error, setError] = useState('');

  const check = async () => {
    if (!email.trim()) { setError('Vui lòng nhập email.'); return; }
    setChecking(true); setError(''); setResults(null);
    try {
      const r = await fetch(`${API}/api/contact/check?email=${encodeURIComponent(email.trim())}`);
      const res = await r.json();
      if (res.success) setResults(res.data ?? []);
      else setError(res.message || 'Không tìm thấy.');
    } catch {
      setError('Không kết nối được server.');
    } finally {
      setChecking(false);
    }
  };

  const card = 'glass-panel p-6 sm:p-8 rounded-3xl border border-white/5 relative overflow-hidden';

  return (
    <div className={card}>
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-[80px] -z-10" />
      <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
        <Eye size={14} className="text-amber-400" /> Tra Cứu Tình Trạng Hỗ Trợ
      </h2>
      <p className="text-sm font-medium text-slate-400 mb-6 max-w-2xl">
        Nhập email bạn đã dùng để gửi yêu cầu. Hệ thống sẽ hiển thị trạng thái xử lý và phản hồi từ SOC.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="email" value={email} onChange={e => setEmail(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && check()}
          placeholder="email@example.com"
          className="flex-1 px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all text-sm font-medium"
        />
        <button onClick={check} disabled={checking}
          className={cn('px-8 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg',
            checking ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-500 text-black shadow-amber-500/20 hover:shadow-amber-500/40')}>
          {checking ? <RefreshCw size={18} className="animate-spin" /> : <Eye size={18} />}
          Kiểm tra
        </button>
      </div>

      {error && <p className="text-sm font-bold text-rose-400 mt-4 bg-rose-500/10 p-3 rounded-xl border border-rose-500/20 inline-block">{error}</p>}

      {results !== null && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-4">
          {results.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Không tìm thấy yêu cầu nào liên kết với email này.</p>
            </div>
          ) : results.map((msg: any) => (
            <div key={msg.id} className="rounded-2xl bg-black/40 border border-white/10 p-5 space-y-4 shadow-inner">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-base font-bold text-white mb-1">
                    {msg.subject || '(Không có chủ đề)'}
                  </p>
                  <p className="text-[10px] font-mono text-slate-500 bg-white/5 px-2 py-0.5 rounded inline-block">{new Date(msg.createdAt).toLocaleString('vi-VN')}</p>
                </div>
                <span className={cn('px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border shrink-0 w-fit', STATUS_MAP[msg.status as keyof typeof STATUS_MAP].cls)}>
                  {msg.status === 'replied' ? 'Đã phản hồi' : msg.status === 'read' ? 'Đang điều tra' : 'Đã tiếp nhận'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Tin nhắn gốc */}
                <div className="rounded-xl p-4 bg-white/5 border border-white/5 text-sm">
                  <p className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Tin nhắn của bạn:</p>
                  <p className="text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">{msg.message}</p>
                </div>

                {/* Phản hồi từ admin */}
                {msg.reply ? (
                  <div className="rounded-xl p-4 bg-emerald-500/10 border border-emerald-500/20 text-sm shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                    <p className="text-[10px] font-black text-emerald-400 mb-2 flex items-center gap-1 uppercase tracking-widest">
                      <ShieldAlert size={12} /> Phản hồi từ SOC <span className="font-mono text-slate-500 ml-1 font-medium lowercase">({msg.repliedAt ? new Date(msg.repliedAt).toLocaleString('vi-VN') : ''})</span>
                    </p>
                    <p className="text-emerald-100 leading-relaxed whitespace-pre-wrap font-medium">{msg.reply}</p>
                  </div>
                ) : (
                  <div className="rounded-xl p-4 bg-amber-500/5 border border-amber-500/20 text-sm flex items-center justify-center text-center">
                    <p className="text-amber-400/70 font-bold uppercase tracking-widest text-xs">SOC đang xử lý yêu cầu của bạn</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default ContactPage;
