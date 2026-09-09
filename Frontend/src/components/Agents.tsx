import React, { useState, useEffect } from 'react';
import {
  Cpu, Plus, Server, Activity, Database, AlertTriangle,
  CheckCircle2, Trash2, KeyRound, Mail, Send, Download,
  Terminal, AlertCircle, X, ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme, Agent } from '../types';
import { DownloadApi, type AgentStatus } from '../services/api';

interface AgentsProps {
  theme: Theme;
  t: any;
  agents: Agent[];
  setShowAddServerModal: (show: boolean) => void;
  canManageServers?: boolean;
  onDeleteServer?: (id: string) => Promise<void>;
  onViewServerKey?: (id: string, name: string) => void;
  onManageEmails?: (id: string, name: string) => void;
  onManageTelegram?: (id: string, name: string) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export const Agents = ({
  theme, t, agents, setShowAddServerModal, canManageServers,
  onDeleteServer, onViewServerKey, onManageEmails, onManageTelegram,
}: AgentsProps) => {
  const [downloadStatus, setDownloadStatus] = useState<AgentStatus | null>(null);
  const [showBuildModal, setShowBuildModal] = useState(false);

  useEffect(() => {
    DownloadApi.getAgentStatus().then(setDownloadStatus).catch(() => {});
  }, []);

  const handleDownloadAgent = async () => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const zipUrl = `${baseUrl}/api/download/agent`;
    window.location.href = zipUrl;
  };

  const onlineAgents = agents.filter(a => a.status === 'online').length;

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      
      {/* Agent Download Banner */}
      {!downloadStatus && (
        <motion.div variants={itemVariants} className="glass-panel p-6 rounded-3xl relative overflow-hidden group border border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-500">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent opacity-50"></div>
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl group-hover:bg-emerald-500/30 transition-all duration-700"></div>
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between relative z-10 gap-4">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <Terminal size={28} className="text-emerald-400" />
              </div>
              <div>
                <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-white">
                  TrustIDS Agent
                </h3>
                <p className="text-sm mt-1 text-slate-400">
                  Agent giám sát server — thu thập traffic, phát hiện tấn công, auto-block IP
                </p>
              </div>
            </div>
            <button
              onClick={handleDownloadAgent}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] hover:-translate-y-0.5"
            >
              <Download size={18} />
              Tải Agent
            </button>
          </div>
        </motion.div>
      )}

      {/* Build Modal */}
      <AnimatePresence>
        {showBuildModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0a0f1c]/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#0a0f1c] p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-rose-500"></div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-500/30">
                    <AlertCircle size={24} className="text-amber-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Agent chưa được build
                  </h3>
                </div>
                <button
                  onClick={() => setShowBuildModal(false)}
                  className="p-2 rounded-xl hover:bg-white/5 text-slate-400 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <p className="text-sm mb-6 text-slate-400">
                File <code className="text-emerald-400 font-mono bg-emerald-400/10 px-2 py-0.5 rounded">TrustIDSAgent.zip</code> chưa tồn tại.
                Chạy script build để tạo file ZIP:
              </p>

              <div className="p-5 rounded-2xl font-mono text-sm space-y-2 mb-6 bg-black/50 border border-white/5 shadow-inner">
                <p className="text-slate-500 text-xs mb-3 font-sans font-bold tracking-wider"># Mở CMD hoặc PowerShell (Run as Administrator)</p>
                <p className="text-cyan-400">cd "E:\Dự Án\TrustIDS\Agent\Agent_build_exe"</p>
                <p className="text-purple-400">build.bat</p>
              </div>

              <div className="p-4 rounded-xl text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 leading-relaxed">
                <span className="font-bold mr-1">⚡ Build tạo file ZIP tại</span>
                <code className="font-mono bg-black/30 px-1 rounded">dist/TrustIDSAgent.zip</code>.<br/>
                Chứa <code className="font-mono bg-black/30 px-1 rounded mt-1 inline-block">TrustIDSAgent.exe</code> + driver WinDivert64.dll/sys.
              </div>

              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => setShowBuildModal(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 font-bold text-sm transition-all"
                >
                  Đóng
                </button>
                <button
                  onClick={async () => {
                    const status = await DownloadApi.getAgentStatus();
                    setDownloadStatus(status);
                    setShowBuildModal(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white font-bold text-sm transition-all shadow-[0_0_20px_rgba(245,158,11,0.4)]"
                >
                  Kiểm tra lại
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Servers Grid */}
      <motion.div variants={itemVariants} className="glass-panel rounded-3xl border border-white/5 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/[0.02]">
          <div>
            <h3 className="font-black text-xl flex items-center gap-3 text-white tracking-wide">
              <Cpu size={24} className="text-indigo-400 drop-shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
              {t.assetHealth || 'Tài sản & Máy chủ'}
            </h3>
            <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
              Đang giám sát <span className="text-white font-bold">{agents.length}</span> máy chủ 
              <span className="w-1.5 h-1.5 rounded-full bg-slate-600 inline-block mx-1"></span>
              <span className="text-emerald-400 font-bold">{onlineAgents} Online</span>
            </p>
          </div>
          <button
            onClick={() => setShowAddServerModal(true)}
            className="bg-[var(--color-brand-cyan)]/20 hover:bg-[var(--color-brand-cyan)]/30 border border-[var(--color-brand-cyan)]/30 text-[var(--color-brand-cyan)] text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all font-bold shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:shadow-[0_0_25px_rgba(0,240,255,0.4)]"
          >
            <Plus size={16} strokeWidth={3} /> {t.addServer || 'Thêm máy chủ mới'}
          </button>
        </div>

        {/* Grid List */}
        <div className="p-6 bg-black/20">
          {agents.length === 0 ? (
            <div className="text-center py-20">
              <ShieldCheck size={60} className="mx-auto mb-6 text-indigo-500/30" />
              <h4 className="text-lg font-bold text-slate-300 mb-2">Chưa có máy chủ nào được bảo vệ</h4>
              <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
                Hãy thêm máy chủ và cài đặt Agent để TrustIDS bắt đầu giám sát và phân tích mối đe dọa.
              </p>
              <button
                onClick={() => setShowAddServerModal(true)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-bold shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all"
              >
                + Bắt đầu thêm máy chủ
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {agents.map((agent) => (
                <div key={agent.id} className="relative group rounded-2xl bg-white/[0.03] border border-white/10 p-5 hover:bg-white/[0.05] hover:border-indigo-500/30 transition-all duration-300 overflow-hidden hover:shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
                  {/* Status Indicator Bar */}
                  <div className={cn("absolute top-0 left-0 w-1 h-full", agent.status === 'online' ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" : "bg-slate-600")} />
                  
                  <div className="flex justify-between items-start mb-4 pl-3">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border",
                        agent.status === 'online'
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          : "bg-slate-800 border-slate-700 text-slate-500"
                      )}>
                        <Server size={24} />
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-white flex items-center gap-2">
                          {agent.name}
                          {agent.status === 'online' && <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>}
                        </h4>
                        <span className="text-xs font-mono text-[var(--color-brand-cyan)] bg-[var(--color-brand-cyan)]/10 px-2 py-0.5 rounded border border-[var(--color-brand-cyan)]/20 mt-1 inline-block">
                          {agent.ip}
                        </span>
                      </div>
                    </div>
                    
                    {/* Actions Menu */}
                    <div className="flex items-center gap-2">
                      {onManageEmails && canManageServers && (
                        <button type="button" title="Email Alerts" onClick={() => onManageEmails(agent.id, agent.name)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 text-slate-400 hover:bg-purple-500/20 hover:border-purple-500/30 hover:text-purple-400 transition-all">
                          <Mail size={14} />
                        </button>
                      )}
                      {onManageTelegram && canManageServers && (
                        <button type="button" title="Telegram Alerts" onClick={() => onManageTelegram(agent.id, agent.name)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 text-slate-400 hover:bg-sky-500/20 hover:border-sky-500/30 hover:text-sky-400 transition-all">
                          <Send size={14} />
                        </button>
                      )}
                      {onViewServerKey && (
                        <button type="button" title="API Key" onClick={() => onViewServerKey(agent.id, agent.name)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 text-slate-400 hover:bg-amber-500/20 hover:border-amber-500/30 hover:text-amber-400 transition-all">
                          <KeyRound size={14} />
                        </button>
                      )}
                      {canManageServers && onDeleteServer && (
                        <button type="button" title="Xóa" onClick={async () => {
                          if (!window.confirm(`Xóa máy chủ "${agent.name}"?`)) return;
                          await onDeleteServer(agent.id);
                        }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 text-slate-400 hover:bg-rose-500/20 hover:border-rose-500/30 hover:text-rose-400 transition-all">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pl-3 grid grid-cols-2 gap-4">
                    <div className="bg-black/30 rounded-xl p-3 border border-white/5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><Activity size={12} className="text-blue-400"/> CPU Usage</span>
                        <span className="text-xs font-mono font-bold text-white">{agent.cpu}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className={cn("h-full transition-all duration-1000", agent.cpu > 80 ? "bg-rose-500" : "bg-blue-500")} style={{ width: `${agent.cpu}%` }} />
                      </div>
                    </div>
                    <div className="bg-black/30 rounded-xl p-3 border border-white/5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><Database size={12} className="text-emerald-400"/> RAM Usage</span>
                        <span className="text-xs font-mono font-bold text-white">{agent.ram}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className={cn("h-full transition-all duration-1000", agent.ram > 80 ? "bg-rose-500" : "bg-emerald-500")} style={{ width: `${agent.ram}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="pl-3 mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">Last seen: {agent.lastSeen}</span>
                    <span className={cn("text-[10px] font-bold px-2 py-1 rounded text-white", agent.status === 'online' ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400" : "bg-slate-700/50 border border-slate-600")}>
                      {agent.status === 'online' ? 'CONNECTED' : 'OFFLINE'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
