import React, { memo, useMemo } from 'react';
import { 
  Globe, Shield, Server, Zap, Activity, BarChart3, AlertTriangle, 
  CheckCircle2, Activity as ActivityIcon, ShieldCheck, Cpu
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, RadialBarChart, RadialBar
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme, Agent, Alert } from '../types';
import { DashboardSkeleton, AgentListSkeleton } from './SkeletonLoader';
import { formatRelativeCompactTruoc } from '../utils/dateUtils';
import { BlockchainBadge } from './BlockchainBadge';

interface DashboardProps {
  theme: Theme;
  t: any;
  isAlertVisible: boolean;
  setIsAlertVisible: (val: boolean) => void;
  trafficData: any[];
  attackTypes: any[];
  recentAlerts: Alert[];
  agents: Agent[];
  dashboardData?: any;
  setSelectedDetail: (detail: { type: string, data: any } | null) => void;
  setShowAddServerModal: (show: boolean) => void;
  setActiveTab: (tab: string) => void;
  isLoading?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export const Dashboard = memo(({ 
  theme, t, isAlertVisible, setIsAlertVisible,
  trafficData, attackTypes, recentAlerts, agents,
  dashboardData, setSelectedDetail, setShowAddServerModal,
  setActiveTab, isLoading = false,
}: DashboardProps) => {

  const showFullSkeleton = isLoading || !dashboardData;
  const stats = dashboardData?.stats || {};

  const latestAlert = useMemo(() => recentAlerts?.[0] || null, [recentAlerts]);
  const onlineAgents = useMemo(() => agents.filter(a => a.status === 'online').length, [agents]);
  const chartTrafficData = useMemo(() => trafficData.slice(-24), [trafficData]);

  // Giả lập điểm an ninh (Security Score) từ số liệu đe dọa
  const securityScore = useMemo(() => {
    if (!dashboardData) return 98;
    const baseScore = 100;
    const deductions = (recentAlerts.filter(a => a.severity === 'Critical').length * 5) + 
                       (recentAlerts.filter(a => a.severity === 'High').length * 2);
    return Math.max(0, baseScore - deductions);
  }, [recentAlerts, dashboardData]);

  const scoreData = [{ name: 'Score', value: securityScore, fill: securityScore > 80 ? '#10b981' : securityScore > 50 ? '#f59e0b' : '#ef4444' }];

  if (showFullSkeleton) {
    return <DashboardSkeleton theme={theme} />;
  }

  return (
    <motion.div 
      variants={containerVariants} 
      initial="hidden" 
      animate="show" 
      className="space-y-6"
    >
      {/* Real-time Alert Popup */}
      <AnimatePresence>
        {isAlertVisible && latestAlert && (
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.9 }}
            className={cn(
              "fixed bottom-8 right-8 z-50 p-6 rounded-2xl border shadow-[0_0_30px_rgba(244,63,94,0.3)] flex items-center gap-6 max-w-md transition-all",
              "bg-slate-950/90 border-rose-500/50 backdrop-blur-2xl"
            )}
          >
            <div className="bg-rose-500 p-3 rounded-xl animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.6)]">
              <AlertTriangle className="text-white" size={24} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-rose-500 uppercase tracking-widest text-xs mb-1">
                {t.criticalThreat || 'Cảnh Báo Mới'}
              </h4>
              <p className="text-sm font-medium text-white">
                {latestAlert.title || latestAlert.message || latestAlert.alertType || 'Phát hiện mối đe dọa mới'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {latestAlert.serverName || latestAlert.targetAsset || latestAlert.sourceIp || '—'}
              </p>
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => { setIsAlertVisible(false); setActiveTab('incidents'); }}
                  className="bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold px-4 py-2 rounded-lg transition-colors shadow-lg"
                >
                  {t.activateSoar || 'Xem Chi Tiết'}
                </button>
                <button onClick={() => setIsAlertVisible(false)} className="text-[10px] font-bold px-4 py-2 rounded-lg border border-slate-700 text-slate-400 hover:bg-slate-800 transition-colors">
                  {t.cancel || 'Đóng'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BENTO GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 auto-rows-min">
        
        {/* === ROW 1: Hero & Quick Stats === */}
        {/* Security Posture - Spans 2 cols */}
        <motion.div variants={itemVariants} className="md:col-span-2 glass-panel p-6 rounded-3xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(0,240,255,0.15)] transition-all duration-500 border border-white/5">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand-cyan)]/10 via-transparent to-transparent opacity-50"></div>
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-[var(--color-brand-cyan)]/20 rounded-full blur-3xl group-hover:bg-[var(--color-brand-cyan)]/30 transition-all duration-700"></div>
          
          <div className="flex items-center justify-between relative z-10 h-full">
            <div>
              <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-2">
                System Posture
              </h2>
              <p className="text-sm text-slate-400 mb-6 max-w-[200px]">
                {securityScore > 80 ? 'Hệ thống đang hoạt động an toàn và ổn định.' : 'Phát hiện nhiều bất thường, cần chú ý.'}
              </p>
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                  <ShieldCheck size={14} /> AI Active
                </div>
                <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold flex items-center gap-1.5">
                  <Globe size={14} /> Global SOC
                </div>
              </div>
            </div>
            
            <div className="w-[140px] h-[140px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={10} data={scoreData} startAngle={90} endAngle={-270}>
                  <RadialBar background={{ fill: 'rgba(255,255,255,0.05)' }} cornerRadius={10} dataKey="value" />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-black text-white">{securityScore}</span>
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Score</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Small Stat 1: Threats Blocked */}
        <motion.div variants={itemVariants} className="md:col-span-1 glass-panel p-6 rounded-3xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(244,63,94,0.15)] transition-all duration-500 border border-white/5 flex flex-col justify-between">
          <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-rose-500/20 rounded-full blur-3xl group-hover:bg-rose-500/30 transition-all"></div>
          <div className="flex justify-between items-start relative z-10">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center border border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.3)]">
              <Shield size={20} className="text-rose-400" />
            </div>
            <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-400 text-[10px] font-bold border border-rose-500/20">
              +12%
            </span>
          </div>
          <div className="relative z-10 mt-6">
            <h3 className="text-3xl font-black text-white">{stats.threatsBlocked ? stats.threatsBlocked.toLocaleString() : '0'}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{t.threatsBlocked || 'Mối đe dọa chặn'}</p>
          </div>
        </motion.div>

        {/* Small Stat 2: Active Agents */}
        <motion.div variants={itemVariants} className="md:col-span-1 glass-panel p-6 rounded-3xl relative overflow-hidden group hover:shadow-[0_0_30px_rgba(99,102,241,0.15)] transition-all duration-500 border border-white/5 flex flex-col justify-between">
          <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/30 transition-all"></div>
          <div className="flex justify-between items-start relative z-10">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
              <Server size={20} className="text-indigo-400" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
              <span className="text-emerald-400 text-[10px] font-bold">ONLINE</span>
            </div>
          </div>
          <div className="relative z-10 mt-6">
            <h3 className="text-3xl font-black text-white">{onlineAgents} <span className="text-slate-600 text-lg">/ {agents.length}</span></h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{t.activeAgents || 'Agents Hoạt Động'}</p>
          </div>
        </motion.div>

        {/* === ROW 2: Main Charts === */}
        {/* Traffic Area Chart */}
        <motion.div variants={itemVariants} className="md:col-span-3 glass-panel p-6 rounded-3xl border border-white/5 group hover:border-[var(--color-brand-cyan)]/30 transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold flex items-center gap-2 text-white text-lg tracking-wide drop-shadow-md">
              <ActivityIcon size={20} className="text-[var(--color-brand-cyan)] drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
              {t.networkTraffic || 'Lưu Lượng Mạng'}
            </h3>
            <select className="bg-white/5 border border-white/10 text-slate-300 rounded-lg px-3 py-1.5 text-xs transition-all focus:ring-2 focus:ring-[var(--color-brand-cyan)]/50 focus:border-[var(--color-brand-cyan)] outline-none">
              <option>24 Giờ</option>
              <option>7 Ngày</option>
              <option>30 Ngày</option>
            </select>
          </div>
          <div className="h-[280px]">
            {chartTrafficData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartTrafficData}>
                  <defs>
                    <linearGradient id="colorReq" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorAtk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(2, 6, 23, 0.85)',
                      backdropFilter: 'blur(16px)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '16px',
                      color: '#f8fafc',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                    }}
                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="requests" stroke="#00f0ff" fillOpacity={1} fill="url(#colorReq)" strokeWidth={3} />
                  <Area type="monotone" dataKey="attacks" stroke="#f43f5e" fillOpacity={1} fill="url(#colorAtk)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                Chưa có dữ liệu lưu lượng
              </div>
            )}
          </div>
        </motion.div>

        {/* Attack Dist Pie */}
        <motion.div variants={itemVariants} className="md:col-span-1 glass-panel p-6 rounded-3xl border border-white/5 group hover:border-[var(--color-brand-purple)]/30 transition-colors flex flex-col">
          <h3 className="font-bold flex items-center gap-2 text-white text-lg tracking-wide drop-shadow-md mb-2">
            <BarChart3 size={20} className="text-[var(--color-brand-purple)] drop-shadow-[0_0_8px_rgba(112,0,255,0.8)]" />
            {t.attackDist || 'Mục tiêu'}
          </h3>
          {attackTypes.length > 0 ? (
            <div className="flex-1 flex flex-col justify-center">
              <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={attackTypes} cx="50%" cy="50%" innerRadius={55} outerRadius={75}
                      paddingAngle={5} dataKey="value" stroke="none"
                    >
                      {attackTypes.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(2, 6, 23, 0.9)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '12px',
                        color: '#f8fafc'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5 mt-2">
                {attackTypes.slice(0, 3).map((type) => (
                  <div key={type.name} className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: type.color, boxShadow: `0 0 8px ${type.color}` }}></div>
                      <span className="text-slate-400 font-medium truncate max-w-[100px]">{type.name}</span>
                    </div>
                    <span className="font-bold text-white">{type.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
              Trống
            </div>
          )}
        </motion.div>

        {/* === ROW 3: Alerts & Agents === */}
        {/* Recent Alerts Table */}
        <motion.div variants={itemVariants} className="md:col-span-3 glass-panel rounded-3xl border border-white/5 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <h3 className="text-base font-bold flex items-center gap-2 text-white tracking-wide">
              <AlertTriangle size={18} className="text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.8)]" />
              {t.liveAlerts || 'Cảnh báo trực tiếp'}
            </h3>
            <button onClick={() => setActiveTab('incidents')} className="text-xs text-[var(--color-brand-cyan)] hover:text-white transition-colors font-bold uppercase tracking-wider bg-[var(--color-brand-cyan)]/10 px-3 py-1.5 rounded-lg border border-[var(--color-brand-cyan)]/20">
              {t.viewAll || 'Xem tất cả'}
            </button>
          </div>
          {recentAlerts.length > 0 ? (
            <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="text-[10px] uppercase tracking-widest font-bold bg-[#0a0f1c]/90 text-slate-500 backdrop-blur-xl border-b border-white/5">
                    <th className="px-5 py-4">{t.severity || 'Mức độ'}</th>
                    <th className="px-5 py-4">{t.message || 'Thông điệp'}</th>
                    <th className="px-5 py-4">IP Nguồn</th>
                    <th className="px-5 py-4">MITRE</th>
                    <th className="px-5 py-4 text-right">{t.time || 'Thời gian'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recentAlerts.slice(0, 15).map((alert) => (
                    <tr 
                      key={alert.id} 
                      className="transition-all duration-200 cursor-pointer group hover:bg-white/[0.03]"
                      onClick={() => setSelectedDetail({ type: 'alert', data: alert })}
                    >
                      <td className="px-5 py-3">
                        <span className={cn(
                          "text-[10px] font-black px-2.5 py-1 rounded-md inline-block uppercase tracking-wider",
                          alert.severity === 'Critical' || alert.severity === 'High' ? "bg-rose-500/20 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.2)]" :
                          alert.severity === 'Medium' || alert.severity === 'Warning' ? "bg-amber-500/20 text-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.2)]" :
                          "bg-blue-500/20 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.2)]"
                        )}>
                          {alert.severity}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
                        <div className="flex items-center gap-3">
                          <BlockchainBadge proof={alert.blockchainProof || null} theme={theme} compact />
                          <span className="truncate max-w-[250px]">{alert.title || alert.message || alert.alertType || '—'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-[11px] font-mono font-medium text-slate-400 group-hover:text-cyan-400 transition-colors">
                          {alert.sourceIp || '—'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-[10px] px-2 py-1 rounded-md font-mono font-bold bg-[var(--color-brand-purple)]/10 text-purple-400">
                          {alert.mitreTechnique || alert.mitreTactic || '—'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500 font-medium text-right">
                        {formatRelativeCompactTruoc(alert.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center flex-1 flex flex-col items-center justify-center">
              <ShieldCheck size={40} className="mb-4 text-emerald-500/50" />
              <p className="text-slate-400 text-sm font-medium">Hệ thống an toàn, chưa có cảnh báo.</p>
            </div>
          )}
        </motion.div>

        {/* Agent Health */}
        <motion.div variants={itemVariants} className="md:col-span-1 glass-panel rounded-3xl border border-white/5 flex flex-col overflow-hidden">
          <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <h3 className="text-base font-bold flex items-center gap-2 text-white tracking-wide">
              <Cpu size={18} className="text-indigo-400 drop-shadow-[0_0_5px_rgba(99,102,241,0.8)]" />
              Tài nguyên
            </h3>
          </div>
          {agents.length > 0 ? (
            <div className="p-4 space-y-4 max-h-[350px] overflow-y-auto custom-scrollbar">
              {agents.slice(0, 10).map((agent) => (
                <div key={agent.id} className="flex flex-col gap-2 p-3 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-colors cursor-pointer" onClick={() => setActiveTab('agents')}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-2 h-2 rounded-full", agent.status === 'online' ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-slate-600")} />
                      <span className="text-xs font-bold text-white truncate max-w-[120px]">{agent.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">{agent.ip}</span>
                  </div>
                  
                  {/* Mini Progress Bars */}
                  <div className="space-y-1.5 mt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-bold text-slate-500 w-6">CPU</span>
                      <div className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden">
                        <div className={cn("h-full rounded-full transition-all duration-1000", agent.cpu > 80 ? "bg-rose-500" : "bg-indigo-500")} style={{ width: `${agent.cpu}%` }}></div>
                      </div>
                      <span className="text-[9px] font-mono text-slate-400 w-6 text-right">{agent.cpu}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-bold text-slate-500 w-6">RAM</span>
                      <div className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden">
                        <div className={cn("h-full rounded-full transition-all duration-1000", agent.ram > 80 ? "bg-rose-500" : "bg-emerald-500")} style={{ width: `${agent.ram}%` }}></div>
                      </div>
                      <span className="text-[9px] font-mono text-slate-400 w-6 text-right">{agent.ram}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center flex-1 flex flex-col justify-center items-center">
              <Server size={32} className="text-slate-600 opacity-50 mb-3" />
              <p className="text-xs text-slate-500 font-medium">Chưa có agent</p>
            </div>
          )}
        </motion.div>

      </div>
    </motion.div>
  );
});
