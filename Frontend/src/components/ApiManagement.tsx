import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Key, Copy, Eye, EyeOff, RefreshCw, Shield, Clock, Server, CheckCircle, Terminal, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { ServersApi } from '../services/api';
import { formatDateOnlyVi } from '../utils/dateUtils';

interface ApiManagementProps {
  theme: Theme;
  t: any;
  guide: any;
  setGuide: (guide: any) => void;
}

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const ApiManagement = ({ theme, t, guide, setGuide }: ApiManagementProps) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'servers' | 'docs' | 'guide'>('overview');
  const [servers, setServers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [revealedKeys, setRevealedKeys] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  useEffect(() => { fetchServers(); }, []);

  const fetchServers = async () => {
    setLoading(true);
    const res = await ServersApi.getAll(1, 50);
    if (res.success && res.data) setServers(res.data.items);
    setLoading(false);
  };

  const toggleKeyVisibility = (serverId: string) => {
    setVisibleKeys(prev => {
      const newSet = new Set(prev);
      if (newSet.has(serverId)) newSet.delete(serverId); else newSet.add(serverId);
      return newSet;
    });
  };

  const copyToClipboard = async (text: string, keyId: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(keyId);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRegenerateKey = async (serverId: string) => {
    setRefreshingId(serverId);
    const res = await ServersApi.regenerateKey(serverId);
    if (res.success) {
      await fetchServers();
      setRevealedKeys(prev => ({ ...prev, [serverId]: res.data?.plainApiKey || '' }));
    }
    setRefreshingId(null);
  };

  const handleRevealKey = async (serverId: string) => {
    if (revealedKeys[serverId]) {
      setRevealedKeys(prev => { const newKeys = { ...prev }; delete newKeys[serverId]; return newKeys; });
      return;
    }
    const res = await ServersApi.revealKey(serverId);
    if (res.success) {
      if (res.message === 'KEY_CHUA_MA_HOA') return alert('API Key này chưa được mã hóa. Vui lòng nhấn nút Regenerate (mũi tên xoay) để tạo key mới.');
      if (res.data?.plainApiKey) setRevealedKeys(prev => ({ ...prev, [serverId]: res.data!.plainApiKey }));
    }
  };

  const handleSaveGuide = async () => {
    localStorage.setItem('cm_api_guide', JSON.stringify(guide));
    alert('Đã lưu hướng dẫn API!');
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 relative">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide flex items-center gap-3">
            <Terminal size={32} className="text-blue-400" /> Quản Lý API
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium tracking-wide">
            Quản lý API Keys, xem tài liệu và hướng dẫn tích hợp
          </p>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div variants={itemVariants} className="flex gap-2 p-1.5 rounded-2xl bg-black/40 border border-white/5 w-fit backdrop-blur-md">
        {[
          { id: 'overview', label: 'Tổng quan', icon: Key },
          { id: 'servers', label: 'API Keys', icon: Server },
          { id: 'docs', label: 'Tài liệu API', icon: BookOpen },
          { id: 'guide', label: 'Hướng dẫn', icon: Terminal },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveSection(tab.id as any)}
            className={cn("flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all relative",
              activeSection === tab.id ? "bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]" : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
            )}>
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div key={activeSection} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
          {activeSection === 'overview' && <OverviewSection />}
          {activeSection === 'servers' && (
            <ServersApiKeysSection servers={servers} loading={loading} visibleKeys={visibleKeys} revealedKeys={revealedKeys} copiedKey={copiedKey} refreshingId={refreshingId} onRefresh={fetchServers} onToggleVisibility={toggleKeyVisibility} onCopy={copyToClipboard} onRegenerate={handleRegenerateKey} onReveal={handleRevealKey} />
          )}
          {activeSection === 'docs' && <ApiDocsSection />}
          {activeSection === 'guide' && <GuideSection guide={guide} setGuide={setGuide} onSave={handleSaveGuide} />}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};

// Overview Section
const OverviewSection = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[50px] -z-10 group-hover:bg-blue-500/20 transition-colors" />
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
          <Shield size={24} className="text-blue-400 drop-shadow-[0_0_8px_currentColor]" />
        </div>
        <div>
          <h3 className="font-black text-white text-lg">Authentication</h3>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Bearer Token JWT</p>
        </div>
      </div>
      <code className="block p-4 rounded-2xl bg-black/40 border border-white/10 text-sm font-mono text-slate-300 overflow-x-auto shadow-inner">
        <span className="text-blue-400">Authorization:</span> Bearer {'{token}'}
      </code>
    </div>

    <div className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-[50px] -z-10 group-hover:bg-amber-500/20 transition-colors" />
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
          <Clock size={24} className="text-amber-400 drop-shadow-[0_0_8px_currentColor]" />
        </div>
        <div>
          <h3 className="font-black text-white text-lg">Rate Limits</h3>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Giới hạn request</p>
        </div>
      </div>
      <div className="space-y-3 bg-black/40 p-4 rounded-2xl border border-white/10 shadow-inner">
        <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-400">Ingest Logs</span><span className="text-xs font-mono font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">5,000 req/min</span></div>
        <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-400">Block IP</span><span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">10 req/min</span></div>
        <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-400">API Reads</span><span className="text-xs font-mono font-bold text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">1,000 req/min</span></div>
      </div>
    </div>

    <div className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-[50px] -z-10 group-hover:bg-green-500/20 transition-colors" />
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center shrink-0">
          <CheckCircle size={24} className="text-green-400 drop-shadow-[0_0_8px_currentColor]" />
        </div>
        <div>
          <h3 className="font-black text-white text-lg">Base URL</h3>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Development Environment</p>
        </div>
      </div>
      <code className="block p-4 rounded-2xl bg-black/40 border border-white/10 text-sm font-mono text-emerald-400 overflow-x-auto shadow-inner">
        http://localhost:5000/api
      </code>
    </div>

    <div className="glass-panel p-8 rounded-3xl border border-white/5 md:col-span-3 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-[100px] -z-10" />
      <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
        <BookOpen size={14} className="text-purple-400" /> Quick Reference Endpoints
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { method: 'POST', path: '/logs/ingest', desc: 'Gửi logs traffic', color: 'green' },
          { method: 'POST', path: '/alerts/trigger', desc: 'Trigger AI Alert', color: 'amber' },
          { method: 'POST', path: '/defense/block-ip', desc: 'Block IP (Tự động/Thủ công)', color: 'rose' },
          { method: 'GET', path: '/defense/firewall-rules', desc: 'Lấy rules 방화벽', color: 'blue' },
        ].map((ep, i) => (
          <div key={i} className="p-4 rounded-2xl bg-black/40 border border-white/5 hover:bg-white/[0.02] transition-colors group shadow-inner">
            <div className="flex items-center gap-2 mb-3">
              <span className={cn("px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border",
                ep.method === 'POST' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-blue-500/10 text-blue-400 border-blue-500/20"
              )}>{ep.method}</span>
            </div>
            <p className="text-sm font-mono text-slate-300 truncate mb-1 group-hover:text-white transition-colors">{ep.path}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{ep.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Servers API Keys Section
const ServersApiKeysSection = ({ servers, loading, revealedKeys, copiedKey, refreshingId, onRefresh, onCopy, onRegenerate, onReveal }: any) => (
  <div className="glass-panel rounded-3xl border border-white/5 overflow-hidden">
    <div className="flex justify-between items-center p-6 border-b border-white/5 bg-white/[0.02]">
      <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
        <Key size={14} className="text-blue-400" /> API Keys Của Từng Server
      </h3>
      <button onClick={onRefresh} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-black/40 border border-white/10 hover:bg-white/10 text-slate-300 transition-all">
        <RefreshCw size={14} className={loading ? "animate-spin text-blue-400" : ""} /> Làm mới
      </button>
    </div>

    <div className="divide-y divide-white/5">
      {loading ? (
        <div className="p-20 text-center flex flex-col items-center justify-center gap-4">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Đang đồng bộ dữ liệu API...</p>
        </div>
      ) : servers.length === 0 ? (
        <div className="p-20 text-center flex flex-col items-center justify-center gap-4 opacity-50">
          <div className="w-20 h-20 rounded-full border border-dashed border-slate-500 flex items-center justify-center">
            <Server size={32} className="text-slate-400" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Chưa có server nào. Hãy thêm server trước.</p>
        </div>
      ) : (
        servers.map((server: any) => {
          const apiKey = server.apiKeys?.find((k: any) => k.isActive);
          return (
            <div key={server.id} className="p-6 transition-colors hover:bg-white/[0.02]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border shadow-inner",
                    server.status === 'Online' ? "bg-emerald-500/10 border-emerald-500/20" : server.status === 'Warning' ? "bg-amber-500/10 border-amber-500/20" : "bg-slate-800/50 border-white/5"
                  )}>
                    <Server size={24} className={cn("drop-shadow-[0_0_8px_currentColor]", server.status === 'Online' ? "text-emerald-400" : server.status === 'Warning' ? "text-amber-400" : "text-slate-500")} />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white">{server.name}</h4>
                    <p className="text-xs font-mono text-slate-400 mt-1">{server.ipAddress}</p>
                  </div>
                </div>
                <span className={cn("px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
                  server.status === 'Online' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : server.status === 'Warning' ? "bg-amber-500/10 text-amber-400 border-amber-500/30" : "bg-slate-800/50 text-slate-400 border-white/5"
                )}>{server.status}</span>
              </div>

              {apiKey ? (
                <div className="p-5 rounded-2xl bg-black/40 border border-white/10 shadow-inner">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active API Key</span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => onReveal(server.id)} className={cn("px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2 border",
                          revealedKeys[server.id] ? "bg-blue-600/20 text-blue-400 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]" : "bg-white/5 hover:bg-white/10 text-slate-300 border-white/5"
                        )}>
                        {revealedKeys[server.id] ? <><EyeOff size={14} /> Ẩn Key</> : <><Eye size={14} /> Hiện Key</>}
                      </button>
                      {revealedKeys[server.id] && (
                        <button onClick={() => onCopy(revealedKeys[server.id], `full-${server.id}`)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors border border-white/5">
                          <Copy size={16} className={copiedKey === `full-${server.id}` ? "text-emerald-400" : ""} />
                        </button>
                      )}
                      <button onClick={() => onRegenerate(server.id)} disabled={refreshingId === server.id} className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 hover:border-rose-500/30 transition-colors border border-white/5" title="Tạo mới key">
                        <RefreshCw size={16} className={refreshingId === server.id ? "animate-spin text-blue-400" : ""} />
                      </button>
                    </div>
                  </div>
                  <code className="block p-4 rounded-xl bg-black/60 border border-white/5 text-sm font-mono break-all text-slate-300">
                    {revealedKeys[server.id] ? <span className="text-emerald-400 drop-shadow-[0_0_5px_currentColor]">{revealedKeys[server.id]}</span> : <span className="text-slate-500 italic flex items-center gap-2"><Lock size={14} /> •••••••••••••••••••••••••••••••• (Nhấn Hiện Key)</span>}
                  </code>
                  <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    <span>Prefix: <code className="font-mono text-blue-400 ml-1 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">{apiKey.keyPrefix || 'N/A'}</code></span>
                    <span>Created: <span className="font-mono text-slate-400 ml-1">{formatDateOnlyVi(apiKey.createdAt)}</span></span>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-black/40 border border-white/5 border-dashed text-center">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Không có API Key kích hoạt</p>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  </div>
);

// API Docs Section
const ApiDocsSection = () => (
  <div className="space-y-6">
    {[
      { title: 'Authentication', desc: 'Sử dụng JWT Token cho mọi request', code: `Authorization: Bearer eyJhbGciOiJIUzI1NiIs...`, type: 'header' },
      { title: 'Log Ingest Endpoint', method: 'POST', path: '/api/logs/ingest', desc: 'Gửi traffic logs từ agent', code: `{\n  "logs": [\n    {\n      "sourceIp": "192.168.1.100",\n      "destinationIp": "10.0.0.1",\n      "sourcePort": 54321,\n      "destinationPort": 443,\n      "protocol": "TCP",\n      "bytesIn": 1024,\n      "bytesOut": 2048,\n      "requestCount": 1\n    }\n  ],\n  "cpuPercent": 45.5,\n  "ramPercent": 62.3,\n  "diskPercent": 55.0\n}` },
      { title: 'Trigger Alert Endpoint', method: 'POST', path: '/api/alerts/trigger', desc: 'AI Engine trigger alert', code: `{\n  "severity": "High",\n  "alertType": "BruteForce",\n  "title": "SSH Brute Force Attack Detected",\n  "description": "Multiple failed SSH login attempts",\n  "sourceIp": "192.168.1.100",\n  "mitreTechnique": "T1110",\n  "anomalyScore": 0.85\n}` },
      { title: 'Block IP Endpoint', method: 'POST', path: '/api/defense/block-ip', desc: 'Block IP tự động', code: `{\n  "ip": "192.168.1.100",\n  "attackType": "BruteForce",\n  "severity": "High",\n  "reason": "Multiple failed SSH login attempts",\n  "blockedBy": "AI-Engine",\n  "blockDurationMinutes": 60\n}` }
    ].map((doc, i) => (
      <div key={i} className="glass-panel rounded-3xl border border-white/5 overflow-hidden">
        <div className="p-5 border-b border-white/5 bg-white/[0.02]">
          <h3 className="text-sm font-black text-white flex items-center gap-3">
            <BookOpen size={16} className="text-blue-400" /> {doc.title}
          </h3>
        </div>
        <div className="p-6 space-y-4">
          {doc.type !== 'header' && (
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest">{doc.method}</span>
                <code className="text-sm font-mono text-slate-300">{doc.path}</code>
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{doc.desc}</p>
            </div>
          )}
          {doc.type === 'header' && <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{doc.desc}</p>}
          <pre className="p-5 rounded-2xl bg-black/60 border border-white/5 text-xs font-mono text-emerald-400/90 overflow-x-auto shadow-inner leading-relaxed">
            {doc.code}
          </pre>
        </div>
      </div>
    ))}
  </div>
);

// Guide Section
const GuideSection = ({ guide, setGuide, onSave }: any) => {
  const [editingGuide, setEditingGuide] = useState(guide || {
    title: 'Hướng dẫn tích hợp TrustIDS Agent', description: 'Tài liệu hướng dẫn cách cài đặt và sử dụng TrustIDS Agent',
    steps: [
      { id: '1', title: 'Cài đặt Agent', content: 'Tải và cài đặt TrustIDS Agent trên server của bạn.' },
      { id: '2', title: 'Cấu hình API Key', content: 'Sao chép API Key từ trang Quản lý API và dán vào file cấu hình.' },
      { id: '3', title: 'Khởi động Agent', content: 'Chạy agent và xác minh kết nối thành công.' },
    ]
  });

  const updateStep = (id: string, field: string, value: string) => setEditingGuide({ ...editingGuide, steps: editingGuide.steps.map((s: any) => s.id === id ? { ...s, [field]: value } : s) });
  const addStep = () => setEditingGuide({ ...editingGuide, steps: [...editingGuide.steps, { id: `${Date.now()}`, title: 'Bước mới', content: 'Mô tả...' }] });
  const deleteStep = (id: string) => setEditingGuide({ ...editingGuide, steps: editingGuide.steps.filter((s: any) => s.id !== id) });

  return (
    <div className="glass-panel rounded-3xl border border-white/5 overflow-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-6 border-b border-white/5 bg-white/[0.02]">
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
          <Terminal size={14} className="text-blue-400" /> Cấu Hình Hướng Dẫn
        </h3>
        <div className="flex gap-2 w-full sm:w-auto">
          <button onClick={addStep} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 hover:bg-white/10 text-white transition-all border border-white/5">
            <Plus size={14} /> Thêm bước
          </button>
          <button onClick={() => { setGuide(editingGuide); onSave(); }} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all">
            <Save size={14} /> Lưu
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tiêu đề tài liệu</label>
            <input type="text" value={editingGuide.title} onChange={(e) => setEditingGuide({ ...editingGuide, title: e.target.value })}
              className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mô tả tổng quan</label>
            <textarea value={editingGuide.description} onChange={(e) => setEditingGuide({ ...editingGuide, description: e.target.value })} rows={2}
              className="w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-medium resize-none" />
          </div>
        </div>

        <div className="space-y-4 pt-8 border-t border-white/5">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Chi Tiết Các Bước</h4>
          <AnimatePresence>
            {editingGuide.steps?.map((step: any, index: number) => (
              <motion.div key={step.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                className="p-5 rounded-2xl bg-black/40 border border-white/5 relative group hover:bg-white/[0.02] transition-colors shadow-inner">
                <button onClick={() => deleteStep(step.id)} className="absolute top-4 right-4 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20">
                  <Trash2 size={14} />
                </button>
                <div className="flex items-center gap-4 mb-4 pr-12">
                  <span className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 font-black text-sm flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(59,130,246,0.1)]">
                    {index + 1}
                  </span>
                  <input type="text" value={step.title} onChange={(e) => updateStep(step.id, 'title', e.target.value)}
                    className="flex-1 bg-transparent border-b border-white/10 focus:border-blue-500 px-2 py-1 text-base font-bold text-white outline-none transition-colors" placeholder="Tên bước..." />
                </div>
                <textarea value={step.content} onChange={(e) => updateStep(step.id, 'content', e.target.value)} rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/5 text-slate-300 placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm resize-none" placeholder="Mô tả chi tiết..." />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
