import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, CreditCard, Star, Zap, Shield, Server, Users, BarChart3, Crown, ArrowRight, ChevronDown, ChevronUp, RefreshCw, Check, Percent } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { PricingPlansApi } from '../services/api';
import { parsePrice } from './PricingManagement';

interface PlanLimits {
  servers: number | 'unlimited'; users: number | 'unlimited'; storage: string;
  bandwidth: string; apiCalls: number | 'unlimited'; dailyAlerts: number | 'unlimited';
  retention: string; concurrentConnections: number;
}
interface PlanCapabilities {
  realTimeMonitoring: boolean; threatIntelligence: boolean; autoResponse: boolean;
  customRules: boolean; whiteLabel: boolean; prioritySupport: boolean; sla: string;
  backupFrequency: string; teamManagement: boolean; auditLogs: boolean; apiAccess: boolean;
  sso: boolean; customIntegrations: boolean; dedicatedSupport: boolean; slaCredits: boolean;
}
interface Plan {
  id: string; name: string; description?: string; price: string; originalPrice?: string;
  billingPeriod: string; isActive: boolean; isPopular: boolean; isEnterprise: boolean;
  isTrial: boolean; features: string[]; limits: PlanLimits; capabilities: PlanCapabilities;
}

interface BillingProps {
  theme: Theme; t: any; plans: Plan[]; setPlans?: (plans: Plan[]) => void;
  currentPlanName?: string; onSelectPlan?: (plan: Plan) => void; onNavigateToPricing?: () => void;
}

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const Billing = ({ theme, t, plans, setPlans, currentPlanName, onSelectPlan, onNavigateToPricing }: BillingProps) => {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [plansLoading, setPlansLoading] = useState(false);

  useEffect(() => {
    if (!setPlans || plans.length > 0) return;
    let cancelled = false; setPlansLoading(true);
    (async () => {
      try { const res = await PricingPlansApi.getAll(); if (!cancelled && res.success && res.data?.length) setPlans(res.data as Plan[]); } 
      finally { if (!cancelled) setPlansLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [plans.length, setPlans]);

  const handleSelectPlan = async (plan: Plan) => {
    if (loading) return;
    setSelectedPlan(plan.id); setLoading(true);
    try {
      if (onSelectPlan) onSelectPlan({ ...plan, billingPeriod: billingCycle });
      else alert(`Đang chuyển đến trang thanh toán cho gói "${plan.name}"...`);
    } catch (error) { alert('Có lỗi xảy ra. Vui lòng thử lại.'); } 
    finally { setLoading(false); setSelectedPlan(null); }
  };

  const activePlans = plans.filter(p => p.isActive !== false);

  if (plansLoading && activePlans.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[320px] gap-4">
        <RefreshCw className={cn('h-10 w-10 animate-spin', theme === 'dark' ? 'text-blue-400' : 'text-blue-600')} />
        <p className={cn('text-[10px] font-black uppercase tracking-widest', theme === 'dark' ? 'text-slate-400' : 'text-slate-600')}>Đang tải danh sách gói...</p>
      </div>
    );
  }

  if (!plansLoading && activePlans.length === 0) {
    return (
      <div className={cn('glass-panel rounded-3xl border p-12 text-center', theme === 'dark' ? 'border-white/5' : 'border-slate-200')}>
        <p className={cn('text-sm font-bold', theme === 'dark' ? 'text-slate-400' : 'text-slate-600')}>Chưa có gói dịch vụ nào hoặc không tải được dữ liệu.</p>
      </div>
    );
  }

  const getYearlyPrice = (monthlyPrice: string) => {
    const price = parsePrice(monthlyPrice);
    return (price * 12 * 0.8).toLocaleString();
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-10 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Header */}
      <motion.div variants={itemVariants} className="text-center space-y-5">
        <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-tight">
          Nâng Tầm An Ninh Doanh Nghiệp
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base font-medium">
          Giải pháp TrustIDS cho mọi quy mô doanh nghiệp. Chọn gói dịch vụ phù hợp để bảo vệ tài sản số của bạn.
        </p>
        
        {/* Toggle */}
        <div className="inline-flex items-center p-1.5 rounded-2xl bg-black/40 border border-white/5 shadow-inner mt-8">
          <button onClick={() => setBillingCycle('monthly')}
            className={cn("px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all", billingCycle === 'monthly' ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]" : "text-slate-400 hover:text-white")}>
            Hàng tháng
          </button>
          <button onClick={() => setBillingCycle('yearly')}
            className={cn("relative px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all", billingCycle === 'yearly' ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]" : "text-slate-400 hover:text-white")}>
            Hàng năm
            <span className="absolute -top-3 -right-3 flex items-center justify-center bg-green-500 text-white text-[10px] font-black px-2 py-1 rounded-lg border border-green-400 shadow-[0_0_10px_rgba(34,197,94,0.5)]">
              -20% <Percent size={10} className="ml-0.5" />
            </span>
          </button>
        </div>
      </motion.div>

      {/* Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {activePlans.map((plan) => {
          const displayPrice = billingCycle === 'yearly' ? getYearlyPrice(plan.price) : plan.price;
          const isCurrentPlan = currentPlanName === plan.name;
          const isSelected = selectedPlan === plan.id;
          return (
            <div key={plan.id} className={cn("glass-panel relative rounded-3xl border transition-all duration-300 flex flex-col",
                plan.isPopular ? "border-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.2)] lg:scale-105 z-10"
                  : isCurrentPlan ? "border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.2)]"
                  : "border-white/5",
                isSelected && "ring-2 ring-blue-500/50 ring-offset-2 ring-offset-slate-900"
              )}>
              
              {plan.isPopular && <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-center py-2 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 rounded-t-3xl"><Star size={12} className="fill-current" /> Phổ biến nhất</div>}
              {isCurrentPlan && <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-emerald-600 to-green-600 text-white text-center py-2 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 rounded-t-3xl"><CheckCircle2 size={12} /> Gói hiện tại</div>}
              {plan.isTrial && !isCurrentPlan && <div className="absolute top-0 left-0 right-0 bg-amber-600 text-white text-center py-2 text-[10px] font-black uppercase tracking-widest rounded-t-3xl">Dùng thử 14 ngày</div>}

              <div className={cn("p-8 flex-1 flex flex-col", (plan.isPopular || isCurrentPlan || plan.isTrial) ? "pt-12" : "")}>
                <div className="flex items-center gap-4 mb-6">
                  <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner border border-white/10",
                    plan.isEnterprise ? "bg-purple-500/20 text-purple-400" : plan.isPopular ? "bg-blue-500/20 text-blue-400" : "bg-white/5 text-slate-300"
                  )}>
                    {plan.isEnterprise ? <Crown size={28} /> : plan.isPopular ? <Zap size={28} /> : <CreditCard size={28} />}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white">{plan.name}</h3>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{plan.billingPeriod}</p>
                  </div>
                </div>

                <div className="mb-8 flex-1">
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-4xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{parsePrice(displayPrice).toLocaleString()}</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">VND</span>
                  </div>
                  {billingCycle === 'yearly' && <p className="text-xs text-emerald-400 font-bold mb-1">{parsePrice(plan.price).toLocaleString()}đ x 12 tháng</p>}
                  {plan.originalPrice && parsePrice(plan.originalPrice) > parsePrice(plan.price) && <p className="text-sm text-slate-500 line-through font-bold">{parsePrice(plan.originalPrice).toLocaleString()}đ</p>}
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { icon: <Server size={14} />, label: 'Servers', val: plan.limits?.servers || '1' },
                    { icon: <Users size={14} />, label: 'Users', val: plan.limits?.users || '1' },
                    { icon: <BarChart3 size={14} />, label: 'Storage', val: plan.limits?.storage || '1 GB' },
                    { icon: <Shield size={14} />, label: 'SLA', val: plan.capabilities?.sla || '99%' }
                  ].map((it, idx) => (
                    <div key={idx} className="bg-black/40 rounded-xl p-3 border border-white/5 shadow-inner">
                      <div className="flex items-center gap-1.5 mb-1.5 opacity-60">
                        {it.icon} <span className="text-[9px] font-black uppercase tracking-widest">{it.label}</span>
                      </div>
                      <p className="font-black text-white text-sm">{it.val}</p>
                    </div>
                  ))}
                </div>

                <button onClick={() => setExpandedPlan(expandedPlan === plan.id ? null : plan.id)} className="w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2 border border-white/5 mb-6">
                  {expandedPlan === plan.id ? <><ChevronUp size={14} /> Thu gọn tính năng</> : <><ChevronDown size={14} /> Mở rộng tính năng</>}
                </button>

                <AnimatePresence>
                  {expandedPlan === plan.id && plan.capabilities && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-6">
                      <div className="pt-4 border-t border-white/10 space-y-3">
                        {[
                          { key: 'realTimeMonitoring', label: 'Real-time Monitoring' }, { key: 'threatIntelligence', label: 'Threat Intelligence' },
                          { key: 'autoResponse', label: 'Auto Response' }, { key: 'customRules', label: 'Custom Rules' },
                          { key: 'whiteLabel', label: 'White Label' }, { key: 'prioritySupport', label: 'Priority Support' },
                          { key: 'apiAccess', label: 'API Access' }, { key: 'sso', label: 'SSO' },
                        ].map(item => {
                          const hasFeature = plan.capabilities[item.key as keyof PlanCapabilities];
                          return (
                            <div key={item.key} className="flex items-center gap-3">
                              <div className={cn("w-5 h-5 rounded-full flex items-center justify-center border", hasFeature ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400" : "bg-white/5 border-white/10 text-slate-600")}>
                                {hasFeature ? <Check size={12} strokeWidth={3} /> : <XCircle size={12} />}
                              </div>
                              <span className={cn("text-xs font-bold", hasFeature ? "text-slate-300" : "text-slate-600")}>{item.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button onClick={() => handleSelectPlan(plan)} disabled={loading || isCurrentPlan}
                  className={cn("w-full py-3.5 rounded-xl font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-2 mt-auto",
                    isCurrentPlan ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default"
                      : plan.isPopular ? "bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]"
                      : "bg-white/10 hover:bg-white/20 text-white border border-white/5",
                    loading && isSelected && "opacity-50"
                  )}>
                  {loading && isSelected ? <RefreshCw size={16} className="animate-spin" /> : isCurrentPlan ? <><Check size={16} /> Đang sử dụng</> : <>{plan.isEnterprise ? 'Liên hệ' : 'Đăng Ký Ngay'} <ArrowRight size={16} /></>}
                </button>
              </div>
            </div>
          );
        })}
      </motion.div>

      {onNavigateToPricing && (
        <motion.div variants={itemVariants} className="text-center">
          <button onClick={onNavigateToPricing} className="text-blue-400 hover:text-blue-300 text-xs font-black uppercase tracking-widest underline underline-offset-4 decoration-blue-500/30 transition-colors">
            Xem so sánh chi tiết tính năng
          </button>
        </motion.div>
      )}

      {/* Trust Badges */}
      <motion.div variants={itemVariants} className="max-w-4xl mx-auto glass-panel rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-8 border border-white/5">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Shield size={32} className="text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          </div>
          <div>
            <h4 className="font-black text-white text-lg">Thanh toán An Toàn Tuyệt Đối</h4>
            <p className="text-xs text-slate-400 font-medium mt-1">Mã hóa 256-bit, hỗ trợ VNPay, thẻ tín dụng và chuyển khoản</p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {[
            { text: 'Kích hoạt ngay lập tức' },
            { text: 'Nâng cấp/hủy bất kỳ lúc nào' },
            { text: 'Hoàn tiền trong 30 ngày' }
          ].map((b, i) => (
            <div key={i} className="flex items-center gap-3 text-sm text-slate-300 font-bold">
              <CheckCircle2 size={18} className="text-emerald-400" /> {b.text}
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Billing;
