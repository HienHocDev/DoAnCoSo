import React, { useEffect, useState } from 'react';
import { Crown, RefreshCw, ArrowUpCircle, Calendar, CheckCircle2, Clock, AlertTriangle, TrendingUp, Shield, Server, Zap, BookOpen, MessageCircle, FileText, ChevronRight, CreditCard, Download, Wifi, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { SubscriptionsApi, PaymentApi, type PaymentHistoryEntry } from '../services/api';
import { formatDateOnlyVi, formatDateTime } from '../utils/dateUtils';

interface MySubscriptionProps { theme: Theme; onUpgrade: () => void; refreshKey?: number; }
interface Subscription { id: string; planName: string; planPrice: number; status: string; startDate: string; endDate: string; daysRemaining: number; maxServers: number; usedServers: number; }

function statusStyle(status: string, dark: boolean) {
  const s = status?.toLowerCase();
  if (s === 'active' || s === 'paid' || s === 'success') return { badge: dark ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-emerald-700 bg-emerald-100 border border-emerald-200', dot: 'bg-emerald-400 shadow-[0_0_8px_#34d399]' };
  if (s === 'expired' || s === 'failed' || s === 'cancelled') return { badge: dark ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' : 'text-rose-700 bg-rose-100 border border-rose-200', dot: 'bg-rose-400 shadow-[0_0_8px_#fb7185]' };
  if (s === 'pending') return { badge: dark ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-amber-700 bg-amber-100 border border-amber-200', dot: 'bg-amber-400 shadow-[0_0_8px_#fbbf24]' };
  if (s === 'trial') return { badge: dark ? 'text-purple-400 bg-purple-500/10 border-purple-500/20' : 'text-purple-700 bg-purple-100 border border-purple-200', dot: 'bg-purple-400 shadow-[0_0_8px_#c084fc]' };
  return { badge: dark ? 'text-slate-400 bg-slate-500/10 border-slate-500/20' : 'text-slate-600 bg-slate-100 border border-slate-200', dot: 'bg-slate-400' };
}

function subStatusLabel(s: string) {
  const m: Record<string, string> = { active: 'Đang hoạt động', expired: 'Hết hạn', pending: 'Chờ xử lý', cancelled: 'Đã hủy', trial: 'Dùng thử' };
  return m[s?.toLowerCase()] ?? s ?? '';
}

function payLabel(s?: string | null) {
  if (!s) return '—';
  const m: Record<string, string> = { success: 'Thành công', paid: 'Thành công', pending: 'Chờ thanh toán', failed: 'Thất bại', cancelled: 'Đã hủy', 'n/a': 'Miễn phí' };
  return m[s.toLowerCase()] ?? s;
}

function sourceBadge(source: string | null | undefined, dark: boolean) {
  if (source === 'subscription') return <span className={cn('inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded border', dark ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-purple-50 text-purple-600 border border-purple-200')}><Wifi size={10} /> Đăng ký</span>;
  return <span className={cn('inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded border', dark ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-600 border border-blue-200')}><CreditCard size={10} /> Thanh toán</span>;
}

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const MySubscription = ({ theme, onUpgrade, refreshKey = 0 }: MySubscriptionProps) => {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [history, setHistory] = useState<PaymentHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const load = () => {
    setLoading(true); setHistoryLoading(true); setHistoryError(null); setSubscription(null); setHistory([]);
    SubscriptionsApi.get().then(r => { if (r.success && r.data) setSubscription(r.data as Subscription); }).finally(() => setLoading(false));
    PaymentApi.getHistory().then(r => { if (r.success && r.data) setHistory(r.data as PaymentHistoryEntry[]); else setHistoryError(r.message || 'Không tải được lịch sử.'); })
      .catch(() => setHistoryError('Lỗi kết nối.')).finally(() => setHistoryLoading(false));
  };

  useEffect(() => { load(); }, [refreshKey]);

  const dark = theme === 'dark';
  const cardClasses = dark ? 'glass-panel rounded-3xl border border-white/5 shadow-inner' : 'bg-white rounded-3xl border border-slate-200 shadow-sm';

  const paidTotal = history.filter(o => ['paid','success','active'].includes(o.status?.toLowerCase())).filter(o => o.source === 'order').reduce((s, o) => s + o.amount, 0);
  const successCount = history.filter(o => ['paid','success','active'].includes(o.status?.toLowerCase())).length;

  const handleExportCsv = () => {
    if (!history.length) return;
    const headers = ['Mã giao dịch', 'Nguồn', 'Gói', 'Số tiền', 'Tiền tệ', 'Phương thức', 'Trạng thái', 'Ngày', 'Thanh toán lúc'];
    const rows = history.map(o => [o.orderId, o.source === 'subscription' ? 'Đăng ký' : 'Thanh toán', o.planName, String(o.amount), o.currency, o.paymentMethod ?? '', payLabel(o.status), formatDateTime(o.createdAt), o.paidAt ? formatDateTime(o.paidAt) : '']);
    const BOM = '\ufeff';
    const csv = [BOM, [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n')].join('');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `lich_su_thanh_toan_${new Date().toISOString().split('T')[0]}.csv`; a.click();
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex justify-between items-end gap-4 flex-col md:flex-row mb-2">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide flex items-center gap-3">
            <Crown size={32} className="text-blue-400" /> Quản Lý Gói Cước
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium tracking-wide">
            Theo dõi trạng thái và lịch sử thanh toán
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT */}
        <div className="xl:col-span-2 space-y-6">
          {/* Current Plan */}
          <motion.div variants={itemVariants} className={cn(cardClasses, "p-8 relative overflow-hidden")}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />
            
            <div className="flex items-start justify-between gap-6 flex-wrap relative z-10">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0 shadow-inner">
                  <Crown size={32} className="text-blue-400 drop-shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
                </div>
                <div>
                  {loading ? (
                    <div className="space-y-2"><div className="h-6 w-40 rounded bg-white/10 animate-pulse" /><div className="h-4 w-24 rounded bg-white/10 animate-pulse" /></div>
                  ) : subscription ? (
                    <>
                      <p className="text-sm font-black uppercase tracking-widest text-slate-400 mb-1">Gói dịch vụ hiện tại</p>
                      <div className="flex items-center gap-3">
                        <p className="text-2xl font-black text-white">{subscription.planName}</p>
                        <span className={cn('inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border', statusStyle(subscription.status, dark).badge)}>
                          <span className={cn('w-2 h-2 rounded-full', statusStyle(subscription.status, dark).dot)} /> {subStatusLabel(subscription.status)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-black uppercase tracking-widest text-slate-400 mb-1">Trạng thái</p>
                      <p className="text-2xl font-black text-white">Chưa đăng ký gói</p>
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-3 shrink-0">
                <button onClick={onUpgrade} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-black uppercase tracking-widest shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all">
                  <ArrowUpCircle size={16} /> Nâng cấp
                </button>
                <button onClick={onUpgrade} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-black uppercase tracking-widest border border-white/5 transition-all">
                  <RefreshCw size={16} /> Gia hạn
                </button>
              </div>
            </div>

            {!loading && subscription && (
              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
                {[
                  { label: 'Ngày bắt đầu', value: formatDateOnlyVi(subscription.startDate), icon: Calendar },
                  { label: 'Ngày hết hạn', value: formatDateOnlyVi(subscription.endDate), icon: Calendar },
                  { label: 'Còn lại', value: `${subscription.daysRemaining} ngày`, cls: subscription.daysRemaining <= 7 ? 'text-rose-400' : subscription.daysRemaining <= 30 ? 'text-amber-400' : 'text-emerald-400', icon: Clock },
                  { label: 'Servers', value: `${subscription.usedServers}/${subscription.maxServers}`, icon: Server },
                ].map((item, i) => (
                  <div key={i} className="bg-black/40 rounded-xl p-4 border border-white/5 shadow-inner">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-1.5"><item.icon size={12} className="text-blue-400" /> {item.label}</p>
                    <p className={cn('text-lg font-black', (item as any).cls || 'text-white')}>{item.value}</p>
                  </div>
                ))}
              </div>
            )}

            <AnimatePresence>
              {!loading && subscription && subscription.daysRemaining <= 7 && subscription.daysRemaining > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-6">
                  <div className="flex items-center gap-3 text-sm text-amber-400 font-bold bg-amber-500/10 border border-amber-500/20 rounded-xl px-5 py-3 shadow-[0_0_15px_rgba(245,158,11,0.1)] relative z-10">
                    <AlertTriangle size={18} className="animate-pulse" /> Gói của bạn sắp hết hạn. Hãy gia hạn ngay để không bị gián đoạn dịch vụ!
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Stats */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: TrendingUp, label: 'Tổng chi tiêu', value: `${paidTotal.toLocaleString('vi-VN')}đ`, color: 'text-blue-400', bg: 'bg-blue-500/20' },
              { icon: CheckCircle2, label: 'Giao dịch thành công', value: `${successCount} lần`, color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
              { icon: CreditCard, label: 'Tổng giao dịch', value: `${history.length} lần`, color: 'text-purple-400', bg: 'bg-purple-500/20' },
            ].map((s, i) => (
              <div key={i} className={cn(cardClasses, "p-6 flex items-center gap-4")}>
                <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-white/10 shadow-inner', s.bg)}>
                  <s.icon size={24} className={cn(s.color, 'drop-shadow-[0_0_8px_currentColor]')} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{s.label}</p>
                  <p className="text-xl font-black text-white truncate">{s.value}</p>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Payment History */}
          <motion.div variants={itemVariants} className={cn(cardClasses, "overflow-hidden flex flex-col")}>
            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/[0.02]">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-300 flex items-center gap-2">
                <FileText size={16} className="text-blue-400" /> Lịch sử thanh toán & Đăng ký
              </h3>
              <div className="flex gap-2">
                <button onClick={load} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-400 transition-all">
                  <RefreshCw size={14} className={historyLoading ? 'animate-spin' : ''} />
                </button>
                <button onClick={handleExportCsv} disabled={history.length === 0} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-[10px] font-black uppercase tracking-widest shadow-[0_0_10px_rgba(59,130,246,0.3)] transition-all">
                  <Download size={14} /> Xuất CSV
                </button>
              </div>
            </div>

            <div className="p-6">
              {historyLoading ? (
                <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-12 rounded-xl bg-white/5 animate-pulse border border-white/5" />)}</div>
              ) : historyError ? (
                <div className="text-center py-12 rounded-2xl border border-rose-500/20 bg-rose-500/5">
                  <AlertTriangle size={24} className="text-rose-400 mx-auto mb-3" />
                  <p className="text-sm font-bold text-rose-400">{historyError}</p>
                  <button onClick={load} className="mt-4 px-4 py-2 rounded-xl bg-rose-500/20 text-rose-400 text-xs font-black uppercase tracking-widest hover:bg-rose-500/30 transition-all">Thử lại</button>
                </div>
              ) : history.length === 0 ? (
                <div className="text-center py-16 rounded-2xl border border-white/5 bg-black/20 border-dashed">
                  <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
                    <Activity size={24} className="text-slate-500" />
                  </div>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Chưa có lịch sử giao dịch</p>
                  <button onClick={onUpgrade} className="px-6 py-2.5 rounded-xl font-black text-sm bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600/30 transition-all">Mua gói ngay</button>
                </div>
              ) : (
                <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-white/10">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] font-black uppercase tracking-widest text-slate-500 border-b border-white/10">
                        <th className="pb-4 px-2">Mã GD</th>
                        <th className="pb-4 px-2">Loại</th>
                        <th className="pb-4 px-2">Gói dịch vụ</th>
                        <th className="pb-4 px-2 text-right">Số tiền</th>
                        <th className="pb-4 px-2 text-center">Trạng thái</th>
                        <th className="pb-4 px-2 text-right">Ngày</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {history.map(o => {
                        const s = statusStyle(o.status, dark);
                        return (
                          <tr key={o.id} className="transition-colors hover:bg-white/[0.02] group">
                            <td className="py-4 px-2 font-mono text-xs text-slate-500 font-bold" title={o.orderId}>{o.orderId.slice(0, 8)}…</td>
                            <td className="py-4 px-2">{sourceBadge(o.source, dark)}</td>
                            <td className="py-4 px-2 font-black text-slate-300">{o.planName}</td>
                            <td className="py-4 px-2 text-right font-black text-white">{o.amount > 0 ? `${o.amount.toLocaleString('vi-VN')}đ` : <span className="text-slate-500 font-normal">—</span>}</td>
                            <td className="py-4 px-2 text-center">
                              <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-transparent', s.badge)}>
                                <span className={cn('w-1.5 h-1.5 rounded-full', s.dot)} /> {payLabel(o.status)}
                              </span>
                            </td>
                            <td className="py-4 px-2 text-right text-[10px] font-mono text-slate-500 font-bold">{formatDateOnlyVi(o.createdAt)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* RIGHT */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <motion.div variants={itemVariants} className={cn(cardClasses, "p-6")}>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-5 flex items-center gap-2">
              <Zap size={14} className="text-blue-400" /> Thao tác nhanh
            </h3>
            <div className="space-y-2">
              {[
                { icon: ArrowUpCircle, label: 'Nâng cấp gói', desc: 'Mở khóa thêm tính năng bảo mật', color: 'text-blue-400', bg: 'bg-blue-500/10' },
                { icon: RefreshCw, label: 'Gia hạn gói', desc: 'Tiếp tục sử dụng dịch vụ không gián đoạn', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                { icon: Shield, label: 'So sánh gói', desc: 'Xem chi tiết tính năng các gói dịch vụ', color: 'text-purple-400', bg: 'bg-purple-500/10' },
                { icon: CreditCard, label: 'Thanh toán', desc: 'Quản lý phương thức thanh toán', color: 'text-amber-400', bg: 'bg-amber-500/10' },
              ].map((item, i) => (
                <button key={i} onClick={onUpgrade} className="w-full flex items-center gap-4 p-3 rounded-2xl bg-black/20 hover:bg-white/5 border border-white/5 transition-all text-left group">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/5 transition-colors', item.bg, 'group-hover:border-white/20')}>
                    <item.icon size={18} className={item.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-slate-200 group-hover:text-white transition-colors">{item.label}</p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5 font-bold">{item.desc}</p>
                  </div>
                  <ChevronRight size={16} className="text-slate-600 group-hover:text-white transition-colors shrink-0" />
                </button>
              ))}
            </div>
          </motion.div>

          {/* Tips */}
          <motion.div variants={itemVariants} className={cn(cardClasses, "p-6")}>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-5 flex items-center gap-2">
              <BookOpen size={14} className="text-blue-400" /> Mẹo & Hỗ trợ
            </h3>
            <div className="space-y-4">
              {[
                { icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10', title: 'Tiết kiệm 20%', desc: 'Chọn thanh toán hàng năm để tiết kiệm đến 20% chi phí.' },
                { icon: BookOpen, color: 'text-blue-400', bg: 'bg-blue-500/10', title: 'Tài liệu Tích hợp', desc: 'Tích hợp TrustIDS vào hệ thống của bạn qua REST API.' },
                { icon: MessageCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', title: 'Hỗ trợ 24/7', desc: 'Liên hệ qua Email hoặc Telegram để được hỗ trợ ưu tiên.' },
              ].map((tip, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/5', tip.bg)}>
                    <tip.icon size={16} className={tip.color} />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-200">{tip.title}</p>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed font-medium">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Current Plan Overview (Sidebar) */}
          <AnimatePresence>
            {!loading && subscription && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={cn(cardClasses, "p-6 relative overflow-hidden bg-gradient-to-br from-blue-900/40 to-purple-900/40 border-blue-500/30")}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-[40px] pointer-events-none" />
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-3 relative z-10">Tổng quan gói</p>
                <p className="text-3xl font-black text-white mb-1 relative z-10 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">{subscription.planName}</p>
                <p className="text-xs font-bold text-slate-400 mb-6 relative z-10">{subscription.daysRemaining} ngày còn lại</p>
                
                <div className="space-y-3 relative z-10">
                  {[
                    `Bảo vệ tối đa ${subscription.maxServers} server`,
                    'Giám sát theo thời gian thực',
                    'Cảnh báo thông minh đa kênh',
                    'Phân tích bằng AI Engine',
                  ].map((f, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-xs font-bold text-slate-300">{f}</span>
                    </div>
                  ))}
                </div>
                
                <button onClick={onUpgrade} className="mt-8 w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all relative z-10 flex justify-center items-center gap-2">
                  Nâng Cấp Ngay <ArrowUpCircle size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default MySubscription;
