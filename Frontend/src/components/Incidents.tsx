import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { Theme, Alert } from '../types';
import { formatRelativeCompactTruoc, getApiTimeMs } from '../utils/dateUtils';
import { BlockchainBadge } from './BlockchainBadge';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Download, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';

interface IncidentsProps {
  theme: Theme;
  t: any;
  recentAlerts: Alert[];
  setSelectedDetail: (detail: { type: string, data: any } | null) => void;
}

const severityOrder = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export const Incidents = ({ theme, t, recentAlerts, setSelectedDetail }: IncidentsProps) => {
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = recentAlerts
    .filter(a => severityFilter === 'all' || a.severity === severityFilter)
    .filter(a => statusFilter === 'all' || a.status === statusFilter)
    .sort((a, b) => {
      const sA = severityOrder[a.severity || 'Low'] ?? 3;
      const sB = severityOrder[b.severity || 'Low'] ?? 3;
      if (sA !== sB) return sA - sB;
      return getApiTimeMs(b.createdAt) - getApiTimeMs(a.createdAt);
    });

  const handleExport = () => {
    const rows = [
      ['ID', 'Severity', 'Alert Type', 'Title', 'Source IP', 'Server', 'Status', 'Created At'].join(','),
      ...filtered.map(a => [
        a.id,
        a.severity || '—',
        a.alertType || '—',
        `"${(a.title || a.message || '').replace(/"/g, '""')}"`,
        a.sourceIp || '—',
        a.serverName || a.targetAsset || '—',
        a.status || '—',
        a.createdAt || '—',
      ].join(','))
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TrustIDS_Incidents_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      
      {/* Header & Floating Filter Bar */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-rose-400 tracking-wide drop-shadow-[0_0_15px_rgba(251,191,36,0.2)]">
            {t.incidents || 'Trung Tâm Sự Cố'}
          </h2>
          <p className="text-amber-400/80 font-mono text-sm mt-1 flex items-center gap-2">
            <ShieldAlert size={14} /> 
            {filtered.length} cảnh báo {filtered.length !== recentAlerts.length ? `(đã lọc)` : ''}
          </p>
        </div>
        
        <div className="flex gap-3 flex-wrap items-center bg-white/[0.03] p-2 rounded-2xl border border-white/10 shadow-[0_0_20px_rgba(0,0,0,0.2)] backdrop-blur-md">
          <div className="flex items-center gap-2 px-3 border-r border-white/10">
            <Filter size={16} className="text-slate-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lọc</span>
          </div>
          <select
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value)}
            className="bg-black/30 border border-white/5 text-slate-300 rounded-xl px-4 py-2 text-sm font-medium transition-all focus:ring-2 focus:ring-amber-500/50 outline-none hover:bg-white/5"
          >
            <option value="all">Mọi mức độ</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-black/30 border border-white/5 text-slate-300 rounded-xl px-4 py-2 text-sm font-medium transition-all focus:ring-2 focus:ring-amber-500/50 outline-none hover:bg-white/5"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="Open">Open</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
          <button
            onClick={handleExport}
            className="bg-[var(--color-brand-cyan)]/10 hover:bg-[var(--color-brand-cyan)]/20 text-[var(--color-brand-cyan)] border border-[var(--color-brand-cyan)]/30 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-[0_0_10px_rgba(0,240,255,0.1)] flex items-center gap-2 ml-2"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </motion.div>

      {/* Main Glassmorphism Table */}
      <motion.div variants={itemVariants} className="glass-panel rounded-3xl border border-white/5 flex flex-col overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.5)] relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-rose-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        
        {filtered.length > 0 ? (
          <div className="overflow-x-auto relative z-10 custom-scrollbar min-h-[500px]">
            <table className="w-full text-left table-fixed border-collapse">
              <thead className="sticky top-0 z-20">
                <tr className="text-[10px] uppercase tracking-widest font-black bg-[#0a0f1c]/90 text-slate-500 backdrop-blur-xl border-b border-white/10">
                  <th className="px-6 py-5 w-16">#</th>
                  <th className="px-6 py-5 w-24">Mức Độ</th>
                  <th className="px-6 py-5 w-32">Loại Cảnh Báo</th>
                  <th className="px-6 py-5">Nội Dung</th>
                  <th className="px-6 py-5 w-32">IP Nguồn</th>
                  <th className="px-6 py-5 w-32">Máy Chủ</th>
                  <th className="px-6 py-5 w-24">MITRE</th>
                  <th className="px-6 py-5 w-32">Trạng Thái</th>
                  <th className="px-6 py-5 w-32">Proof</th>
                  <th className="px-6 py-5 w-28 text-right">Thời Gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((alert, i) => (
                  <tr key={alert.id} 
                    className="transition-all duration-200 cursor-pointer group hover:bg-white/[0.04]"
                    onClick={() => setSelectedDetail({ type: 'incident', data: alert })}
                  >
                    <td className="px-6 py-5 text-xs text-slate-600 font-mono font-bold">#{i + 1}</td>
                    <td className="px-6 py-5">
                      <span className={cn(
                        "text-[10px] font-black px-3 py-1.5 rounded-lg whitespace-nowrap inline-block uppercase tracking-wider",
                        alert.severity === 'Critical' ? "bg-rose-500/20 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.3)] border border-rose-500/30" :
                        alert.severity === 'High' ? "bg-orange-500/20 text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.3)] border border-orange-500/30" :
                        alert.severity === 'Medium' ? "bg-amber-500/20 text-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)] border border-amber-500/30" :
                        "bg-blue-500/20 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)] border border-blue-500/30"
                      )}>
                        {alert.severity || '—'}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-xs font-bold text-slate-400 break-words group-hover:text-white transition-colors">{alert.alertType || '—'}</td>
                    <td className="px-6 py-5 text-sm break-words text-slate-300 group-hover:text-white transition-colors">
                      <div className="line-clamp-2 font-medium" title={alert.title || alert.message || '—'}>
                        {alert.title || alert.message || '—'}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-xs font-mono font-bold text-[var(--color-brand-cyan)] break-all opacity-80 group-hover:opacity-100 transition-opacity drop-shadow-[0_0_5px_rgba(0,240,255,0.3)]">{alert.sourceIp || '—'}</td>
                    <td className="px-6 py-5 text-xs font-medium text-slate-400 break-words group-hover:text-slate-200 transition-colors">
                      <div className="line-clamp-2" title={alert.serverName || alert.targetAsset || '—'}>
                        {alert.serverName || alert.targetAsset || '—'}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-[10px] px-2.5 py-1.5 rounded-lg font-mono font-black break-all inline-block bg-[var(--color-brand-purple)]/10 text-purple-400 border border-purple-500/20">
                        {alert.mitreTechnique || alert.mitreTactic || alert.mitre || '—'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        {alert.status === 'Resolved' || alert.status === 'Closed' ? <CheckCircle2 size={14} className="text-emerald-400"/> : <Clock size={14} className="text-slate-400"/>}
                        <span className={cn(
                          "text-[10px] font-bold",
                          alert.status === 'Resolved' || alert.status === 'Closed' ? "text-emerald-400" :
                          alert.status === 'Investigating' ? "text-blue-400" :
                          "text-slate-400"
                        )}>
                          {alert.status || 'Open'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <BlockchainBadge proof={alert.blockchainProof || null} theme={theme} compact />
                    </td>
                    <td className="px-6 py-5 text-xs text-slate-500 font-medium text-right whitespace-nowrap group-hover:text-slate-400 transition-colors">
                      {formatRelativeCompactTruoc(alert.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-20 text-center flex flex-col items-center justify-center min-h-[500px] relative z-10">
            <ShieldAlert size={64} className="mb-6 text-slate-700/50" />
            <h3 className="text-xl font-bold text-slate-400 mb-2">Không có sự cố nào</h3>
            <p className="text-slate-500 text-sm max-w-md">
              {recentAlerts.length === 0
                ? 'Hệ thống hiện tại an toàn, chưa ghi nhận bất kỳ cảnh báo bảo mật nào.'
                : 'Không có cảnh báo nào khớp với bộ lọc hiện tại của bạn.'}
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
