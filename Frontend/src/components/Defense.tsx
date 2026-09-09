import React, { useState } from 'react';
import {
  Shield, Ban, Unlock, Globe, Clock, AlertTriangle,
  Search, RefreshCw, Plus, X, Server, CheckCircle,
  XCircle, ShieldAlert, Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import type { BlockedIP } from '../services/api';
import { formatDateTime, formatRelativeCompactTruoc, formatTimeUntilVi } from '../utils/dateUtils';

interface DefenseProps {
  theme: Theme;
  t: any;
  blockedIPs: BlockedIP[];
  onRefresh: () => void;
  onUnblock: (ip: string) => Promise<boolean>;
  onManualBlock: (ip: string, reason?: string, severity?: string, durationMinutes?: number, serverId?: string | null) => Promise<boolean>;
  onCheckIP: (ip: string) => Promise<any>;
  userRole?: string;
  selectedServerId?: string | null;
  servers?: Array<{ id: string; name: string }>;
}

const severityColors: Record<string, string> = {
  Critical: 'bg-rose-500/20 text-rose-400 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.3)]',
  High: 'bg-orange-500/20 text-orange-400 border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.3)]',
  Medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(251,191,36,0.3)]',
  Low: 'bg-blue-500/20 text-blue-400 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.3)]',
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export const Defense = ({
  theme, t, blockedIPs, onRefresh, onUnblock, onManualBlock,
  onCheckIP, userRole, selectedServerId, servers = [],
}: DefenseProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockIP, setBlockIP] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [blockSeverity, setBlockSeverity] = useState('High');
  const [blockDuration, setBlockDuration] = useState('');
  const [blockServerId, setBlockServerId] = useState<string | null>(null);
  const [blockLoading, setBlockLoading] = useState(false);
  const [checkIPInput, setCheckIPInput] = useState('');
  const [checkResult, setCheckResult] = useState<any>(null);
  const [checkLoading, setCheckLoading] = useState(false);
  const [unblocking, setUnblocking] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const filteredIPs = blockedIPs.filter(
    (ip) =>
      !searchQuery ||
      ip.ipAddress.includes(searchQuery) ||
      ip.attackType?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: blockedIPs.length,
    critical: blockedIPs.filter((i) => i.severity === 'Critical').length,
    active: blockedIPs.filter((i) => i.isActive).length,
  };

  const handleBlock = async () => {
    if (!blockIP.trim()) return showNotification('error', 'Vui lòng nhập địa chỉ IP!');
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(blockIP.trim())) return showNotification('error', 'Địa chỉ IP không hợp lệ!');

    setBlockLoading(true);
    try {
      const duration = blockDuration ? parseInt(blockDuration) : undefined;
      const success = await onManualBlock(blockIP.trim(), blockReason || undefined, blockSeverity, duration, blockServerId);
      if (success) {
        showNotification('success', `✅ Đã chặn IP ${blockIP}!`);
        setShowBlockModal(false);
        setBlockIP(''); setBlockReason(''); setBlockDuration(''); setBlockSeverity('High'); setBlockServerId(null);
      } else {
        showNotification('error', 'Không thể chặn IP. Vui lòng thử lại!');
      }
    } catch (error) {
      showNotification('error', 'Lỗi khi chặn IP!');
    } finally {
      setBlockLoading(false);
    }
  };

  const handleCheckIP = async () => {
    if (!checkIPInput.trim()) return;
    setCheckLoading(true);
    const result = await onCheckIP(checkIPInput);
    setCheckResult(result);
    setCheckLoading(false);
  };

  const handleUnblock = async (ip: string) => {
    if (!confirm(`Bạn có chắc muốn bỏ chặn IP ${ip}?`)) return;
    setUnblocking(ip);
    try {
      const success = await onUnblock(ip);
      if (success) showNotification('success', `✅ Đã bỏ chặn IP ${ip}!`);
      else showNotification('error', 'Không thể bỏ chặn IP!');
    } catch (error) {
      showNotification('error', 'Lỗi khi bỏ chặn IP!');
    } finally {
      setUnblocking(null);
    }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }}
            className={cn(
              "fixed top-6 right-6 z-[200] px-6 py-4 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] border flex items-center gap-4 backdrop-blur-md",
              notification.type === 'success' ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-rose-500/10 border-rose-500/30 text-rose-400"
            )}
          >
            {notification.type === 'success' ? <CheckCircle size={24} /> : <XCircle size={24} />}
            <span className="font-bold tracking-wide">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-orange-400 drop-shadow-[0_0_15px_rgba(244,63,94,0.3)] tracking-wide">
            Hệ Thống Phòng Thủ (SOAR)
          </h1>
          <p className="text-rose-300/80 font-mono text-sm mt-1 flex items-center gap-2">
            <ShieldAlert size={14} /> Real-time IP blocking & Active Defense
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={onRefresh} className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            onClick={() => { setShowBlockModal(true); setBlockServerId(selectedServerId || null); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/40 transition-all shadow-[0_0_15px_rgba(244,63,94,0.2)] hover:shadow-[0_0_25px_rgba(244,63,94,0.4)]"
          >
            <Plus size={16} strokeWidth={3} /> Chặn Thủ Công
          </button>
        </div>
      </motion.div>

      {/* Bento Grid Stats & Check */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Stats Column */}
        <div className="col-span-1 lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <motion.div variants={itemVariants} className="glass-panel p-5 rounded-3xl relative overflow-hidden group border border-white/5 hover:border-rose-500/30 transition-all duration-500 flex flex-col justify-center">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-rose-500/10 rounded-full blur-[40px] group-hover:bg-rose-500/20 transition-all"></div>
            <div className="flex items-center gap-4 relative z-10">
              <div className="p-4 rounded-2xl bg-rose-500/20 border border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.3)]">
                <Ban className="text-rose-400" size={28} />
              </div>
              <div>
                <p className="text-4xl font-black text-white">{stats.total}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Tổng Blocked</p>
              </div>
            </div>
          </motion.div>
          
          <motion.div variants={itemVariants} className="glass-panel p-5 rounded-3xl relative overflow-hidden group border border-white/5 hover:border-amber-500/30 transition-all duration-500 flex flex-col justify-center">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/10 rounded-full blur-[40px] group-hover:bg-amber-500/20 transition-all"></div>
            <div className="flex items-center gap-4 relative z-10">
              <div className="p-4 rounded-2xl bg-amber-500/20 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                <AlertTriangle className="text-amber-400" size={28} />
              </div>
              <div>
                <p className="text-4xl font-black text-white">{stats.critical}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Critical Threats</p>
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="glass-panel p-5 rounded-3xl relative overflow-hidden group border border-white/5 hover:border-emerald-500/30 transition-all duration-500 flex flex-col justify-center">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-[40px] group-hover:bg-emerald-500/20 transition-all"></div>
            <div className="flex items-center gap-4 relative z-10">
              <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                <Shield className="text-emerald-400" size={28} />
              </div>
              <div>
                <p className="text-4xl font-black text-white">{stats.active}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Đang Active</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* IP Checker */}
        <motion.div variants={itemVariants} className="col-span-1 glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-purple-500/20 transition-all">
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-[50px] pointer-events-none"></div>
          <h3 className="text-lg font-black mb-4 flex items-center gap-3 text-white tracking-wide">
            <div className="p-2 bg-purple-500/20 rounded-xl border border-purple-500/30">
              <Target size={18} className="text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]" /> 
            </div>
            Tra cứu IP
          </h3>
          <div className="flex gap-2 relative z-10">
            <input
              type="text"
              placeholder="Nhập IP..."
              value={checkIPInput}
              onChange={(e) => setCheckIPInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCheckIP()}
              className="flex-1 px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all shadow-inner"
            />
            <button
              onClick={handleCheckIP}
              disabled={checkLoading}
              className="px-5 py-3 rounded-xl bg-purple-500/20 hover:bg-purple-500/40 text-purple-400 border border-purple-500/40 font-bold transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(168,85,247,0.2)]"
            >
              {checkLoading ? <RefreshCw size={18} className="animate-spin" /> : <Search size={18} />}
            </button>
          </div>
          <AnimatePresence>
            {checkResult && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden mt-4">
                <div className={cn(
                  "p-4 rounded-xl border backdrop-blur-sm flex items-start gap-4",
                  checkResult.isBlocked ? "bg-rose-500/10 border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.1)]" : "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                )}>
                  {checkResult.isBlocked ? <XCircle className="text-rose-400 shrink-0 mt-0.5" size={24} /> : <CheckCircle className="text-emerald-400 shrink-0 mt-0.5" size={24} />}
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-sm font-black tracking-wide", checkResult.isBlocked ? "text-rose-400" : "text-emerald-400")}>
                      {checkResult.isBlocked ? 'BỊ CHẶN' : 'AN TOÀN'}
                    </p>
                    {checkResult.isBlocked && (
                      <div className="mt-2 space-y-1.5 text-xs font-medium text-slate-300">
                        {checkResult.attackType && <p><span className="text-slate-500 w-16 inline-block">Type:</span> {checkResult.attackType}</p>}
                        {checkResult.reason && <p><span className="text-slate-500 w-16 inline-block">Reason:</span> {checkResult.reason}</p>}
                        {checkResult.blockedAt && <p><span className="text-slate-500 w-16 inline-block">Blocked:</span> {formatDateTime(checkResult.blockedAt)}</p>}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Blocked IPs Table */}
      <motion.div variants={itemVariants} className="glass-panel rounded-3xl border border-white/5 flex flex-col overflow-hidden relative">
        <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/[0.02]">
          <h3 className="text-lg font-black flex items-center gap-3 text-white tracking-wide">
            <div className="p-2 bg-rose-500/20 rounded-xl border border-rose-500/30">
              <Ban size={18} className="text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
            </div>
            Danh sách Block ({filteredIPs.length})
          </h3>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Lọc IP, attack type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50 transition-all font-medium text-sm"
            />
          </div>
        </div>

        {filteredIPs.length === 0 ? (
          <div className="p-20 text-center flex flex-col items-center justify-center">
            <Shield size={64} className="mb-6 text-emerald-500/30" />
            <h3 className="text-xl font-bold text-slate-400 mb-2">Chưa có IP nào bị chặn</h3>
            <p className="text-slate-500 text-sm">Hệ thống đang hoạt động an toàn hoặc không có IP khớp với bộ lọc.</p>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left table-fixed min-w-[1000px] border-collapse">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest font-black bg-[#0a0f1c]/90 text-slate-500 backdrop-blur-xl border-b border-white/10">
                  <th className="px-6 py-5 w-48">IP Address</th>
                  <th className="px-6 py-5 w-40">Server</th>
                  <th className="px-6 py-5 w-48">Attack Type</th>
                  <th className="px-6 py-5 w-32">Mức Độ</th>
                  <th className="px-6 py-5 w-32">Thời Gian</th>
                  <th className="px-6 py-5 w-32">Hết Hạn</th>
                  <th className="px-6 py-5 w-32 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredIPs.map((ip) => (
                  <tr key={ip.id} className="transition-all duration-200 hover:bg-white/[0.04] group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-black/30 border border-white/5 group-hover:border-rose-500/30 transition-colors">
                          <Globe size={14} className="text-slate-400 group-hover:text-rose-400 transition-colors" />
                        </div>
                        <span className="font-mono font-bold text-rose-400 tracking-wider">
                          {ip.ipAddress}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {ip.serverName ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          <Server size={12} /> {ip.serverName}
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-500 bg-white/5 px-3 py-1 rounded-lg">Global (Tất cả)</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-white/5 text-slate-300 border border-white/10">
                        <ShieldAlert size={12} className="text-amber-400" /> {ip.attackType || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn("inline-flex items-center gap-1 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border", severityColors[ip.severity] || severityColors.Low)}>
                        {ip.severity || 'Low'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Clock size={14} />
                        <span className="text-xs font-medium">{formatRelativeCompactTruoc(ip.blockedAt)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn("text-xs font-mono font-bold px-2 py-1 rounded bg-black/30", ip.expiresAt ? 'text-yellow-400 border border-yellow-500/20' : 'text-slate-500 border border-white/5')}>
                        {formatTimeUntilVi(ip.expiresAt)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleUnblock(ip.ipAddress)}
                        disabled={unblocking === ip.ipAddress}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all disabled:opacity-50"
                      >
                        {unblocking === ip.ipAddress ? <RefreshCw size={14} className="animate-spin" /> : <Unlock size={14} />}
                        Unblock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Manual Block Modal */}
      <AnimatePresence>
        {showBlockModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0a0f1c]/80 backdrop-blur-md">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0a0f1c] p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-orange-500"></div>
              
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-rose-500/20 border border-rose-500/30"><Ban size={18} className="text-rose-400" /></div>
                  Manual Block IP
                </h3>
                <button onClick={() => setShowBlockModal(false)} className="p-2 rounded-xl hover:bg-white/5 text-slate-400 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">IP Address <span className="text-rose-500">*</span></label>
                  <input type="text" placeholder="vd: 192.168.1.100" value={blockIP} onChange={(e) => setBlockIP(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white font-mono text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500/50" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Phạm vi chặn <span className="text-rose-500">*</span></label>
                  <select value={blockServerId || ''} onChange={(e) => setBlockServerId(e.target.value || null)}
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/50">
                    <option value="">Tất cả servers (Global)</option>
                    {servers.map((server) => <option key={server.id} value={server.id}>{server.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mức độ nguy hiểm <span className="text-rose-500">*</span></label>
                  <div className="grid grid-cols-4 gap-2">
                    {['Low', 'Medium', 'High', 'Critical'].map((s) => (
                      <button key={s} onClick={() => setBlockSeverity(s)}
                        className={cn("px-2 py-2 rounded-xl text-xs font-bold border transition-all", blockSeverity === s ? severityColors[s] : 'bg-black/30 border-white/5 text-slate-500 hover:bg-white/5')}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Thời gian (Phút)</label>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Để trống = Vĩnh viễn" value={blockDuration} onChange={(e) => setBlockDuration(e.target.value)} min="1"
                      className="flex-1 px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white font-mono text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500/50" />
                    <button onClick={() => setBlockDuration('60')} className="px-4 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300">1h</button>
                    <button onClick={() => setBlockDuration('1440')} className="px-4 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300">1d</button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Lý do</label>
                  <textarea placeholder="vd: Brute force attack..." value={blockReason} onChange={(e) => setBlockReason(e.target.value)} rows={2}
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-slate-300 text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500/50 resize-none" />
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button onClick={() => setShowBlockModal(false)} className="flex-1 py-3 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 font-bold text-sm transition-all">
                  Hủy
                </button>
                <button onClick={handleBlock} disabled={blockLoading || !blockIP.trim()} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(244,63,94,0.4)]">
                  {blockLoading ? <RefreshCw size={18} className="animate-spin" /> : <Ban size={18} />} Thực Thi Block
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
