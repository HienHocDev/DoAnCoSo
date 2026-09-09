import React, { useState, useEffect, useCallback } from 'react';
import { Server as ServerIcon, Mail, MessageSquare, Plus, Trash2, ToggleLeft, ToggleRight, Search, RefreshCw, X, ShieldAlert, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { ServersApi, type Server, type ServerAlertEmail, type ServerTelegramRecipient } from '../services/api';
import { formatDateShortVi } from '../utils/dateUtils';

interface AddEmailModalProps { theme: Theme; serverId: string; onClose: () => void; onAdded: () => void; }
function AddEmailModal({ theme, serverId, onClose, onAdded }: AddEmailModalProps) {
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  
  const handle = async () => {
    if (!email.trim()) return setErr('Vui lòng nhập email');
    setSaving(true); setErr('');
    try {
      const res = await ServersApi.addAlertEmail(serverId, email.trim());
      if (res.success) { onAdded(); onClose(); } else setErr(res.message || 'Thêm thất bại');
    } catch { setErr('Lỗi kết nối'); } finally { setSaving(false); }
  };
  
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-sm relative z-10 glass-panel rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2"><Mail size={16} className="text-blue-400" /> Thêm Email Cảnh Báo</h3>
          <button onClick={onClose} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><X size={14} /></button>
        </div>
        <div className="p-6">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@company.com" onKeyDown={e => { if (e.key === 'Enter') handle(); }}
            className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-bold mb-3" />
          {err && <p className="text-xs font-bold text-rose-400 mb-3 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">{err}</p>}
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6">Tối đa 5 email mỗi server.</p>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-3 rounded-xl font-black text-sm bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-white/5">Hủy</button>
            <button onClick={handle} disabled={saving} className="flex-1 py-3 rounded-xl font-black text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all disabled:opacity-50">
              {saving ? 'Đang thêm...' : 'Thêm'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

interface AddTelegramModalProps { theme: Theme; serverId: string; onClose: () => void; onAdded: () => void; }
function AddTelegramModal({ theme, serverId, onClose, onAdded }: AddTelegramModalProps) {
  const [chatId, setChatId] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  
  const handle = async () => {
    if (!chatId.trim()) return setErr('Vui lòng nhập Chat ID');
    setSaving(true); setErr('');
    try {
      const res = await ServersApi.addTelegramRecipient(serverId, chatId.trim(), displayName.trim() || undefined);
      if (res.success) { onAdded(); onClose(); } else setErr(res.message || 'Thêm thất bại');
    } catch { setErr('Lỗi kết nối'); } finally { setSaving(false); }
  };
  
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-sm relative z-10 glass-panel rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2"><MessageSquare size={16} className="text-blue-400" /> Thêm Telegram Cảnh Báo</h3>
          <button onClick={onClose} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><X size={14} /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Chat ID *</label>
            <input value={chatId} onChange={e => setChatId(e.target.value)} placeholder="123456789"
              className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tên hiển thị (Tùy chọn)</label>
            <input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Nhóm DevOps"
              className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-bold" />
          </div>
          {err && <p className="text-xs font-bold text-rose-400 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">{err}</p>}
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">Tối đa 5 Telegram mỗi server.</p>
          <div className="flex gap-3 pt-4">
            <button onClick={onClose} className="flex-1 py-3 rounded-xl font-black text-sm bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-white/5">Hủy</button>
            <button onClick={handle} disabled={saving} className="flex-1 py-3 rounded-xl font-black text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all disabled:opacity-50">
              {saving ? 'Đang thêm...' : 'Thêm'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

interface ServerSettingsProps { theme: Theme; }

export const ServerSettings = ({ theme }: ServerSettingsProps) => {
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedServer, setSelectedServer] = useState<Server | null>(null);
  const [alertEmails, setAlertEmails] = useState<ServerAlertEmail[]>([]);
  const [telegramRecipients, setTelegramRecipients] = useState<ServerTelegramRecipient[]>([]);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showAddEmail, setShowAddEmail] = useState(false);
  const [showAddTelegram, setShowAddTelegram] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadServers = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await ServersApi.getAll(1, 50);
      if (res.success && res.data) setServers(res.data.items as Server[]);
    } catch { setError('Lỗi tải danh sách server'); } finally { setLoading(false); }
  }, []);

  const loadServerSettings = useCallback(async (server: Server) => {
    setSettingsLoading(true);
    try {
      const [emailsRes, tgRes] = await Promise.all([ ServersApi.getAlertEmails(server.id), ServersApi.getTelegramRecipients(server.id) ]);
      setAlertEmails(emailsRes.success ? emailsRes.data as ServerAlertEmail[] : []);
      setTelegramRecipients(tgRes.success ? tgRes.data as ServerTelegramRecipient[] : []);
    } catch { setAlertEmails([]); setTelegramRecipients([]); } finally { setSettingsLoading(false); }
  }, []);

  useEffect(() => { loadServers(); }, [loadServers]);

  const handleSelectServer = (server: Server) => { setSelectedServer(server); loadServerSettings(server); };

  const handleToggleEmail = async (email: ServerAlertEmail) => {
    if (!selectedServer) return;
    const res = await ServersApi.toggleAlertEmail(selectedServer.id, email.id);
    if (res.success && res.data) setAlertEmails(es => es.map(e => e.id === email.id ? (res.data as ServerAlertEmail) : e));
  };

  const handleDeleteEmail = async (email: ServerAlertEmail) => {
    if (!selectedServer) return;
    if (!confirm(`Xóa email ${email.email}?`)) return;
    const res = await ServersApi.deleteAlertEmail(selectedServer.id, email.id);
    if (res.success) setAlertEmails(es => es.filter(e => e.id !== email.id));
  };

  const handleToggleTelegram = async (tg: ServerTelegramRecipient) => {
    if (!selectedServer) return;
    const res = await ServersApi.toggleTelegramRecipient(selectedServer.id, tg.id);
    if (res.success && res.data) setTelegramRecipients(ts => ts.map(t => t.id === tg.id ? (res.data as ServerTelegramRecipient) : t));
  };

  const handleDeleteTelegram = async (tg: ServerTelegramRecipient) => {
    if (!selectedServer) return;
    if (!confirm(`Xóa Telegram ${tg.displayName || tg.chatId}?`)) return;
    const res = await ServersApi.deleteTelegramRecipient(selectedServer.id, tg.id);
    if (res.success) setTelegramRecipients(ts => ts.filter(t => t.id !== tg.id));
  };

  const filteredServers = search.trim() ? servers.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.ipAddress.includes(search)) : servers;

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 relative">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex justify-between items-start md:items-center gap-4 flex-col md:flex-row">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide flex items-center gap-3">
            <ShieldAlert size={32} className="text-blue-400" /> Cấu Hình Cảnh Báo Server
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium tracking-wide">
            Cấu hình kênh nhận thông báo cảnh báo an ninh cho từng server (Email, Telegram)
          </p>
        </div>
        <button onClick={() => loadServers()} className="px-5 py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 transition-all">
          <RefreshCw size={14} className={loading ? 'animate-spin text-blue-400' : ''} /> Làm mới danh sách
        </button>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-rose-400 text-sm font-bold flex items-center gap-2">
            <X size={16} /> {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Server list sidebar */}
        <motion.div variants={itemVariants} className="lg:col-span-4 glass-panel rounded-3xl border border-white/5 flex flex-col h-[700px] overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-white/[0.02]">
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm kiếm server..."
                className="w-full pl-11 pr-4 py-3 text-sm rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
            {loading ? (
              <div className="p-10 text-center flex flex-col items-center justify-center gap-3">
                <RefreshCw size={24} className="animate-spin text-blue-500 opacity-50" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Đang đồng bộ...</p>
              </div>
            ) : filteredServers.length === 0 ? (
                <div className="p-10 text-center flex flex-col items-center justify-center gap-3 opacity-50">
                  <div className="w-16 h-16 rounded-full border border-dashed border-slate-500 flex items-center justify-center"><ServerIcon size={24} className="text-slate-400" /></div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Không tìm thấy server</p>
                </div>
            ) : (
              <div className="p-2 space-y-2">
                {filteredServers.map(server => (
                  <button key={server.id} onClick={() => handleSelectServer(server)}
                    className={cn('w-full flex items-center gap-4 p-3 rounded-2xl text-left transition-all border',
                      selectedServer?.id === server.id ? 'bg-blue-600/10 border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]' : 'bg-transparent border-transparent hover:bg-white/[0.02] hover:border-white/5'
                    )}>
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-inner',
                      server.status === 'Online' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-slate-800/50 border-white/5 text-slate-500')}>
                      <ServerIcon size={18} className={server.status === 'Online' ? "drop-shadow-[0_0_8px_currentColor]" : ""} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn('text-sm font-bold truncate transition-colors', selectedServer?.id === server.id ? 'text-blue-400' : 'text-white')}>{server.name}</p>
                      <p className="text-xs font-mono text-slate-500 truncate mt-0.5">{server.ipAddress}</p>
                    </div>
                    <span className={cn('w-2 h-2 rounded-full shrink-0', server.status === 'Online' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-500')} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Settings panel */}
        <motion.div variants={itemVariants} className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!selectedServer ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-panel rounded-3xl border border-white/5 flex flex-col items-center justify-center h-[700px] text-center p-10 opacity-60">
                <div className="w-24 h-24 rounded-full border border-dashed border-slate-500 flex items-center justify-center mb-6">
                  <Bell size={40} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-black text-white mb-2">Chưa Chọn Server</h3>
                <p className="text-sm font-medium text-slate-400 max-w-md">Vui lòng chọn một server từ danh sách bên trái để cấu hình các kênh nhận thông báo cảnh báo an ninh.</p>
              </motion.div>
            ) : settingsLoading ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-panel rounded-3xl border border-white/5 flex flex-col items-center justify-center h-[700px]">
                <RefreshCw size={32} className="animate-spin text-blue-500 opacity-50 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Đang tải cấu hình...</p>
              </motion.div>
            ) : (
              <motion.div key="content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                
                {/* Server header info */}
                <div className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-[60px] -z-10 group-hover:bg-blue-500/20 transition-colors" />
                  <div className="flex items-center gap-4">
                    <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center border shadow-inner',
                      selectedServer.status === 'Online' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-slate-800/50 border-white/5')}>
                      <ServerIcon size={28} className={selectedServer.status === 'Online' ? 'text-emerald-400 drop-shadow-[0_0_8px_currentColor]' : 'text-slate-500'} />
                    </div>
                    <div className="flex-1">
                      <p className="text-2xl font-black text-white">{selectedServer.name}</p>
                      <p className="text-sm font-mono text-slate-400 mt-1">{selectedServer.ipAddress}</p>
                    </div>
                    <span className={cn('text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border',
                      selectedServer.status === 'Online' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-800/50 text-slate-400 border-white/5'
                    )}>{selectedServer.status}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {/* Email alerts */}
                  <div className="glass-panel rounded-3xl border border-white/5 overflow-hidden flex flex-col h-[550px]">
                    <div className="flex items-center justify-between p-5 border-b border-white/5 bg-white/[0.02]">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center"><Mail size={14} className="text-blue-400" /></div>
                        <div>
                          <h3 className="text-sm font-black text-white">Email Cảnh Báo</h3>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{alertEmails.length}/5 Đã dùng</p>
                        </div>
                      </div>
                      <button onClick={() => setShowAddEmail(true)} disabled={alertEmails.length >= 5} className="w-8 h-8 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white flex items-center justify-center transition-all shadow-lg" title="Thêm Email">
                        <Plus size={16} />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-white/10">
                      {alertEmails.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-50 gap-3">
                          <Mail size={32} className="text-slate-500" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Chưa cấu hình Email</p>
                        </div>
                      ) : (
                        alertEmails.map(email => (
                          <div key={email.id} className="flex items-center gap-4 p-4 rounded-2xl bg-black/40 border border-white/5 hover:bg-white/[0.02] transition-colors shadow-inner">
                            <div className="flex-1 min-w-0">
                              <p className={cn('text-sm font-bold truncate transition-colors', email.isActive ? 'text-white' : 'text-slate-500')}>{email.email}</p>
                              <p className="text-[10px] font-mono text-slate-500 mt-1">{formatDateShortVi(email.createdAt)}</p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <button onClick={() => handleToggleEmail(email)} title={email.isActive ? 'Tắt nhận' : 'Bật nhận'} className="transition-transform hover:scale-110">
                                {email.isActive ? <ToggleRight size={28} className="text-emerald-400 drop-shadow-[0_0_5px_currentColor]" /> : <ToggleLeft size={28} className="text-slate-500" />}
                              </button>
                              <button onClick={() => handleDeleteEmail(email)} className="p-2 rounded-lg bg-black/40 border border-white/5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/40 transition-all">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Telegram alerts */}
                  <div className="glass-panel rounded-3xl border border-white/5 overflow-hidden flex flex-col h-[550px]">
                    <div className="flex items-center justify-between p-5 border-b border-white/5 bg-white/[0.02]">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center"><MessageSquare size={14} className="text-blue-400" /></div>
                        <div>
                          <h3 className="text-sm font-black text-white">Telegram Cảnh Báo</h3>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{telegramRecipients.length}/5 Đã dùng</p>
                        </div>
                      </div>
                      <button onClick={() => setShowAddTelegram(true)} disabled={telegramRecipients.length >= 5} className="w-8 h-8 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white flex items-center justify-center transition-all shadow-lg" title="Thêm Telegram">
                        <Plus size={16} />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-white/10">
                      {telegramRecipients.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-50 gap-3">
                          <MessageSquare size={32} className="text-slate-500" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Chưa cấu hình Telegram</p>
                        </div>
                      ) : (
                        telegramRecipients.map(tg => (
                          <div key={tg.id} className="flex items-center gap-4 p-4 rounded-2xl bg-black/40 border border-white/5 hover:bg-white/[0.02] transition-colors shadow-inner">
                            <div className="flex-1 min-w-0">
                              <p className={cn('text-sm font-bold truncate transition-colors', tg.isActive ? 'text-white' : 'text-slate-500')}>
                                {tg.displayName || 'Telegram User'}
                              </p>
                              <p className="text-[10px] font-mono text-blue-400/70 mt-1">{tg.chatId}</p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <button onClick={() => handleToggleTelegram(tg)} title={tg.isActive ? 'Tắt nhận' : 'Bật nhận'} className="transition-transform hover:scale-110">
                                {tg.isActive ? <ToggleRight size={28} className="text-emerald-400 drop-shadow-[0_0_5px_currentColor]" /> : <ToggleLeft size={28} className="text-slate-500" />}
                              </button>
                              <button onClick={() => handleDeleteTelegram(tg)} className="p-2 rounded-lg bg-black/40 border border-white/5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/40 transition-all">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {showAddEmail && selectedServer && <AddEmailModal theme={theme} serverId={selectedServer.id} onClose={() => setShowAddEmail(false)} onAdded={() => loadServerSettings(selectedServer)} />}
        {showAddTelegram && selectedServer && <AddTelegramModal theme={theme} serverId={selectedServer.id} onClose={() => setShowAddTelegram(false)} onAdded={() => loadServerSettings(selectedServer)} />}
      </AnimatePresence>
    </motion.div>
  );
};

export default ServerSettings;
