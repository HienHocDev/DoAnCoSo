import React, { useState, useEffect, useCallback } from 'react';
import { 
  CreditCard, Save, Plus, Trash2, Edit2, Check, X, Star, Zap, Shield, 
  Server, Users, Bell, Activity, BarChart3, Crown, ArrowRight, Settings,
  ToggleLeft, ToggleRight, Copy, TrendingUp, DollarSign, Clock,
  CheckCircle2, XCircle, Download, FileText, Receipt,
  ChevronDown, ChevronUp, RefreshCw, AlertCircle, ZapOff,
  PieChart, Layers, Package, Calculator, Tag, Gift,
  ArrowUpRight, Mail, Eye, EyeOff, Search, Filter, SortAsc
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { SubscriptionsApi, PaymentApi, PricingPlansApi } from '../services/api';
import { formatDateOnlyVi } from '../utils/dateUtils';

export const parsePrice = (priceStr: string | number): number => {
  if (typeof priceStr === 'number') return priceStr;
  return parseInt(priceStr.replace(/[^0-9]/g, '') || '0');
};

interface PricingManagementProps {
  theme: Theme;
  t: any;
  plans: any[];
  setPlans: (plans: any[]) => void;
}

interface Subscription {
  id: string; tenantId: string; planName: string; planId: string; planPrice: number;
  billingCycle: 'monthly' | 'yearly'; maxServers: number; usedServers: number;
  maxUsers: number; usedUsers: number; status: 'active' | 'trial' | 'expired' | 'cancelled';
  startDate: string; endDate: string; daysRemaining: number; autoRenew: boolean; paymentMethod: string;
}

interface PaymentRecord {
  id: string; orderId: string; amount: number; status: 'completed' | 'pending' | 'failed' | 'refunded';
  method: string; date: string; invoiceUrl: string; planName: string;
}

interface PlanFormData {
  id: string; name: string; description: string; price: string; originalPrice: string;
  billingPeriod: string; isActive: boolean; isPopular: boolean; isEnterprise: boolean; isTrial: boolean;
  features: string[];
  limits: { servers: number | 'unlimited'; users: number | 'unlimited'; storage: string; bandwidth: string; apiCalls: number | 'unlimited'; dailyAlerts: number | 'unlimited'; retention: string; concurrentConnections: number; };
  capabilities: { realTimeMonitoring: boolean; threatIntelligence: boolean; autoResponse: boolean; customRules: boolean; whiteLabel: boolean; prioritySupport: boolean; sla: string; backupFrequency: string; teamManagement: boolean; auditLogs: boolean; apiAccess: boolean; sso: boolean; customIntegrations: boolean; dedicatedSupport: boolean; slaCredits: boolean; };
  color: string; badge: string;
}

const getDefaultPlanForm = (): PlanFormData => ({
  id: '', name: '', description: '', price: '0', originalPrice: '', billingPeriod: 'monthly',
  isActive: true, isPopular: false, isEnterprise: false, isTrial: false, features: [],
  limits: { servers: 1, users: 1, storage: '1 GB', bandwidth: '100 GB', apiCalls: 1000, dailyAlerts: 100, retention: '7 days', concurrentConnections: 10 },
  capabilities: { realTimeMonitoring: true, threatIntelligence: false, autoResponse: false, customRules: false, whiteLabel: false, prioritySupport: false, sla: '99%', backupFrequency: 'Daily', teamManagement: false, auditLogs: true, apiAccess: true, sso: false, customIntegrations: false, dedicatedSupport: false, slaCredits: false },
  color: 'blue', badge: '',
});

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const PricingManagement = ({ theme, t, plans, setPlans }: PricingManagementProps) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'plans' | 'subscriptions' | 'payments' | 'analytics'>('overview');
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanFormData | null>(null);

  const [compareMode, setCompareMode] = useState(false);
  const [selectedComparePlans, setSelectedComparePlans] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'servers'>('name');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'hidden'>('all');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const plansRes = await PricingPlansApi.getAll();
      if (plansRes.success && plansRes.data) setPlans(plansRes.data as any[]);
      
      const subRes = await SubscriptionsApi.get();
      if (subRes.success && subRes.data) setCurrentSubscription(subRes.data as any);
      
      setPaymentHistory([
        { id: '1', orderId: 'ORD-20240115-ABC123', amount: 299000, status: 'completed', method: 'VNPay', date: '2024-01-15', invoiceUrl: '#', planName: 'Standard' },
        { id: '2', orderId: 'ORD-20231215-DEF456', amount: 299000, status: 'completed', method: 'VNPay', date: '2023-12-15', invoiceUrl: '#', planName: 'Standard' },
        { id: '3', orderId: 'ORD-20231115-GHI789', amount: 199000, status: 'completed', method: 'VNPay', date: '2023-11-15', invoiceUrl: '#', planName: 'Basic' },
      ]);
    } catch (e) { console.log('No subscription data'); }
    setLoading(false);
  };

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const planToDto = (plan: PlanFormData) => ({
    name: plan.name, description: plan.description, price: parsePrice(plan.price),
    originalPrice: plan.originalPrice ? parsePrice(plan.originalPrice) : undefined,
    billingPeriod: plan.billingPeriod, isActive: plan.isActive, isPopular: plan.isPopular,
    isEnterprise: plan.isEnterprise, isTrial: plan.isTrial, features: plan.features,
    limits: {
      servers: plan.limits.servers === 'unlimited' ? 999999 : plan.limits.servers,
      users: plan.limits.users === 'unlimited' ? 999999 : plan.limits.users,
      storage: plan.limits.storage, bandwidth: plan.limits.bandwidth,
      apiCalls: plan.limits.apiCalls === 'unlimited' ? 999999 : plan.limits.apiCalls,
      dailyAlerts: plan.limits.dailyAlerts, retention: plan.limits.retention,
      concurrentConnections: plan.limits.concurrentConnections,
    },
    capabilities: plan.capabilities,
  });

  const handleAddPlan = async (planData: PlanFormData) => {
    try {
      const res = await PricingPlansApi.create(planToDto(planData));
      if (res.success && res.data) {
        setPlans([...plans, res.data as any]);
        setIsAddModalOpen(false); showToast(`Đã thêm gói "${planData.name}"!`, 'success');
      }
    } catch (e) { showToast('Lỗi khi thêm gói!', 'error'); }
  };

  const handleUpdatePlan = async (planData: PlanFormData) => {
    try {
      const res = await PricingPlansApi.update(planData.id, planToDto(planData));
      if (res.success && res.data) {
        setPlans(plans.map(p => p.id === planData.id ? res.data as any : p));
        setIsEditModalOpen(false); setEditingPlan(null); showToast(`Đã cập nhật gói "${planData.name}"!`, 'success');
      }
    } catch (e) { showToast('Lỗi khi cập nhật gói!', 'error'); }
  };

  const handleDeletePlan = async (planId: string) => {
    const plan = plans.find(p => p.id === planId);
    if (confirm(`Bạn có chắc muốn xóa gói "${plan?.name}"?`)) {
      try {
        const res = await PricingPlansApi.delete(planId);
        if (res.success) { setPlans(plans.filter(p => p.id !== planId)); showToast(`Đã xóa gói!`, 'success'); }
      } catch (e) { showToast('Lỗi khi xóa gói!', 'error'); }
    }
  };

  const handleDuplicatePlan = async (planId: string) => {
    try {
      const res = await PricingPlansApi.duplicate(planId);
      if (res.success && res.data) { setPlans([...plans, res.data as any]); showToast(`Đã tạo bản sao!`, 'success'); }
    } catch (e) { showToast('Lỗi khi nhân bản!', 'error'); }
  };

  const handleToggleActive = async (planId: string) => {
    try {
      const res = await PricingPlansApi.toggleActive(planId);
      if (res.success && res.data) setPlans(plans.map(p => p.id === planId ? res.data as any : p));
    } catch (e) { showToast('Lỗi khi thay đổi trạng thái!', 'error'); }
  };

  const handleTogglePopular = async (planId: string) => {
    try {
      const res = await PricingPlansApi.togglePopular(planId);
      if (res.success && res.data) {
        const plansRes = await PricingPlansApi.getAll();
        if (plansRes.success && plansRes.data) setPlans(plansRes.data as any[]);
      }
    } catch (e) { showToast('Lỗi khi thay đổi trạng thái!', 'error'); }
  };

  const filteredPlans = plans
    .filter(p => filterStatus === 'active' ? p.isActive !== false : filterStatus === 'hidden' ? p.isActive === false : true)
    .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.description?.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => sortBy === 'name' ? a.name.localeCompare(b.name) : sortBy === 'price' ? parsePrice(a.price) - parsePrice(b.price) : sortBy === 'servers' ? ((a.limits?.servers as number) || 0) - ((b.limits?.servers as number) || 0) : 0);

  const dark = theme === 'dark';
  const cardClasses = dark ? 'glass-panel rounded-3xl border border-white/5 shadow-inner' : 'bg-white rounded-3xl border border-slate-200 shadow-sm';

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 relative">
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={cn("fixed top-4 right-4 z-50 px-6 py-3 rounded-2xl shadow-[0_0_20px_rgba(0,0,0,0.3)] flex items-center gap-3 font-bold text-sm", toast.type === 'success' ? "bg-emerald-600 text-white border border-emerald-500/50" : "bg-rose-600 text-white border border-rose-500/50")}>
            {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />} {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-2">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide flex items-center gap-3">
            <Package size={32} className="text-blue-400" /> Quản Lý Giá & Subscription
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium tracking-wide">Quản lý gói dịch vụ, đăng ký, thanh toán và báo cáo doanh thu</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => setCompareMode(!compareMode)} className={cn("px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-inner", compareMode ? "bg-blue-600 text-white border border-blue-500/50 shadow-[0_0_15px_rgba(37,99,235,0.3)]" : dark ? "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10" : "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200")}>
            <Layers size={14} /> So sánh
          </button>
          <button onClick={() => setIsAddModalOpen(true)} className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)]">
            <Plus size={14} /> Thêm gói mới
          </button>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className={cn("flex gap-2 p-1.5 rounded-2xl overflow-x-auto", dark ? "glass-panel bg-black/40 border border-white/5 shadow-inner" : "bg-white border border-slate-200")}>
        {[
          { id: 'overview', label: 'Tổng quan', icon: PieChart }, { id: 'plans', label: 'Gói dịch vụ', icon: Package },
          { id: 'subscriptions', label: 'Subscriptions', icon: Server }, { id: 'payments', label: 'Thanh toán', icon: Receipt },
          { id: 'analytics', label: 'Phân tích', icon: BarChart3 },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveSection(tab.id as any)} className={cn("flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all whitespace-nowrap", activeSection === tab.id ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]" : dark ? "text-slate-400 hover:text-white hover:bg-white/5" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100")}>
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </motion.div>

      <motion.div variants={itemVariants} className="mt-4">
        {activeSection === 'overview' && <OverviewSection theme={theme} plans={plans} subscription={currentSubscription} onNavigate={setActiveSection} />}
        {activeSection === 'plans' && <PlansSection theme={theme} plans={filteredPlans} allPlansCount={plans.length} compareMode={compareMode} selectedComparePlans={selectedComparePlans} searchTerm={searchTerm} sortBy={sortBy} filterStatus={filterStatus} onSearchChange={setSearchTerm} onSortChange={setSortBy} onFilterChange={setFilterStatus} onOpenAdd={() => setIsAddModalOpen(true)} onOpenEdit={(plan) => { setEditingPlan({ ...getDefaultPlanForm(), ...plan, features: plan.features || [] }); setIsEditModalOpen(true); }} onDelete={handleDeletePlan} onDuplicate={handleDuplicatePlan} onToggleActive={handleToggleActive} onTogglePopular={handleTogglePopular} onToggleCompare={(id) => { if (selectedComparePlans.includes(id)) setSelectedComparePlans(selectedComparePlans.filter(p => p !== id)); else if (selectedComparePlans.length < 3) setSelectedComparePlans([...selectedComparePlans, id]); }} />}
        {activeSection === 'subscriptions' && <SubscriptionsSection theme={theme} subscription={currentSubscription} plans={plans} loading={loading} onRefresh={fetchData} onNavigate={setActiveSection} />}
        {activeSection === 'payments' && <PaymentsSection theme={theme} paymentHistory={paymentHistory} loading={loading} />}
        {activeSection === 'analytics' && <AnalyticsSection theme={theme} plans={plans} subscription={currentSubscription} />}
      </motion.div>

      {isAddModalOpen && <PlanFormModal theme={theme} mode="add" initialData={getDefaultPlanForm()} onSave={handleAddPlan} onClose={() => setIsAddModalOpen(false)} />}
      {isEditModalOpen && editingPlan && <PlanFormModal theme={theme} mode="edit" initialData={editingPlan} onSave={handleUpdatePlan} onClose={() => { setIsEditModalOpen(false); setEditingPlan(null); }} />}
    </motion.div>
  );
};

// ==================== SECTIONS ====================
const OverviewSection = ({ theme, plans, subscription, onNavigate }: { theme: Theme; plans: any[]; subscription: Subscription | null; onNavigate: (section: any) => void; }) => {
  const dark = theme === 'dark';
  const cardClasses = dark ? 'glass-panel rounded-3xl border border-white/5 shadow-inner' : 'bg-white rounded-3xl border border-slate-200 shadow-sm';
  const stats = [
    { label: 'Tổng gói dịch vụ', value: plans.length, icon: Package, color: 'blue', bg: 'bg-blue-500/20', text: 'text-blue-400' },
    { label: 'Gói đang dùng', value: subscription ? 1 : 0, icon: CheckCircle2, color: 'emerald', bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
    { label: 'Ngày còn lại', value: subscription?.daysRemaining || 0, icon: Clock, color: 'amber', bg: 'bg-amber-500/20', text: 'text-amber-400' },
    { label: 'Giá trị trung bình', value: plans.length ? Math.round(plans.reduce((s, p) => s + parsePrice(p.price), 0) / plans.length).toLocaleString() : 0, icon: TrendingUp, color: 'purple', bg: 'bg-purple-500/20', text: 'text-purple-400', suffix: 'đ' },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.button key={i} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => onNavigate(i === 0 ? 'plans' : i === 1 ? 'subscriptions' : 'analytics')} className={cn(cardClasses, "p-6 text-left relative overflow-hidden group")}>
            <div className={cn("absolute top-0 right-0 w-32 h-32 rounded-full blur-[50px] opacity-20 pointer-events-none transition-opacity group-hover:opacity-40", stat.bg)} />
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border shadow-inner", stat.bg, dark ? "border-white/10" : "border-slate-200")}>
                <stat.icon size={24} className={stat.text} />
              </div>
              {stat.color === 'emerald' && <ArrowUpRight size={20} className="text-emerald-400 drop-shadow-[0_0_8px_#34d399]" />}
            </div>
            <p className={cn("text-3xl font-black mb-1 relative z-10", dark ? "text-white" : "text-slate-900")}>
              {stat.value}{stat.suffix && <span className="text-lg font-bold text-slate-500 ml-1">{stat.suffix}</span>}
            </p>
            <p className="text-[11px] font-black uppercase tracking-widest text-slate-500 relative z-10">{stat.label}</p>
          </motion.button>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {subscription && (
          <div className={cn(cardClasses, "p-8 relative overflow-hidden bg-gradient-to-br from-blue-900/40 to-indigo-900/40 border-blue-500/20")}>
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/20 rounded-full blur-[60px] pointer-events-none" />
            <div className="flex justify-between items-start mb-8 relative z-10">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-3"><Crown size={24} className="text-amber-400" /> Subscription Hiện Tại</h3>
                <p className="text-xs font-bold text-blue-300 mt-1 uppercase tracking-widest">Đang được bảo vệ</p>
              </div>
              <span className={cn("px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-inner border border-transparent", subscription.status === 'active' ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-amber-500/20 text-amber-400 border-amber-500/30")}>
                {subscription.status}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-8 relative z-10">
              {[{ l: 'Gói Dịch Vụ', v: subscription.planName }, { l: 'Chu Kỳ', v: subscription.billingCycle === 'monthly' ? 'Hàng tháng' : 'Hàng năm' }, { l: 'Servers', v: `${subscription.usedServers}/${subscription.maxServers}` }, { l: 'Ngày Còn Lại', v: subscription.daysRemaining }].map((x, idx) => (
                <div key={idx} className="bg-black/40 rounded-xl p-4 border border-white/5 shadow-inner">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{x.l}</p>
                  <p className="text-lg font-black text-white">{x.v}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-4 relative z-10">
              <button onClick={() => onNavigate('subscriptions')} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-[0_0_15px_rgba(37,99,235,0.3)] transition-all">Quản lý</button>
              <button onClick={() => onNavigate('plans')} className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-all">Đổi gói</button>
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Package, label: 'Quản lý Gói', desc: 'Sửa, xóa plans', section: 'plans', c: 'blue' },
            { icon: Receipt, label: 'Thanh toán', desc: 'Lịch sử giao dịch', section: 'payments', c: 'emerald' },
            { icon: Calculator, label: 'Phân tích', desc: 'Báo cáo doanh thu', section: 'analytics', c: 'purple' },
            { icon: Tag, label: 'Mã giảm giá', desc: 'Khuyến mãi & ưu đãi', section: 'overview', c: 'amber' },
          ].map((action, i) => (
            <button key={i} onClick={() => onNavigate(action.section as any)} className={cn(cardClasses, "p-6 text-left hover:bg-white/5 transition-all group")}>
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 border border-white/5 shadow-inner transition-colors", action.c === 'blue' ? "bg-blue-500/20 text-blue-400 group-hover:bg-blue-500/30" : action.c === 'emerald' ? "bg-emerald-500/20 text-emerald-400 group-hover:bg-emerald-500/30" : action.c === 'purple' ? "bg-purple-500/20 text-purple-400 group-hover:bg-purple-500/30" : "bg-amber-500/20 text-amber-400 group-hover:bg-amber-500/30")}>
                <action.icon size={22} className="drop-shadow-[0_0_8px_currentColor]" />
              </div>
              <p className={cn("text-sm font-black mb-1", dark ? "text-white" : "text-slate-900")}>{action.label}</p>
              <p className="text-[11px] font-bold text-slate-500">{action.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const PlansSection = ({ theme, plans, allPlansCount, compareMode, selectedComparePlans, searchTerm, sortBy, filterStatus, onSearchChange, onSortChange, onFilterChange, onOpenAdd, onOpenEdit, onDelete, onDuplicate, onToggleActive, onTogglePopular, onToggleCompare }: any) => {
  const dark = theme === 'dark';
  const cardClasses = dark ? 'glass-panel rounded-3xl border border-white/5 shadow-inner' : 'bg-white rounded-3xl border border-slate-200 shadow-sm';
  const [activeView, setActiveView] = useState<'grid' | 'list'>('grid');
  
  return (
    <div className="space-y-6">
      <div className={cn(cardClasses, "p-4 flex flex-wrap gap-4 items-center justify-between")}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-black/20 border border-white/5 w-64 focus-within:border-blue-500/50 transition-colors shadow-inner">
            <Search size={16} className="text-slate-400" />
            <input type="text" value={searchTerm} onChange={(e) => onSearchChange(e.target.value)} placeholder="Tìm kiếm gói..." className="bg-transparent outline-none text-sm font-bold text-white placeholder-slate-500 w-full" />
          </div>
          <select value={sortBy} onChange={(e) => onSortChange(e.target.value)} className="px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-black/20 text-slate-300 border border-white/5 outline-none focus:border-blue-500/50 shadow-inner appearance-none cursor-pointer">
            <option value="name">Tên</option><option value="price">Giá</option><option value="servers">Servers</option>
          </select>
          <select value={filterStatus} onChange={(e) => onFilterChange(e.target.value)} className="px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-black/20 text-slate-300 border border-white/5 outline-none focus:border-blue-500/50 shadow-inner appearance-none cursor-pointer">
            <option value="all">Tất cả ({allPlansCount})</option><option value="active">Hoạt động ({plans.filter((p:any) => p.isActive !== false).length})</option><option value="hidden">Đã ẩn</option>
          </select>
        </div>
        <div className="flex items-center gap-2 bg-black/20 p-1 rounded-xl border border-white/5 shadow-inner">
          <button onClick={() => setActiveView('grid')} className={cn("p-2 rounded-lg transition-all", activeView === 'grid' ? "bg-blue-600 text-white shadow-[0_0_10px_rgba(37,99,235,0.3)]" : "text-slate-400 hover:text-white")}><Package size={16} /></button>
          <button onClick={() => setActiveView('list')} className={cn("p-2 rounded-lg transition-all", activeView === 'list' ? "bg-blue-600 text-white shadow-[0_0_10px_rgba(37,99,235,0.3)]" : "text-slate-400 hover:text-white")}><Layers size={16} /></button>
        </div>
      </div>

      {activeView === 'grid' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {plans.map((plan: any) => (
            <motion.div key={plan.id} variants={itemVariants} className={cn(cardClasses, "overflow-hidden flex flex-col relative", plan.isPopular && "border-blue-500/50 shadow-[0_0_20px_rgba(37,99,235,0.15)]", plan.isActive === false && "opacity-60")}>
              {plan.isPopular && <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-[40px] pointer-events-none" />}
              {plan.isPopular && <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-black uppercase tracking-widest text-center py-2 flex justify-center items-center gap-2 shadow-inner"><Star size={12} className="fill-current" /> Phổ biến nhất</div>}
              {plan.isActive === false && <div className="bg-slate-800 text-slate-400 text-[10px] font-black uppercase tracking-widest text-center py-2 shadow-inner">Đã ẩn</div>}
              
              <div className="p-8 flex-1 flex flex-col relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner border", plan.isEnterprise ? "bg-purple-500/20 border-purple-500/30 text-purple-400" : plan.isPopular ? "bg-blue-500/20 border-blue-500/30 text-blue-400" : "bg-white/5 border-white/10 text-slate-400")}>
                      <CreditCard size={28} className="drop-shadow-[0_0_8px_currentColor]" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-white">{plan.name}</h3>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">{plan.billingPeriod || 'monthly'}</p>
                    </div>
                  </div>
                  {compareMode ? (
                    <button onClick={() => onToggleCompare(plan.id)} className={cn("p-2.5 rounded-xl border transition-all", selectedComparePlans.includes(plan.id) ? "bg-blue-600 text-white border-blue-500/50 shadow-[0_0_10px_rgba(37,99,235,0.3)]" : "bg-black/20 text-slate-400 border-white/5 hover:bg-white/5 hover:text-white")}>
                      {selectedComparePlans.includes(plan.id) ? <Check size={18} /> : <Plus size={18} />}
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button onClick={() => onOpenEdit(plan)} className="p-2 rounded-xl bg-black/20 border border-white/5 text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/30 transition-all"><Edit2 size={16} /></button>
                      <button onClick={() => onDuplicate(plan.id)} className="p-2 rounded-xl bg-black/20 border border-white/5 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/30 transition-all"><Copy size={16} /></button>
                      <button onClick={() => onDelete(plan.id)} className="p-2 rounded-xl bg-black/20 border border-white/5 text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/30 transition-all"><Trash2 size={16} /></button>
                    </div>
                  )}
                </div>
                
                <div className="mb-8">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">{parsePrice(plan.price).toLocaleString()}</span>
                    <span className="text-sm font-bold text-slate-400">VND</span>
                  </div>
                  {plan.originalPrice && <p className="text-xs font-bold text-slate-500 line-through mt-1">{parsePrice(plan.originalPrice).toLocaleString()} VND</p>}
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-8">
                  {[{ l: 'Servers', v: plan.limits?.servers || '1' }, { l: 'Users', v: plan.limits?.users || '1' }, { l: 'Storage', v: plan.limits?.storage || '1 GB' }, { l: 'API', v: plan.limits?.apiCalls || '1K' }].map((x, idx) => (
                    <div key={idx} className="bg-black/40 rounded-xl p-3 border border-white/5 shadow-inner">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{x.l}</p>
                      <p className="text-base font-black text-white">{x.v}</p>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 mt-auto pt-6 border-t border-white/10">
                  <button onClick={() => onTogglePopular(plan.id)} className={cn("flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 border transition-all", plan.isPopular ? "bg-amber-500/20 text-amber-400 border-amber-500/30 shadow-inner" : "bg-black/20 text-slate-400 border-white/5 hover:bg-white/5 hover:text-white")}>
                    <Star size={14} className={plan.isPopular ? "fill-current" : ""} /> {plan.isPopular ? 'Đang nổi bật' : 'Nổi bật'}
                  </button>
                  <button onClick={() => onToggleActive(plan.id)} className={cn("flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 border transition-all", plan.isActive === false ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-inner" : "bg-black/20 text-slate-400 border-white/5 hover:bg-white/5 hover:text-white")}>
                    {plan.isActive === false ? <CheckCircle2 size={14} /> : <EyeOff size={14} />} {plan.isActive === false ? 'Kích hoạt' : 'Ẩn gói'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
          <motion.button variants={itemVariants} onClick={onOpenAdd} className={cn("min-h-[400px] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-4 transition-all group", dark ? "border-slate-700 hover:border-blue-500/50 hover:bg-blue-500/5" : "border-slate-300 hover:border-blue-500")}>
            <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:border-blue-500/30 transition-colors shadow-inner">
              <Plus size={36} className="text-slate-500 group-hover:text-blue-400 transition-colors" />
            </div>
            <span className="font-black text-sm uppercase tracking-widest text-slate-500 group-hover:text-blue-400 transition-colors">Thêm Gói Mới</span>
          </motion.button>
        </div>
      ) : (
        <div className={cn(cardClasses, "overflow-hidden")}>
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black uppercase tracking-widest text-slate-500 border-b border-white/10 bg-black/20">
                <th className="p-6">Gói Dịch Vụ</th>
                <th className="p-6 text-right">Giá</th>
                <th className="p-6 text-center">Servers</th>
                <th className="p-6 text-center">Users</th>
                <th className="p-6 text-center">Trạng Thái</th>
                <th className="p-6 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {plans.map((plan:any) => (
                <tr key={plan.id} className={cn("hover:bg-white/[0.02] transition-colors group", plan.isActive === false && "opacity-50")}>
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shadow-inner border", plan.isPopular ? "bg-blue-500/20 text-blue-400 border-blue-500/30" : "bg-white/5 text-slate-400 border-white/10")}><CreditCard size={18} /></div>
                      <div>
                        <p className="font-black text-white text-base">{plan.name}</p>
                        {plan.isPopular && <span className="text-[10px] font-black uppercase tracking-widest text-blue-400 flex items-center gap-1 mt-1"><Star size={10} className="fill-current" /> Phổ biến</span>}
                      </div>
                    </div>
                  </td>
                  <td className="p-6 text-right font-black text-white">{parsePrice(plan.price).toLocaleString()}đ</td>
                  <td className="p-6 text-center font-bold text-slate-300">{plan.limits?.servers || '1'}</td>
                  <td className="p-6 text-center font-bold text-slate-300">{plan.limits?.users || '1'}</td>
                  <td className="p-6 text-center">
                    <span className={cn("px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border border-transparent", plan.isPopular ? "bg-amber-500/20 text-amber-400 border-amber-500/30" : plan.isActive === false ? "bg-slate-800 text-slate-400 border-slate-700" : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30")}>
                      {plan.isPopular ? 'Nổi bật' : plan.isActive === false ? 'Đã ẩn' : 'Hoạt động'}
                    </span>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => onOpenEdit(plan)} className="p-2 rounded-xl bg-black/20 border border-white/5 text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/30 transition-all"><Edit2 size={16} /></button>
                      <button onClick={() => onDuplicate(plan.id)} className="p-2 rounded-xl bg-black/20 border border-white/5 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/30 transition-all"><Copy size={16} /></button>
                      <button onClick={() => onDelete(plan.id)} className="p-2 rounded-xl bg-black/20 border border-white/5 text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/30 transition-all"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const SubscriptionsSection = ({ theme, subscription, plans, loading, onRefresh, onNavigate }: any) => {
  const dark = theme === 'dark';
  const cardClasses = dark ? 'glass-panel rounded-3xl border border-white/5 shadow-inner' : 'bg-white rounded-3xl border border-slate-200 shadow-sm';
  return (
    <div className="space-y-6">
      <div className={cn(cardClasses, "p-8 relative overflow-hidden bg-gradient-to-br from-blue-900/30 to-purple-900/30")}>
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="flex justify-between items-start mb-8 relative z-10">
          <div>
            <h3 className="text-2xl font-black text-white flex items-center gap-3"><Server size={28} className="text-blue-400" /> Subscription Hiện Tại</h3>
            <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">Thông tin gói bảo mật đang được kích hoạt</p>
          </div>
          <button onClick={onRefresh} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition-all shadow-inner">
            <RefreshCw size={20} className={loading ? "animate-spin text-blue-400" : ""} />
          </button>
        </div>
        
        {subscription ? (
          <div className="space-y-8 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { l: 'Gói Dịch Vụ', v: subscription.planName, s: subscription.status },
                { l: 'Ngày Còn Lại', v: subscription.daysRemaining },
                { l: 'Giá Gói', v: `${subscription.planPrice.toLocaleString()}đ` },
                { l: 'Chu Kỳ', v: subscription.billingCycle === 'monthly' ? 'Hàng tháng' : 'Hàng năm' }
              ].map((x, i) => (
                <div key={i} className="bg-black/40 rounded-2xl p-6 border border-white/5 shadow-inner">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">{x.l}</p>
                  <p className="text-2xl font-black text-white">{x.v}</p>
                  {x.s && <span className={cn("mt-3 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest inline-block border border-transparent shadow-inner", x.s === 'active' ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-amber-500/20 text-amber-400 border-amber-500/30")}>{x.s}</span>}
                </div>
              ))}
            </div>
            <div className="flex gap-4">
              <button onClick={() => onNavigate('plans')} className="px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-black uppercase tracking-widest shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all">Nâng cấp / Đổi gói</button>
              <button className="px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-black uppercase tracking-widest border border-white/10 shadow-inner transition-all">Gia hạn ngay</button>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 relative z-10 border border-dashed border-white/10 rounded-2xl bg-black/20">
            <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 mx-auto flex items-center justify-center mb-6 shadow-inner"><Server size={32} className="text-slate-500" /></div>
            <h4 className="text-xl font-black text-white mb-2">Chưa có Subscription</h4>
            <p className="text-sm font-bold text-slate-500 mb-8">Vui lòng chọn một gói dịch vụ để bắt đầu sử dụng hệ thống</p>
            <button onClick={() => onNavigate('plans')} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl text-sm font-black uppercase tracking-widest shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all">Xem các gói dịch vụ</button>
          </div>
        )}
      </div>
    </div>
  );
};

const PaymentsSection = ({ theme, paymentHistory, loading }: any) => {
  const dark = theme === 'dark';
  const cardClasses = dark ? 'glass-panel rounded-3xl border border-white/5 shadow-inner' : 'bg-white rounded-3xl border border-slate-200 shadow-sm';
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Tổng thanh toán', value: paymentHistory.reduce((s:any, p:any) => s + (p.status === 'completed' ? p.amount : 0), 0).toLocaleString() + 'đ', icon: DollarSign, c: 'emerald' },
          { label: 'Doanh thu tháng', value: '299.000đ', icon: CreditCard, c: 'blue' },
          { label: 'Giao dịch thành công', value: paymentHistory.filter((p:any) => p.status === 'completed').length.toString(), icon: CheckCircle2, c: 'emerald' },
          { label: 'Giao dịch chờ xử lý', value: paymentHistory.filter((p:any) => p.status === 'pending').length.toString(), icon: Clock, c: 'amber' },
        ].map((stat, i) => (
          <div key={i} className={cn(cardClasses, "p-6 flex items-center gap-5 relative overflow-hidden group hover:bg-white/5 transition-all")}>
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center border shadow-inner transition-colors", stat.c === 'blue' ? "bg-blue-500/20 border-blue-500/30 text-blue-400 group-hover:bg-blue-500/30" : stat.c === 'emerald' ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400 group-hover:bg-emerald-500/30" : "bg-amber-500/20 border-amber-500/30 text-amber-400 group-hover:bg-amber-500/30")}>
              <stat.icon size={24} className="drop-shadow-[0_0_8px_currentColor]" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className={cn(cardClasses, "overflow-hidden")}>
        <div className="p-6 border-b border-white/5 bg-black/20 flex justify-between items-center">
          <h3 className="font-black text-white flex items-center gap-3"><Receipt size={20} className="text-blue-400" /> Lịch sử thanh toán</h3>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-black uppercase tracking-widest text-slate-300 border border-white/10 transition-all shadow-inner">
            <Download size={14} /> Xuất dữ liệu
          </button>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] font-black uppercase tracking-widest text-slate-500 border-b border-white/10">
              <th className="p-6">Mã Đơn Hàng</th>
              <th className="p-6">Ngày Giao Dịch</th>
              <th className="p-6">Gói Dịch Vụ</th>
              <th className="p-6 text-right">Số Tiền</th>
              <th className="p-6 text-center">Trạng Thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {paymentHistory.map((payment:any) => (
              <tr key={payment.id} className="hover:bg-white/[0.02] transition-colors group">
                <td className="p-6 font-mono text-sm font-bold text-slate-400 group-hover:text-blue-400 transition-colors">{payment.orderId}</td>
                <td className="p-6 text-sm font-bold text-slate-300">{formatDateOnlyVi(payment.date)}</td>
                <td className="p-6 font-black text-white">{payment.planName}</td>
                <td className="p-6 text-right font-black text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">{payment.amount.toLocaleString()}đ</td>
                <td className="p-6 text-center">
                  <span className={cn("px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border border-transparent shadow-inner", payment.status === 'completed' ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : payment.status === 'pending' ? "bg-amber-500/20 text-amber-400 border-amber-500/30" : "bg-rose-500/20 text-rose-400 border-rose-500/30")}>
                    {payment.status === 'completed' ? 'Thành công' : payment.status === 'pending' ? 'Đang xử lý' : 'Thất bại'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AnalyticsSection = ({ theme, plans, subscription }: any) => {
  const dark = theme === 'dark';
  const cardClasses = dark ? 'glass-panel rounded-3xl border border-white/5 shadow-inner' : 'bg-white rounded-3xl border border-slate-200 shadow-sm';
  const totalRevenue = plans.reduce((sum:any, plan:any) => sum + parsePrice(plan.price), 0);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Tổng Giá Trị Các Gói', value: totalRevenue.toLocaleString() + 'đ', icon: Package, c: 'blue' },
          { label: 'Giá Trị Trung Bình', value: plans.length ? Math.round(totalRevenue / plans.length).toLocaleString() + 'đ' : '0đ', icon: TrendingUp, c: 'emerald' },
          { label: 'Gói Phổ Biến Nhất', value: plans.find((p:any) => p.isPopular)?.name || 'N/A', icon: Star, c: 'amber' },
          { label: 'Phiên Bản Enterprise', value: plans.some((p:any) => p.isEnterprise) ? 'Có' : 'Không', icon: Crown, c: 'purple' },
        ].map((stat, i) => (
          <div key={i} className={cn(cardClasses, "p-6 flex flex-col justify-between h-40 relative overflow-hidden group")}>
            <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-full blur-[40px] opacity-20 pointer-events-none transition-opacity group-hover:opacity-40", stat.c === 'blue' ? "bg-blue-500" : stat.c === 'emerald' ? "bg-emerald-500" : stat.c === 'purple' ? "bg-purple-500" : "bg-amber-500")} />
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border shadow-inner relative z-10", stat.c === 'blue' ? "bg-blue-500/20 border-blue-500/30 text-blue-400" : stat.c === 'emerald' ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" : stat.c === 'purple' ? "bg-purple-500/20 border-purple-500/30 text-purple-400" : "bg-amber-500/20 border-amber-500/30 text-amber-400")}>
              <stat.icon size={22} className="drop-shadow-[0_0_8px_currentColor]" />
            </div>
            <div className="relative z-10">
              <p className="text-2xl font-black text-white mb-1 truncate" title={stat.value}>{stat.value}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
      <div className={cn(cardClasses, "p-8")}>
        <h3 className="text-lg font-black text-white mb-8 flex items-center gap-3"><BarChart3 size={20} className="text-blue-400" /> Biểu Đồ So Sánh Giá</h3>
        <div className="flex items-end justify-around h-64 gap-6 px-4">
          {plans.map((plan:any) => {
            const price = parsePrice(plan.price);
            const maxPrice = Math.max(...plans.map((p:any) => parsePrice(p.price)), 1);
            const height = (price / maxPrice) * 100;
            return (
              <div key={plan.id} className="flex-1 flex flex-col items-center gap-4 group">
                <div className={cn("w-full rounded-t-2xl flex items-end justify-center pb-4 transition-all group-hover:brightness-125", plan.isPopular ? "bg-gradient-to-t from-blue-600 to-indigo-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]" : plan.isEnterprise ? "bg-gradient-to-t from-purple-600 to-fuchsia-500 shadow-[0_0_20px_rgba(168,85,247,0.3)]" : "bg-gradient-to-t from-slate-700 to-slate-600 shadow-[0_0_20px_rgba(0,0,0,0.3)]")} style={{ height: `${Math.max(height, 15)}%` }}>
                  <span className="text-white font-black text-sm tracking-wider drop-shadow-md -rotate-90 origin-bottom whitespace-nowrap mb-8">{parsePrice(plan.price).toLocaleString()}</span>
                </div>
                <div className="text-center">
                  <p className="text-sm font-black text-white truncate w-24 mx-auto" title={plan.name}>{plan.name}</p>
                  {plan.isPopular && <Star size={10} className="text-amber-400 fill-current mx-auto mt-1" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ==================== PLAN FORM MODAL ====================
const PlanFormModal = ({ theme, mode, initialData, onSave, onClose }: any) => {
  const dark = theme === 'dark';
  const [formData, setFormData] = useState<PlanFormData>(initialData);
  const [activeTab, setActiveTab] = useState<'basic' | 'limits' | 'capabilities' | 'features'>('basic');
  const [newFeature, setNewFeature] = useState('');

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); if (!formData.name.trim() || !formData.price || formData.price === '0') return alert('Vui lòng nhập tên và giá gói!'); onSave(formData); };
  const addFeature = () => { if (newFeature.trim()) { setFormData({ ...formData, features: [...formData.features, newFeature.trim()] }); setNewFeature(''); } };
  const removeFeature = (index: number) => { setFormData({ ...formData, features: formData.features.filter((_, i) => i !== index) }); };
  const updateLimit = (key: string, value: any) => { setFormData({ ...formData, limits: { ...formData.limits, [key]: value } }); };
  const updateCapability = (key: string, value: any) => { setFormData({ ...formData, capabilities: { ...formData.capabilities, [key]: value } }); };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className={cn("rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.5)] border", dark ? "bg-slate-900 border-white/10" : "bg-white border-slate-200")}>
        <div className="p-6 border-b border-white/5 bg-black/20 flex justify-between items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-blue-500/10 to-transparent pointer-events-none" />
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-white flex items-center gap-3"><Edit2 size={24} className="text-blue-400" /> {mode === 'add' ? 'Tạo Gói Dịch Vụ Mới' : 'Cập Nhật Gói Dịch Vụ'}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">{formData.name || 'Nhập thông tin chi tiết cho gói'}</p>
          </div>
          <button type="button" onClick={onClose} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all shadow-inner border border-white/5 relative z-10"><X size={20} /></button>
        </div>

        <div className="flex gap-2 p-4 bg-black/40 border-b border-white/5 overflow-x-auto scrollbar-none">
          {[{ id: 'basic', label: 'Thông Tin Cơ Bản', icon: CreditCard }, { id: 'limits', label: 'Giới Hạn Tài Nguyên', icon: Settings }, { id: 'capabilities', label: 'Tính Năng Nâng Cao', icon: Zap }, { id: 'features', label: 'Mô Tả Chức Năng', icon: FileText }].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={cn("flex items-center gap-2 px-5 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all whitespace-nowrap border", activeTab === tab.id ? "bg-blue-600 text-white border-blue-500/50 shadow-[0_0_15px_rgba(37,99,235,0.3)]" : "bg-white/5 text-slate-400 border-white/5 hover:bg-white/10 hover:text-white")}>
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6 space-y-6">
          {activeTab === 'basic' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Tên Gói Dịch Vụ *</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="VD: Premium Plan" className="w-full rounded-xl px-5 py-4 bg-black/20 border border-white/10 text-white font-bold placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all shadow-inner" required /></div>
              <div><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Giá Bán (VND) *</label><input type="text" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value.replace(/[^0-9]/g, '') })} placeholder="299000" className="w-full rounded-xl px-5 py-4 bg-black/20 border border-white/10 text-white font-mono font-black text-lg placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all shadow-inner" required /></div>
              <div><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Giá Gốc (Nếu có giảm giá)</label><input type="text" value={formData.originalPrice} onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value.replace(/[^0-9]/g, '') })} placeholder="399000" className="w-full rounded-xl px-5 py-4 bg-black/20 border border-white/10 text-white font-mono font-bold placeholder-slate-600 focus:border-blue-500 focus:outline-none transition-all shadow-inner" /></div>
              <div><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Chu Kỳ Thanh Toán</label><select value={formData.billingPeriod} onChange={(e) => setFormData({ ...formData, billingPeriod: e.target.value })} className="w-full rounded-xl px-5 py-4 bg-black/20 border border-white/10 text-white font-bold focus:border-blue-500 focus:outline-none transition-all shadow-inner appearance-none cursor-pointer"><option value="monthly" className="bg-slate-900">Hàng tháng</option><option value="yearly" className="bg-slate-900">Hàng năm</option><option value="quarterly" className="bg-slate-900">Hàng quý</option></select></div>
              <div className="md:col-span-2"><label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Mô Tả Ngắn</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Tóm tắt những ưu điểm nổi bật của gói..." rows={3} className="w-full rounded-xl px-5 py-4 bg-black/20 border border-white/10 text-white font-medium placeholder-slate-600 focus:border-blue-500 focus:outline-none transition-all shadow-inner resize-none" /></div>
              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 block">Thuộc Tính Đặc Biệt</label>
                <div className="flex flex-wrap gap-4">
                  {[{ k: 'isActive', l: 'Kích Hoạt', i: CheckCircle2, c: 'emerald' }, { k: 'isPopular', l: 'Phổ Biến Nhất', i: Star, c: 'amber' }, { k: 'isEnterprise', l: 'Doanh Nghiệp', i: Crown, c: 'purple' }, { k: 'isTrial', l: 'Cho Dùng Thử', i: Gift, c: 'blue' }].map(item => (
                    <label key={item.k} className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input type="checkbox" checked={formData[item.k as keyof PlanFormData] as boolean} onChange={(e) => setFormData({ ...formData, [item.k]: e.target.checked })} className="peer sr-only" />
                        <div className="w-6 h-6 rounded-md bg-black/40 border border-white/20 peer-checked:bg-blue-600 peer-checked:border-blue-500 transition-all flex items-center justify-center shadow-inner">
                          <Check size={14} className="text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                      </div>
                      <span className={cn("flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border transition-all", formData[item.k as keyof PlanFormData] ? item.c === 'emerald' ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : item.c === 'amber' ? "bg-amber-500/20 text-amber-400 border-amber-500/30" : item.c === 'purple' ? "bg-purple-500/20 text-purple-400 border-purple-500/30" : "bg-blue-500/20 text-blue-400 border-blue-500/30" : "bg-white/5 text-slate-400 border-white/10 group-hover:bg-white/10")}>
                        <item.i size={14} className={formData[item.k as keyof PlanFormData] && item.c === 'amber' ? "fill-current" : ""} /> {item.l}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'limits' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { k: 'servers', l: 'Số Lượng Servers', i: Server, t: 'number', p: '1', max: 'unlimited' },
                { k: 'users', l: 'Tài Khoản Users', i: Users, t: 'number', p: '1', max: 'unlimited' },
                { k: 'apiCalls', l: 'Lượt Gọi API / Tháng', i: Activity, t: 'number', p: '1000', max: 'unlimited' },
                { k: 'storage', l: 'Dung Lượng Lưu Trữ', i: BarChart3, t: 'text', p: '10 GB' },
                { k: 'bandwidth', l: 'Băng Thông', i: TrendingUp, t: 'text', p: '100 GB' },
                { k: 'retention', l: 'Thời Gian Lưu Log', i: Clock, t: 'text', p: '30 days' },
                { k: 'dailyAlerts', l: 'Cảnh Báo / Ngày', i: Bell, t: 'number', p: '100', max: 'unlimited' },
                { k: 'concurrentConnections', l: 'Kết Nối Đồng Thời', i: Zap, t: 'number', p: '10' },
              ].map(f => (
                <div key={f.k} className="bg-black/20 p-5 rounded-2xl border border-white/10 shadow-inner group focus-within:border-blue-500/50 transition-colors">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <f.i size={14} className="text-blue-400" /> {f.l}
                  </label>
                  <input type={f.t} value={(formData.limits as any)[f.k] === 'unlimited' ? '' : (formData.limits as any)[f.k]} onChange={(e) => updateLimit(f.k, f.t === 'number' ? (parseInt(e.target.value) || (f.max ? 'unlimited' : 0)) : e.target.value)} placeholder={f.p} disabled={(formData.limits as any)[f.k] === 'unlimited'} className="w-full bg-transparent text-xl font-black text-white placeholder-slate-600 outline-none border-b border-white/10 pb-2 focus:border-blue-500 transition-colors disabled:opacity-50" />
                  {f.max && (
                    <label className="flex items-center gap-2 mt-4 cursor-pointer w-fit">
                      <div className="relative flex items-center justify-center">
                        <input type="checkbox" checked={(formData.limits as any)[f.k] === 'unlimited'} onChange={(e) => updateLimit(f.k, e.target.checked ? 'unlimited' : parseInt(f.p))} className="peer sr-only" />
                        <div className="w-4 h-4 rounded-[4px] bg-white/10 border border-white/20 peer-checked:bg-blue-600 peer-checked:border-blue-500 transition-all flex items-center justify-center"><Check size={10} className="text-white opacity-0 peer-checked:opacity-100" /></div>
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Không Giới Hạn</span>
                    </label>
                  )}
                </div>
              ))}
              <div className="bg-black/20 p-5 rounded-2xl border border-white/10 shadow-inner group focus-within:border-blue-500/50 transition-colors">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2"><Shield size={14} className="text-blue-400" /> Cam Kết SLA</label>
                <select value={formData.capabilities.sla} onChange={(e) => updateCapability('sla', e.target.value)} className="w-full bg-transparent text-xl font-black text-white outline-none border-b border-white/10 pb-2 focus:border-blue-500 transition-colors appearance-none cursor-pointer">
                  <option value="99%" className="bg-slate-900">99% Uptime</option><option value="99.5%" className="bg-slate-900">99.5% Uptime</option><option value="99.9%" className="bg-slate-900">99.9% Uptime</option><option value="99.99%" className="bg-slate-900">99.99% Uptime</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'capabilities' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { k: 'realTimeMonitoring', l: 'Giám Sát Real-time', d: 'Theo dõi máy chủ 24/7 không độ trễ' }, { k: 'threatIntelligence', l: 'Phân Tích Bằng AI', d: 'Tích hợp AI phát hiện mã độc' },
                { k: 'autoResponse', l: 'Phản Hồi Tự Động', d: 'Tự động chặn IP tấn công' }, { k: 'customRules', l: 'Tùy Chỉnh Rules', d: 'Tạo tập luật bảo mật riêng' },
                { k: 'whiteLabel', l: 'Thương Hiệu Riêng', d: 'Sử dụng logo và tên miền riêng' }, { k: 'prioritySupport', l: 'Hỗ Trợ Ưu Tiên', d: 'Kênh hỗ trợ VIP 24/7' },
                { k: 'teamManagement', l: 'Quản Lý Đội Ngũ', d: 'Phân quyền đa tài khoản' }, { k: 'auditLogs', l: 'Nhật Ký Hệ Thống', d: 'Lưu trữ toàn bộ lịch sử thao tác' },
                { k: 'apiAccess', l: 'Truy Cập API', d: 'Tích hợp qua REST API' }, { k: 'sso', l: 'Single Sign-On', d: 'Đăng nhập qua Google, Microsoft' },
                { k: 'customIntegrations', l: 'Tích Hợp Webhook', d: 'Gửi dữ liệu qua Slack, Discord' }, { k: 'dedicatedSupport', l: 'Chuyên Viên Hỗ Trợ', d: 'Kỹ sư hỗ trợ dedicated 1-1' },
                { k: 'slaCredits', l: 'Bảo Hành SLA', d: 'Hoàn tiền nếu không đạt uptime' },
              ].map(item => (
                <label key={item.k} className={cn("p-5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all group", formData.capabilities[item.k as keyof typeof formData.capabilities] ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]" : "bg-black/20 border-white/5 hover:bg-white/5")}>
                  <div>
                    <p className={cn("text-sm font-black transition-colors", formData.capabilities[item.k as keyof typeof formData.capabilities] ? "text-emerald-400" : "text-white group-hover:text-blue-400")}>{item.l}</p>
                    <p className="text-[11px] font-bold text-slate-500 mt-1">{item.d}</p>
                  </div>
                  <div className="relative flex items-center justify-center shrink-0 ml-4">
                    <input type="checkbox" checked={formData.capabilities[item.k as keyof typeof formData.capabilities] as boolean} onChange={(e) => updateCapability(item.k, e.target.checked)} className="peer sr-only" />
                    <div className={cn("w-12 h-6 rounded-full transition-colors flex items-center shadow-inner", formData.capabilities[item.k as keyof typeof formData.capabilities] ? "bg-emerald-500" : "bg-white/10")}>
                      <div className={cn("w-4 h-4 rounded-full bg-white shadow-md transform transition-transform", formData.capabilities[item.k as keyof typeof formData.capabilities] ? "translate-x-7" : "translate-x-1")} />
                    </div>
                  </div>
                </label>
              ))}
            </div>
          )}

          {activeTab === 'features' && (
            <div className="space-y-8">
              <div className="bg-black/20 p-6 rounded-2xl border border-white/5 shadow-inner">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Thêm Điểm Nổi Bật Mới</label>
                <div className="flex gap-3">
                  <input type="text" value={newFeature} onChange={(e) => setNewFeature(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())} placeholder="VD: Hỗ trợ chống DDoS tự động..." className="flex-1 rounded-xl px-5 py-4 bg-white/5 border border-white/10 text-white font-bold placeholder-slate-600 focus:border-blue-500 focus:outline-none transition-all" />
                  <button type="button" onClick={addFeature} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.4)] transition-all">
                    <Plus size={16} /> Thêm
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh Sách Đặc Điểm Nổi Bật</label>
                  <span className="px-3 py-1 rounded-full bg-white/10 text-slate-300 text-[10px] font-black">{formData.features.length} Mục</span>
                </div>
                {formData.features.length === 0 ? (
                  <div className="p-12 rounded-2xl text-center border-2 border-dashed border-white/10 bg-black/20">
                    <div className="w-16 h-16 rounded-full bg-white/5 mx-auto flex items-center justify-center mb-4"><ZapOff size={24} className="text-slate-500" /></div>
                    <p className="text-lg font-black text-white">Chưa có đặc điểm nào được thêm</p>
                    <p className="text-xs font-bold text-slate-500 mt-2">Đặc điểm nổi bật sẽ được hiển thị dạng checklist trên thẻ gói dịch vụ</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {formData.features.map((feature, index) => (
                      <div key={index} className="p-4 rounded-xl bg-black/30 border border-white/5 flex items-center justify-between group hover:border-white/20 transition-all shadow-inner">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30"><CheckCircle2 size={16} /></div>
                          <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">{feature}</span>
                        </div>
                        <button type="button" onClick={() => removeFeature(index)} className="p-2 rounded-lg bg-rose-500/10 text-rose-500 opacity-0 group-hover:opacity-100 hover:bg-rose-500 hover:text-white transition-all"><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>

        <div className="p-6 border-t border-white/10 bg-black/40 flex gap-4 justify-end relative z-10">
          <button type="button" onClick={onClose} className="px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10 transition-all">Hủy Bỏ</button>
          <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all">
            <Save size={16} /> {mode === 'add' ? 'Lưu Gói Mới' : 'Cập Nhật Gói'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default PricingManagement;
