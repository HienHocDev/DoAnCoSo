import React, { useState } from 'react';
import {
  Shield, Plus, X, Search, RefreshCw, Globe, Clock, CheckCircle,
  XCircle, Trash2, ShieldAlert, Server, Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { formatRelativeCompactTruoc } from '../utils/dateUtils';

interface WhitelistEntry {
  id: string;
  tenantId: string | null;
  serverId: string | null;
  ipAddress: string;
  description: string | null;
  serverName: string | null;
  createdAt: string;
}

interface WhitelistProps {
  theme: Theme;
  t: any;
  whitelists: WhitelistEntry[];
  onRefresh: () => void;
  onAdd: (ipAddress: string, description?: string, serverId?: string | null) => Promise<boolean>;
  onRemove: (id: string, ip: string) => Promise<boolean>;
  servers?: Array<{ id: string; name: string }>;
  selectedServerId?: string | null;
  userRole?: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export const Whitelist = ({
  theme, t, whitelists, onRefresh, onAdd, onRemove, servers = [], selectedServerId, userRole,
}: WhitelistProps) => {
  const isStaff = userRole === 'Staff';
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addIP, setAddIP] = useState('');
  const [addDesc, setAddDesc] = useState('');
  const [addServerId, setAddServerId] = useState<string | null>(null);
  const [addLoading, setAddLoading] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const filtered = whitelists.filter((w) => !searchQuery || w.ipAddress.includes(searchQuery) || (w.description && w.description.toLowerCase().includes(searchQuery.toLowerCase())));
  const displayedWhitelists = selectedServerId ? filtered.filter((w) => w.serverId === selectedServerId || w.serverId == null) : filtered;

  const handleAdd = async () => {
    if (!addIP.trim()) return showNotification('error', 'Vui lòng nhập địa chỉ IP!');
    if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(addIP.trim())) return showNotification('error', 'Địa chỉ IP không hợp lệ!');
    
    setAddLoading(true);
    try {
      const ok = await onAdd(addIP.trim(), addDesc.trim() || undefined, addServerId);
      if (ok) {
        showNotification('success', `Đã thêm ${addIP} vào Whitelist!`);
        setShowAddModal(false); setAddIP(''); setAddDesc(''); setAddServerId(null);
      } else showNotification('error', 'Không thể thêm IP. IP có thể đã tồn tại!');
    } catch {
      showNotification('error', 'Lỗi khi thêm IP vào Whitelist!');
    } finally { setAddLoading(false); }
  };

  const handleRemove = async (id: string, ip: string) => {
    if (!confirm(`Bạn có chắc muốn xóa IP ${ip} khỏi Whitelist?`)) return;
    setRemoving(id);
    try {
      const ok = await onRemove(id, ip);
      if (ok) showNotification('success', `Đã xóa ${ip} khỏi Whitelist!`);
      else showNotification('error', 'Không thể xóa IP. Vui lòng thử lại!');
    } catch {
      showNotification('error', 'Lỗi khi xóa IP khỏi Whitelist!');
    } finally { setRemoving(null); }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      
      <AnimatePresence>
        {notification && (
          <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }}
            className={cn("fixed top-6 right-6 z-[200] px-6 py-4 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] border flex items-center gap-4 backdrop-blur-md", notification.type === 'success' ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-rose-500/10 border-rose-500/30 text-rose-400")}>
            {notification.type === 'success' ? <CheckCircle size={24} /> : <XCircle size={24} />}
            <span className="font-bold tracking-wide">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)] tracking-wide">
            IP Whitelists (Trusted IPs)
          </h1>
          <p className="text-emerald-300/80 font-mono text-sm mt-1 flex items-center gap-2">
            <Star size={14} /> Bỏ qua tất cả các cảnh báo AI cho những IP này
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={onRefresh} className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <RefreshCw size={16} /> Refresh
          </button>
          <button onClick={() => { setShowAddModal(true); setAddServerId(selectedServerId || null); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/40 transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]">
            <Plus size={16} strokeWidth={3} /> Add IP
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {[
          { icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', glow: 'group-hover:bg-emerald-500/20', shadow: 'hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]', val: displayedWhitelists.length, label: 'Tổng IP Whitelisted' },
          { icon: Globe, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', glow: 'group-hover:bg-blue-500/20', shadow: 'hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]', val: new Set(displayedWhitelists.map(w => w.ipAddress)).size, label: 'IP duy nhất' },
          { icon: ShieldAlert, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', glow: 'group-hover:bg-purple-500/20', shadow: 'hover:border-purple-500/50 hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]', val: displayedWhitelists.filter(w => w.description).length, label: 'Có mô tả' },
          { icon: Server, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', glow: 'group-hover:bg-amber-500/20', shadow: 'hover:border-amber-500/50 hover:shadow-[0_0_20px_rgba(245,158,11,0.15)]', val: displayedWhitelists.filter(w => w.serverId == null).length, label: 'Tenant-wide (Global)' },
        ].map((stat, i) => (
          <motion.div variants={itemVariants} key={i} className={cn("glass-panel p-5 rounded-3xl relative overflow-hidden group border border-white/5 transition-all duration-500", stat.shadow)}>
            <div className={cn("absolute -top-10 -right-10 w-24 h-24 rounded-full blur-[30px] transition-all", stat.glow)}></div>
            <div className="flex items-center gap-4 relative z-10">
              <div className={cn("p-3 rounded-2xl border", stat.bg, stat.border)}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <div>
                <p className="text-3xl font-black text-white">{stat.val}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{stat.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div variants={itemVariants} className="glass-panel rounded-3xl border border-white/5 flex flex-col overflow-hidden relative">
        <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/[0.02]">
          <h3 className="text-lg font-black flex items-center gap-3 text-white tracking-wide">
            <div className="p-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
              <Star size={18} className="text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            </div>
            Danh sách Trusted IPs ({displayedWhitelists.length})
            {selectedServerId && <span className="ml-2 text-xs text-blue-400/80 font-medium">— Lọc theo: {servers.find(s => s.id === selectedServerId)?.name}</span>}
          </h3>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Lọc IP, mô tả..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-medium text-sm" />
          </div>
        </div>

        {displayedWhitelists.length === 0 ? (
          <div className="p-20 text-center flex flex-col items-center justify-center">
            <Shield size={64} className="mb-6 text-emerald-500/20" />
            <h3 className="text-xl font-bold text-slate-400 mb-2">Chưa có IP nào được thêm vào Whitelist</h3>
            <p className="text-slate-500 text-sm">Nhấn "Add IP" để thiết lập danh sách tin cậy.</p>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left table-fixed min-w-[1000px] border-collapse">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest font-black bg-[#0a0f1c]/90 text-slate-500 backdrop-blur-xl border-b border-white/10">
                  <th className="px-6 py-5 w-48">IP Address</th>
                  <th className="px-6 py-5 w-48">Server</th>
                  <th className="px-6 py-5 w-64">Mô Tả</th>
                  <th className="px-6 py-5 w-40">Ngày Thêm</th>
                  <th className="px-6 py-5 w-32 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {displayedWhitelists.map((w) => (
                  <tr key={w.id} className="transition-all duration-200 hover:bg-white/[0.04] group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-black/30 border border-white/5 group-hover:border-emerald-500/30 transition-colors">
                          <Globe size={14} className="text-slate-400 group-hover:text-emerald-400 transition-colors" />
                        </div>
                        <span className="font-mono font-bold text-emerald-400 tracking-wider">{w.ipAddress}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {w.serverId && w.serverName ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          <Server size={12} /> {w.serverName}
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-500 bg-white/5 px-3 py-1 rounded-lg border border-white/5">Global (Tất cả)</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn("text-sm", w.description ? "text-slate-300" : "italic text-slate-500")}>
                        {w.description || "Không có mô tả"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Clock size={14} />
                        <span className="text-xs font-medium">{formatRelativeCompactTruoc(w.createdAt)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleRemove(w.id, w.ipAddress)} disabled={removing === w.id}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 hover:shadow-[0_0_15px_rgba(244,63,94,0.3)] transition-all disabled:opacity-50">
                        {removing === w.id ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />} Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {showAddModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0a0f1c]/80 backdrop-blur-md">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0a0f1c] p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-cyan-500"></div>
              
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30"><Star size={18} className="text-emerald-400" /></div>
                  Thêm Whitelist IP
                </h3>
                <button onClick={() => setShowAddModal(false)} className="p-2 rounded-xl hover:bg-white/5 text-slate-400 transition-colors"><X size={20} /></button>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">IP Address <span className="text-emerald-500">*</span></label>
                  <input type="text" placeholder="vd: 192.168.1.100" value={addIP} onChange={(e) => setAddIP(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white font-mono text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Phạm vi áp dụng <span className="text-emerald-500">*</span></label>
                  <select value={addServerId || ''} onChange={(e) => setAddServerId(e.target.value || null)}
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50">
                    <option value="">Tất cả servers (Global)</option>
                    {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mô tả lý do (Tùy chọn)</label>
                  <textarea placeholder="vd: IP văn phòng công ty..." value={addDesc} onChange={(e) => setAddDesc(e.target.value)} rows={2}
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-slate-300 text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none" />
                </div>
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-medium leading-relaxed">
                  💡 Các IP trong danh sách Whitelist sẽ được AI Engine tự động bỏ qua khi phân tích, giúp giảm cảnh báo giả.
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button onClick={() => setShowAddModal(false)} className="flex-1 py-3 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 font-bold text-sm transition-all">Hủy</button>
                <button onClick={handleAdd} disabled={addLoading || !addIP.trim()} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                  {addLoading ? <RefreshCw size={18} className="animate-spin" /> : <Plus size={18} />} Thêm IP
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
