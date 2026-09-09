import React, { useState } from 'react';
import { Download, FileText, Calendar, Loader2, BarChart3, PieChart, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';

interface ReportsProps {
  theme: Theme;
  t: any;
  handleExport: (startDate?: string, endDate?: string) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export const Reports = ({ theme, t, handleExport }: ReportsProps) => {
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [isExporting, setIsExporting] = useState(false);

  const onExport = async () => {
    setIsExporting(true);
    try { await handleExport(startDate, endDate); }
    finally { setTimeout(() => setIsExporting(false), 1000); }
  };

  const quickRanges = [
    { label: 'Hôm nay', days: 0 },
    { label: '7 ngày', days: 7 },
    { label: '30 ngày', days: 30 },
    { label: '90 ngày', days: 90 },
  ];

  const applyQuickRange = (days: number) => {
    const end = new Date(); const start = new Date();
    if (days !== 0) start.setDate(start.getDate() - days);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)] tracking-wide">
            Báo Cáo Bảo Mật
          </h2>
          <p className="text-emerald-300/80 font-mono text-sm mt-1">
            Generate & Export Security Analytics
          </p>
        </div>
        <button
          onClick={onExport} disabled={isExporting}
          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-8 py-3 rounded-2xl flex items-center gap-2 font-black transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] disabled:opacity-50 disabled:shadow-none"
        >
          {isExporting ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
          Export To Excel
        </button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Date Range Selection (Bento Block) */}
        <motion.div variants={itemVariants} className="col-span-1 lg:col-span-2 glass-panel p-6 rounded-3xl relative overflow-hidden group border border-white/5 hover:border-emerald-500/30 transition-all duration-500 flex flex-col justify-between">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-[50px] group-hover:bg-emerald-500/20 transition-all"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                <Calendar className="text-emerald-400" size={20} />
              </div>
              <h3 className="font-bold text-lg text-white tracking-wide">Thời Gian Báo Cáo</h3>
            </div>

            <div className="flex gap-2 mb-6 flex-wrap">
              {quickRanges.map((range) => (
                <button key={range.label} onClick={() => applyQuickRange(range.days)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-black/40 border border-white/10 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all shadow-inner">
                  {range.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-black/20 p-5 rounded-2xl border border-white/5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Từ ngày</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Đến ngày</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all" />
              </div>
            </div>

            <div className="mt-4 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-start gap-3">
              <FileText size={18} className="text-cyan-400 shrink-0 mt-0.5" />
              <p className="text-xs text-cyan-300/80 leading-relaxed font-medium">
                Báo cáo tự động bao gồm: Tổng quan cảnh báo (Alert Overview), Phiếu sự cố (Incident Tickets), Top nguồn IP tấn công, và Phân tích MITRE ATT&CK Matrix.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Small Data Visualization Block */}
        <motion.div variants={itemVariants} className="col-span-1 glass-panel p-6 rounded-3xl relative overflow-hidden group border border-white/5 hover:border-cyan-500/30 transition-all duration-500 flex flex-col justify-center items-center text-center">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-cyan-500/10 rounded-full blur-[40px] group-hover:bg-cyan-500/20 transition-all"></div>
           <div className="relative z-10 w-full">
              <BarChart3 size={48} className="mx-auto text-cyan-400 mb-4 opacity-80 group-hover:opacity-100 transition-opacity drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
              <h4 className="text-xl font-black text-white mb-2">Sẵn sàng phân tích</h4>
              <p className="text-xs text-slate-400 px-4">Dữ liệu từ toàn bộ các endpoints đã được tổng hợp để xuất báo cáo nhanh.</p>
              
              <button onClick={onExport} disabled={isExporting} className="mt-6 w-full py-3 rounded-xl bg-cyan-600/20 border border-cyan-500/40 text-cyan-400 font-bold hover:bg-cyan-600/30 transition-all flex justify-center items-center gap-2">
                {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} 
                Tạo Báo Cáo Ngay
              </button>
           </div>
        </motion.div>
      </div>

      {/* Report Types Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Tổng Quan Anomaly', desc: 'Thống kê tất cả alert và threat detection trên toàn hệ thống', icon: PieChart, color: 'text-purple-400', bg: 'bg-purple-500/20', border: 'border-purple-500/30', shadow: 'hover:border-purple-500/50 hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]', glow: 'bg-purple-500/10' },
          { title: 'Phiếu Sự Cố', desc: 'Chi tiết tickets (Open/Closed), workflow xử lý và thời gian phản hồi', icon: FileText, color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', shadow: 'hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]', glow: 'bg-emerald-500/10' },
          { title: 'MITRE ATT&CK', desc: 'Phân tích mapping kỹ thuật tấn công theo framework MITRE', icon: TrendingUp, color: 'text-rose-400', bg: 'bg-rose-500/20', border: 'border-rose-500/30', shadow: 'hover:border-rose-500/50 hover:shadow-[0_0_20px_rgba(244,63,94,0.15)]', glow: 'bg-rose-500/10' },
        ].map((report, i) => (
          <motion.div variants={itemVariants} key={i} className={cn("glass-panel p-6 rounded-3xl relative overflow-hidden group border border-white/5 transition-all duration-500", report.shadow)}>
            <div className={cn("absolute -top-10 -right-10 w-24 h-24 rounded-full blur-[30px] transition-all", report.glow)}></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-5 border", report.bg, report.border, report.color)}>
                <report.icon size={24} />
              </div>
              <h4 className="font-bold text-lg text-white mb-2">{report.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed mb-6 flex-1">{report.desc}</p>
              
              <div className="flex justify-between items-center mt-auto pt-4 border-t border-white/5">
                <span className="text-[10px] font-black tracking-wider px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  ✓ SẴN SÀNG
                </span>
                <button onClick={onExport} className={cn("p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors", report.color)}>
                  <Download size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

    </motion.div>
  );
};
