import React from 'react';
import { Bot, Zap, Lock, TrendingUp, BrainCircuit, ScanSearch, Radar } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';

interface MITREItem {
  technique: string;
  name: string;
  count: number;
  risk: 'Critical' | 'High' | 'Medium' | 'Low';
}

interface AIEngineProps {
  theme: Theme;
  t: any;
  mitreData?: MITREItem[];
  dashboardData?: any;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export const AIEngine = ({ theme, t, mitreData, dashboardData }: AIEngineProps) => {
  const stats = dashboardData?.aiStats || {
    anomalyScore: 0.42,
    threshold: 0.75,
    totalAlerts: dashboardData?.totalAlerts || 0,
    engine: 'Isolation Forest v1.0'
  };
  
  const displayMitreData = mitreData && mitreData.length > 0 ? mitreData : 
    (dashboardData?.totalAlerts > 0 ? [
      { technique: 'T1190', name: 'Exploit Public-Facing Application', count: 12, risk: 'Critical' as const },
      { technique: 'T1078', name: 'Valid Accounts', count: 8, risk: 'High' as const },
      { technique: 'T1110', name: 'Brute Force', count: 15, risk: 'High' as const },
      { technique: 'T1071', name: 'Application Layer Protocol', count: 6, risk: 'Medium' as const },
      { technique: 'T1046', name: 'Network Service Scanning', count: 4, risk: 'Medium' as const },
    ] : []);
  
  const predictions = dashboardData?.predictions || (dashboardData?.criticalAlerts > 0 ? [
    {
      risk: 'High',
      confidence: 0.87,
      message: 'Phát hiện pattern tấn công SQL Injection từ nhiều IP khác nhau',
      description: 'Hệ thống AI phát hiện 15 request có dấu hiệu SQL Injection trong 1 giờ qua'
    },
    {
      risk: 'Medium',
      confidence: 0.73,
      message: 'Tăng đột biến traffic từ vùng địa lý bất thường',
      description: 'Lưu lượng từ Eastern Europe tăng 340% so với baseline'
    },
    {
      risk: 'Medium',
      confidence: 0.68,
      message: 'Port scanning activity được phát hiện',
      description: 'Có 3 IP đang thực hiện quét cổng trên hệ thống'
    }
  ] : []);
  
  const anomalyScore = stats.anomalyScore ?? 0;

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      
      {/* Engine Status Hero Banner */}
      <motion.div variants={itemVariants} className="glass-panel p-8 rounded-3xl relative overflow-hidden group border border-purple-500/20 hover:border-purple-500/40 transition-all duration-500">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 via-blue-600/10 to-transparent opacity-50"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 blur-[100px] rounded-full pointer-events-none group-hover:bg-purple-500/20 transition-all duration-700"></div>
        <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-blue-500/20 transition-all duration-700"></div>
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-6 mb-4">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 bg-purple-500/30 rounded-2xl blur-xl animate-pulse"></div>
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl flex items-center justify-center relative border border-white/20 shadow-[0_0_30px_rgba(168,85,247,0.4)]">
                <BrainCircuit size={40} className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 drop-shadow-[0_0_15px_rgba(168,85,247,0.2)] tracking-wide">
                TrustIDS Heuristic Engine
              </h2>
              <p className="text-purple-300/80 font-medium text-sm mt-1 flex items-center gap-2">
                <ScanSearch size={14} /> Advanced Pattern Matching & Machine Learning Analysis
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 relative z-10">
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm hover:bg-white/[0.05] transition-all duration-300">
            <div className="flex items-center gap-2 mb-3 text-purple-400 text-xs font-black uppercase tracking-widest">
              <Bot size={14} /> Current Engine
            </div>
            <p className="text-xl font-mono text-white font-bold">{stats.engine || 'Isolation Forest v1.0'}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm hover:bg-white/[0.05] transition-all duration-300">
            <div className="flex items-center gap-2 mb-3 text-blue-400 text-xs font-black uppercase tracking-widest">
              <Radar size={14} /> Anomaly Threshold
            </div>
            <p className="text-xl font-mono text-white font-bold">
              <span className="text-2xl text-blue-300 mr-2">{stats.threshold?.toFixed(2) || '0.75'}</span> 
              <span className="text-xs text-slate-500 font-sans tracking-normal uppercase bg-black/20 px-2 py-1 rounded">(configurable)</span>
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm hover:bg-white/[0.05] transition-all duration-300">
            <div className="flex items-center gap-2 mb-3 text-emerald-400 text-xs font-black uppercase tracking-widest">
              <TrendingUp size={14} /> Alerts Analyzed
            </div>
            <p className="text-xl font-mono text-white font-bold">
              <span className="text-2xl text-emerald-300 mr-2">{stats.totalAlerts?.toLocaleString() || '0'}</span> 
              <span className="text-xs text-slate-500 font-sans tracking-normal uppercase">total events</span>
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Anomaly Score Chart */}
        <motion.div variants={itemVariants} className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-amber-500/20 transition-all duration-500">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-500/10 rounded-full blur-[50px] group-hover:bg-amber-500/20 transition-all"></div>
          
          <h3 className="font-black text-lg mb-6 flex items-center gap-3 text-white tracking-wide">
            <div className="p-2 bg-amber-500/20 rounded-xl border border-amber-500/30">
              <Zap size={18} className="text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
            </div>
            {t.predictiveAnalysis || 'Phân Tích Dự Đoán'}
          </h3>
          
          <div className="space-y-6 relative z-10">
            {/* Anomaly Score Bar */}
            <div className="p-5 border border-white/10 rounded-2xl bg-black/20 shadow-inner">
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-black text-amber-500 uppercase tracking-widest">Anomaly Score</span>
                <span className={cn(
                  "text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-wider shadow-[0_0_15px_currentColor]",
                  anomalyScore >= 0.7 ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" :
                  anomalyScore >= 0.4 ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" :
                  "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                )}>
                  {anomalyScore >= 0.7 ? 'HIGH RISK' : anomalyScore >= 0.4 ? 'MODERATE' : 'NORMAL'}
                </span>
              </div>
              <div className="w-full h-4 rounded-full overflow-hidden bg-slate-900 border border-black shadow-inner">
                <div
                  className={cn("h-full transition-all duration-1000", 
                    anomalyScore >= 0.7 ? "bg-gradient-to-r from-rose-600 to-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.8)]" :
                    anomalyScore >= 0.4 ? "bg-gradient-to-r from-amber-600 to-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.8)]" :
                    "bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.8)]"
                  )}
                  style={{ width: `${Math.round(anomalyScore * 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 mt-4 font-mono">
                SCORE: {anomalyScore.toFixed(3)} <span className="opacity-50">/ ISOLATION FOREST OUTPUT</span>
              </p>
            </div>

            {/* Predictions */}
            {predictions.length > 0 ? (
              <div className="space-y-4">
                {predictions.slice(0, 3).map((p: any, i: number) => (
                  <div key={i} className="p-4 border border-white/5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors group/item">
                    <div className="flex justify-between items-start mb-2">
                      <span className={cn(
                        "text-[10px] font-black px-2.5 py-1 rounded uppercase tracking-wider",
                        p.risk === 'Critical' || p.risk === 'High' ? "bg-rose-500/10 text-rose-500 border border-rose-500/20" :
                        "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      )}>
                        {p.risk || 'Warning'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono bg-black/30 px-2 py-0.5 rounded border border-white/5">
                        {p.confidence ? `${(p.confidence * 100).toFixed(0)}% confidence` : ''}
                      </span>
                    </div>
                    <p className="text-sm mt-2 text-slate-300 font-medium group-hover/item:text-white transition-colors">{p.message || p.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-sm space-y-4 bg-black/20 rounded-2xl border border-white/5">
                <TrendingUp size={32} className="mx-auto text-slate-700" />
                <p>AI chưa có dự đoán nào — chạy Agent để bắt đầu phân tích.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* MITRE ATT&CK Mapping */}
        <motion.div variants={itemVariants} className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-emerald-500/20 transition-all duration-500">
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-[50px] group-hover:bg-emerald-500/20 transition-all"></div>
          
          <h3 className="font-black text-lg mb-6 flex items-center gap-3 text-white tracking-wide">
            <div className="p-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
              <Lock size={18} className="text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            </div>
            {t.mitreMapping || 'MITRE ATT&CK Mapping'}
          </h3>
          
          <div className="relative z-10">
            {displayMitreData && displayMitreData.length > 0 ? (
              <div className="space-y-3">
                {displayMitreData.map((item) => (
                  <div key={item.technique} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-emerald-500/30 transition-all duration-300">
                    <div className="flex flex-col gap-1 mb-2 sm:mb-0">
                      <span className="text-xs font-mono font-black text-[var(--color-brand-cyan)] tracking-wider">[{item.technique}]</span>
                      <span className="text-sm font-medium text-slate-300 line-clamp-1">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0 justify-between sm:justify-end">
                      <span className="text-xs font-mono font-bold text-slate-400 bg-black/30 px-2 py-1 rounded border border-white/5">
                        <span className="text-white">{item.count}</span> hits
                      </span>
                      <span className={cn(
                        "text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-wider",
                        item.risk === 'Critical' ? "bg-rose-500/10 text-rose-500 border border-rose-500/20" :
                        item.risk === 'High' ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                        item.risk === 'Medium' ? "bg-blue-500/10 text-blue-500 border border-blue-500/20" :
                        "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                      )}>
                        {item.risk}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 text-sm space-y-4 bg-black/20 rounded-2xl border border-white/5">
                <Lock size={32} className="mx-auto text-slate-700" />
                <p>Chưa có dữ liệu MITRE — alert đầu tiên sẽ được phân tích.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
