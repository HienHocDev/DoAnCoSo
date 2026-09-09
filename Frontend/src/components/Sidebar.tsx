import React from 'react';
import {
  Shield,
  ShieldCheck,
  LayoutDashboard,
  Server,
  ShieldAlert,
  Bot,
  FileText,
  CreditCard,
  Receipt,
  Settings,
  LogOut,
  XCircle,
  User,
  Users,
  Book,
  Terminal,
  Bell,
  Ticket,
  MessageSquare,
  Link2,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Theme } from '../types';

interface SidebarItemProps {
  icon: any;
  label: string;
  active?: boolean;
  onClick: () => void;
  theme: Theme;
  isOpen: boolean;
}

const SidebarItem = ({ icon: Icon, label, active, onClick, theme, isOpen }: SidebarItemProps) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative",
      active 
        ? "bg-white/10 text-white shadow-[0_0_15px_rgba(0,240,255,0.15)] border border-white/10"
        : "text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent",
      !isOpen && "justify-center px-0 border-transparent shadow-none"
    )}
  >
    <Icon size={20} className={cn("transition-transform group-hover:scale-110 shrink-0", active ? "text-[var(--color-brand-cyan)] drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]" : "text-slate-500")} />
    {isOpen && <span className="font-medium whitespace-nowrap overflow-hidden tracking-wide">{label}</span>}
    {!isOpen && active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[var(--color-brand-cyan)] rounded-r-full shadow-[0_0_10px_#00f0ff]" />}
  </button>
);

interface SidebarProps {
  theme: Theme;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (val: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (val: boolean) => void;
  activeTab: string;
  setActiveTab: (val: string) => void;
  t: any;
  handleLogout: () => void;
  user: any;
}

export const Sidebar = ({ 
  theme, 
  isSidebarOpen, 
  setIsSidebarOpen,
  isMobileMenuOpen, 
  setIsMobileMenuOpen, 
  activeTab, 
  setActiveTab, 
  t, 
  handleLogout,
  user
}: SidebarProps) => {
  const userRole = user?.role || 'User';
  /** Backend trả SuperAdmin (PascalCase); tránh so sánh sai chữ hoa khiến menu quản trị biến mất */
  const isSuperAdmin =
    typeof userRole === 'string' && userRole.toLowerCase() === 'superadmin';
  const isStaff =
    typeof userRole === 'string' && userRole.toLowerCase() === 'staff';
  return (
    <aside className={cn(
      "transition-all duration-300 fixed inset-y-4 left-4 z-50 h-[calc(100dvh-32px)] rounded-3xl overflow-y-auto overflow-x-hidden glass-panel",
      isSidebarOpen ? "w-64" : "w-20",
      isMobileMenuOpen ? "translate-x-0" : "-translate-x-[150%] lg:translate-x-0",
      "lg:sticky lg:top-4"
    )}>
      <div className="flex min-h-full flex-col">
        <div className="shrink-0 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-[var(--color-brand-cyan)] to-[var(--color-brand-purple)] p-2.5 rounded-xl shadow-[0_0_15px_rgba(0,240,255,0.4)] border border-white/20">
              <Shield className="text-white" size={24} />
            </div>
            {(isSidebarOpen || isMobileMenuOpen) && (
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-wider">
                TrustIDS<span className="text-[var(--color-brand-cyan)]">IDS</span>
              </span>
            )}
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden text-slate-400">
            <XCircle size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 pb-4 space-y-1 mt-4">
          <SidebarItem icon={LayoutDashboard} label={t.dashboard} active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          <SidebarItem icon={Server} label={t.agents} active={activeTab === 'agents'} onClick={() => { setActiveTab('agents'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          <SidebarItem icon={ShieldAlert} label={t.incidents} active={activeTab === 'incidents'} onClick={() => { setActiveTab('incidents'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          <SidebarItem icon={Bot} label={t.ai} active={activeTab === 'ai'} onClick={() => { setActiveTab('ai'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          <SidebarItem icon={Shield} label="Defense" active={activeTab === 'defense'} onClick={() => { setActiveTab('defense'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          <SidebarItem icon={Link2} label="Blockchain" active={activeTab === 'blockchain'} onClick={() => { setActiveTab('blockchain'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          <SidebarItem icon={ShieldCheck} label="Whitelist" active={activeTab === 'whitelist'} onClick={() => { setActiveTab('whitelist'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          <SidebarItem icon={FileText} label={t.reports} active={activeTab === 'reports'} onClick={() => { setActiveTab('reports'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          {!isStaff && (
            <>
              <SidebarItem icon={CreditCard} label={t.billing} active={activeTab === 'billing'} onClick={() => { setActiveTab('billing'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
              <SidebarItem icon={Receipt} label={t.mySubscription} active={activeTab === 'my-subscription'} onClick={() => { setActiveTab('my-subscription'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
            </>
          )}
          <SidebarItem icon={Book} label={t.apiGuide} active={activeTab === 'apiGuide'} onClick={() => { setActiveTab('apiGuide'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          {(isSuperAdmin || userRole === 'Admin' || isStaff) && (
            <SidebarItem icon={Ticket} label={t.tickets || 'Tickets'} active={activeTab === 'tickets'} onClick={() => { setActiveTab('tickets'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          )}
          <SidebarItem icon={Bell} label={t.notifications || 'Notifications'} active={activeTab === 'notifications'} onClick={() => { setActiveTab('notifications'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          <SidebarItem icon={MessageSquare} label={t.contact || 'Liên hệ'} active={activeTab === 'contact'} onClick={() => { setActiveTab('contact'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          
          {(isSuperAdmin || userRole === 'Admin') && (
            <div className="pt-4 mt-4 space-y-1 border-t border-slate-800/50">
              <p className={cn("px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest", !isSidebarOpen && !isMobileMenuOpen && "hidden")}>Management</p>
              {isSuperAdmin && (
                <>
                  <SidebarItem icon={Users} label={t.userManagement} active={activeTab === 'userManagement'} onClick={() => { setActiveTab('userManagement'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
                  <SidebarItem icon={CreditCard} label={t.pricingManagement} active={activeTab === 'pricingManagement'} onClick={() => { setActiveTab('pricingManagement'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
                  <SidebarItem icon={Terminal} label={t.apiManagement} active={activeTab === 'apiManagement'} onClick={() => { setActiveTab('apiManagement'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
                  <SidebarItem icon={FileText} label={t.systemLogs} active={activeTab === 'systemLogs'} onClick={() => { setActiveTab('systemLogs'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
                  <SidebarItem icon={Server} label={t.serverSettings || 'Server Settings'} active={activeTab === 'serverSettings'} onClick={() => { setActiveTab('serverSettings'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
                </>
              )}
              {userRole === 'Admin' && (
                <>
                  <SidebarItem icon={Users} label={t.userManagement} active={activeTab === 'userManagement'} onClick={() => { setActiveTab('userManagement'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
                  <SidebarItem icon={FileText} label={t.systemLogs} active={activeTab === 'systemLogs'} onClick={() => { setActiveTab('systemLogs'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
                </>
              )}
            </div>
          )}
        </nav>

        <div className="mt-auto p-4 border-t border-white/10 bg-white/5 backdrop-blur-md">
          <SidebarItem icon={Settings} label={t.settings} active={activeTab === 'settings'} onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); }} theme={theme} isOpen={isSidebarOpen || isMobileMenuOpen} />
          <button 
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all mt-2 group",
              "text-rose-400 hover:bg-rose-500/20 border border-transparent hover:border-rose-500/30 hover:shadow-[0_0_15px_rgba(244,63,94,0.2)]",
              !(isSidebarOpen || isMobileMenuOpen) && "justify-center px-0"
            )}
          >
            <LogOut size={20} className="group-hover:scale-110 shrink-0" />
            {(isSidebarOpen || isMobileMenuOpen) && <span className="font-medium whitespace-nowrap overflow-hidden">{t.logout}</span>}
          </button>
          <button 
            onClick={() => { setActiveTab('account'); setIsMobileMenuOpen(false); }}
            className={cn(
              "mt-4 flex items-center gap-3 px-2 py-2 rounded-xl transition-all hover:bg-white/10 group border border-transparent",
              activeTab === 'account' && "bg-white/10 border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.05)]"
            )}
          >
            <div className="w-9 h-9 rounded-full flex items-center justify-center border border-white/20 bg-slate-900/50 shadow-inner shrink-0 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-[var(--color-brand-purple)]/20 to-transparent" />
              <User size={18} className={cn(activeTab === 'account' ? "text-[var(--color-brand-cyan)]" : "text-slate-300", "relative z-10")} />
            </div>
            {(isSidebarOpen || isMobileMenuOpen) && (
              <div className="overflow-hidden text-left">
                <p className="text-sm font-semibold truncate text-white">{user?.fullName || 'TrustIDS User'}</p>
                <p className="text-xs text-slate-500 truncate">
                  {isSuperAdmin
                    ? 'Super Admin'
                    : isStaff
                      ? 'Nhân viên'
                      : user?.tenantName || user?.tenantId
                      ? [user?.tenantName || 'Workspace', user?.tenantId ? `${String(user.tenantId).slice(0, 8)}…` : null]
                          .filter(Boolean)
                          .join(' · ')
                      : 'Khách hàng'}
                </p>
              </div>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};
