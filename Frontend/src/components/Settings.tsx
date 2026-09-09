import React, { useEffect, useState } from 'react';
import { Globe, Activity, Bell, Lock, Smartphone, Key, ChevronRight, ShieldCheck, Server, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme, Language, User } from '../types';
import { Toggle } from './common/Toggle';
import { AuthApi } from '../services/api';

type AlertSeverity = 'Critical' | 'High' | 'Medium' | 'Low';
type AlertDigest = 'realtime' | 'hourly' | 'daily' | 'weekly';

interface SettingsProps {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: any;
  is2FAEnabled: boolean;
  setIs2FAEnabled: (enabled: boolean) => void;
  setShow2FAModal: (show: boolean) => void;
  user: User | null;
  setUser: (user: User | null) => void;
  setActiveTab: (tab: string) => void;
  serverCount: number;
  setShowAddServerModal: (show: boolean) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export const Settings = ({
  theme, setTheme, language, setLanguage, t, is2FAEnabled, setIs2FAEnabled,
  setShow2FAModal, user, setUser, setActiveTab, serverCount, setShowAddServerModal,
}: SettingsProps) => {
  const [alertSeverityThreshold, setAlertSeverityThreshold] = useState<AlertSeverity>('Medium');
  const [alertDigest, setAlertDigest] = useState<AlertDigest>('realtime');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [securityLoading, setSecurityLoading] = useState(false);
  const [securityMessage, setSecurityMessage] = useState('');
  const [securityError, setSecurityError] = useState('');

  useEffect(() => {
    setTwoFactorEnabled(!!user?.twoFactorEnabled || is2FAEnabled);
    if (user) {
      setAlertSeverityThreshold((user.alertSeverityThreshold as AlertSeverity) ?? 'Medium');
      setAlertDigest((user.alertDigestMode as AlertDigest) ?? 'realtime');
    } else {
      const savedSeverity = localStorage.getItem('alertSeverityThreshold') as AlertSeverity | null;
      const savedDigest = localStorage.getItem('alertDigest') as AlertDigest | null;
      if (savedSeverity) setAlertSeverityThreshold(savedSeverity);
      if (savedDigest) setAlertDigest(savedDigest);
    }
  }, [user, is2FAEnabled]);

  const handleSaveAlertPreferences = async () => {
    localStorage.setItem('alertSeverityThreshold', alertSeverityThreshold);
    localStorage.setItem('alertDigest', alertDigest);

    if (user) {
      setSaveLoading(true); setSaveMessage(''); setSaveError('');
      try {
        const res = await AuthApi.updateNotificationSettings({
          emailAlertsEnabled: user.emailAlertsEnabled ?? true,
          telegramAlertsEnabled: user.telegramAlertsEnabled ?? false,
          pushNotificationsEnabled: user.pushNotificationsEnabled ?? true,
          telegramChatId: user.telegramChatId ?? null,
          alertSeverityThreshold, alertDigestMode: alertDigest,
        });
        if (res.success && res.data) {
          setUser(res.data as unknown as User);
          setSaveMessage('Đã lưu cấu hình cảnh báo.');
        } else setSaveError(res.message || 'Không lưu được cấu hình cảnh báo.');
      } catch (err: any) {
        setSaveError(err?.message || 'Lỗi khi lưu cấu hình cảnh báo.');
      } finally {
        setSaveLoading(false); setTimeout(() => { setSaveMessage(''); setSaveError(''); }, 3000);
      }
    } else {
      setSaveMessage('Đã lưu cấu hình cảnh báo.'); setTimeout(() => setSaveMessage(''), 2500);
    }
  };

  const handleToggleTwoFactor = async (value: boolean) => {
    if (!user) return;
    if (value) { setShow2FAModal(true); return; }
    
    const previous = twoFactorEnabled; setTwoFactorEnabled(value);
    setSecurityLoading(true); setSecurityMessage(''); setSecurityError('');

    try {
      const response = await AuthApi.updateSecuritySettings({
        twoFactorEnabled: value, sessionTimeoutEnabled: user.sessionTimeoutEnabled ?? false, sessionTimeoutMinutes: user.sessionTimeoutMinutes ?? 30,
      });
      if (response.success && response.data) {
        setUser(response.data as unknown as User); setIs2FAEnabled(false);
        setSecurityMessage('Đã tắt xác thực 2 yếu tố.'); setTimeout(() => setSecurityMessage(''), 2500);
      } else {
        setTwoFactorEnabled(previous); setSecurityError(response.message || 'Không cập nhật được xác thực 2 yếu tố.');
      }
    } catch (error: any) {
      setTwoFactorEnabled(previous); setSecurityError(error?.message || 'Không cập nhật được xác thực 2 yếu tố.');
    } finally { setSecurityLoading(false); }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-6xl mx-auto space-y-8">
      <motion.div variants={itemVariants}>
        <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide">
          Cài Đặt Hệ Thống
        </h2>
        <p className="text-blue-300/80 font-mono text-sm mt-1">
          System Preferences & Security Configuration
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Language Settings */}
        <motion.div variants={itemVariants} className="glass-panel p-6 rounded-3xl relative overflow-hidden group border border-white/5 hover:border-blue-500/30 transition-all duration-500 flex flex-col justify-between">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/10 rounded-full blur-[40px] group-hover:bg-blue-500/20 transition-all"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-blue-500/20 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                <Globe className="text-blue-400" size={20} />
              </div>
              <h3 className="font-bold text-lg text-white tracking-wide">{t.language}</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setLanguage('en')}
                className={cn("flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border transition-all duration-300 relative", language === 'en' ? "bg-blue-600/20 border-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.2)]" : "bg-black/30 border-white/5 text-slate-400 hover:border-white/20")}>
                {language === 'en' && <div className="absolute top-3 right-3"><Check size={16} className="text-blue-400" /></div>}
                <span className="text-4xl drop-shadow-md">🇺🇸</span>
                <span className="font-bold tracking-wide">{t.english}</span>
              </button>
              <button onClick={() => setLanguage('vi')}
                className={cn("flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border transition-all duration-300 relative", language === 'vi' ? "bg-blue-600/20 border-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.2)]" : "bg-black/30 border-white/5 text-slate-400 hover:border-white/20")}>
                {language === 'vi' && <div className="absolute top-3 right-3"><Check size={16} className="text-blue-400" /></div>}
                <span className="text-4xl drop-shadow-md">🇻🇳</span>
                <span className="font-bold tracking-wide">{t.vietnamese}</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Theme Settings */}
        <motion.div variants={itemVariants} className="glass-panel p-6 rounded-3xl relative overflow-hidden group border border-white/5 hover:border-indigo-500/30 transition-all duration-500 flex flex-col justify-between">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-[40px] group-hover:bg-indigo-500/20 transition-all"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-indigo-500/20 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                <Activity className="text-indigo-400" size={20} />
              </div>
              <h3 className="font-bold text-lg text-white tracking-wide">{t.theme}</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setTheme('dark')}
                className={cn("flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border transition-all duration-300 relative", theme === 'dark' ? "bg-indigo-600/20 border-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.2)]" : "bg-black/30 border-white/5 text-slate-400 hover:border-white/20")}>
                {theme === 'dark' && <div className="absolute top-3 right-3"><Check size={16} className="text-indigo-400" /></div>}
                <div className="w-10 h-10 rounded-full bg-[#020617] border-2 border-slate-700 shadow-inner"></div>
                <span className="font-bold tracking-wide">{t.darkMode}</span>
              </button>
              <button onClick={() => setTheme('light')}
                className={cn("flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border transition-all duration-300 relative", theme === 'light' ? "bg-indigo-600/20 border-indigo-500 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.2)]" : "bg-black/30 border-white/5 text-slate-400 hover:border-white/20")}>
                {theme === 'light' && <div className="absolute top-3 right-3"><Check size={16} className="text-indigo-400" /></div>}
                <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-300 shadow-sm"></div>
                <span className="font-bold tracking-wide">{t.lightMode}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-4 text-center font-medium">TrustIDS is optimized for Dark Mode SOC environments.</p>
          </div>
        </motion.div>

        {/* Alert Preferences */}
        <motion.div variants={itemVariants} className="glass-panel p-6 rounded-3xl relative overflow-hidden group border border-white/5 hover:border-amber-500/30 transition-all duration-500">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/10 rounded-full blur-[40px] group-hover:bg-amber-500/20 transition-all"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                <Bell className="text-amber-400" size={20} />
              </div>
              <h3 className="font-bold text-lg text-white tracking-wide">{t.notificationSettings}</h3>
            </div>
            
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-black/30 border border-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck size={16} className="text-amber-400" />
                  <p className="text-sm font-bold text-slate-200">Ngưỡng cảnh báo tối thiểu</p>
                </div>
                <select value={alertSeverityThreshold} onChange={(e) => setAlertSeverityThreshold(e.target.value as AlertSeverity)}
                  className="w-full mt-2 rounded-xl bg-black/50 border border-white/10 px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50">
                  <option value="Critical">Critical — Chỉ sự cố cực kỳ nghiêm trọng</option>
                  <option value="High">High — Trở lên</option>
                  <option value="Medium">Medium — Trở lên (Khuyến nghị)</option>
                  <option value="Low">Low — Tất cả cảnh báo (Khuyên không dùng)</option>
                </select>
              </div>

              <div className="p-5 rounded-2xl bg-black/30 border border-white/5">
                <div className="flex items-center gap-2 mb-4">
                  <Activity size={16} className="text-blue-400" />
                  <p className="text-sm font-bold text-slate-200">Tần suất báo cáo</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'realtime', label: 'Realtime', desc: 'Gửi ngay lập tức' },
                    { value: 'hourly', label: 'Hàng giờ', desc: 'Tóm tắt mỗi giờ' },
                    { value: 'daily', label: 'Hàng ngày', desc: 'Tóm tắt mỗi 8h sáng' },
                    { value: 'weekly', label: 'Hàng tuần', desc: 'Báo cáo đầu tuần' },
                  ].map(opt => (
                    <button key={opt.value} type="button" onClick={() => setAlertDigest(opt.value as AlertDigest)}
                      className={cn("rounded-xl border p-3 text-left transition-all", alertDigest === opt.value ? "bg-amber-600/20 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]" : "bg-black/40 border-white/5 hover:border-white/20")}>
                      <div className={cn("font-bold text-sm", alertDigest === opt.value ? "text-amber-400" : "text-slate-300")}>{opt.label}</div>
                      <div className="mt-1 text-[11px] text-slate-500">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Security Settings */}
        <motion.div variants={itemVariants} className="glass-panel p-6 rounded-3xl relative overflow-hidden group border border-white/5 hover:border-emerald-500/30 transition-all duration-500">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-[40px] group-hover:bg-emerald-500/20 transition-all"></div>
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                <Lock className="text-emerald-400" size={20} />
              </div>
              <h3 className="font-bold text-lg text-white tracking-wide">{t.security}</h3>
            </div>
            
            <div className="space-y-4 flex-1">
              <div className="p-5 rounded-2xl bg-black/30 border border-white/5 flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <ShieldCheck size={16} className="text-emerald-400" />
                    <p className="text-sm font-bold text-slate-200">{t.twoFactor}</p>
                    <button onClick={() => setShow2FAModal(true)} className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all">Setup</button>
                  </div>
                  <p className="text-xs text-slate-400">Yêu cầu mã xác thực Authenticator khi đăng nhập.</p>
                </div>
                <Toggle label="" enabled={twoFactorEnabled} onChange={(val) => handleToggleTwoFactor(val)} theme={theme} />
              </div>

              <div className="p-5 rounded-2xl bg-black/30 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Key size={16} className="text-purple-400" />
                  <p className="text-sm font-bold text-slate-200">Bảo mật Server (API Key)</p>
                </div>
                <p className="text-xs text-slate-400 mb-4">Các Agent sử dụng API key động theo từng Server để kết nối an toàn.</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                    <Server size={14} />
                    <span>{serverCount === 0 ? 'Chưa có server' : `${serverCount} server Active`}</span>
                  </div>
                  <button onClick={() => setActiveTab('agents')} className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 border border-purple-500/50 text-xs font-bold transition-all shadow-[0_0_10px_rgba(168,85,247,0.2)]">
                    Quản lý Agent
                  </button>
                </div>
              </div>
            </div>
            
            <AnimatePresence>
              {(securityMessage || securityError || saveMessage || saveError) && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className={cn("mt-4 rounded-xl border px-4 py-3 text-sm font-bold flex items-center justify-center", (securityError || saveError) ? "border-rose-500/30 bg-rose-500/10 text-rose-400" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400")}>
                  {securityError || saveError || securityMessage || saveMessage}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      <motion.div variants={itemVariants} className="flex justify-end pt-4">
        <button
          type="button"
          onClick={handleSaveAlertPreferences}
          disabled={saveLoading}
          className="px-8 py-3.5 rounded-2xl font-black text-sm transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)] flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white disabled:opacity-50 disabled:shadow-none"
        >
          {saveLoading ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Đang lưu...</>
          ) : (
            <>Lưu thay đổi cấu hình</>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
};
