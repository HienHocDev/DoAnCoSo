import React, { useState, useEffect, useRef } from 'react';
import { User, Shield, Lock, Camera, Eye, EyeOff, Check, X, Smartphone, ShieldCheck, Mail, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { AuthApi } from '../services/api';
import { optimizeImage } from '../utils/imageUtils';

interface AccountProps {
  theme: Theme;
  t: any;
  show2FAModal: boolean;
  setShow2FAModal: (show: boolean) => void;
  is2FAEnabled: boolean;
  setIs2FAEnabled: (v: boolean) => void;
  user: any;
  onUserUpdate: (user: any) => void;
}

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const Account = ({ theme, t, show2FAModal, setShow2FAModal, is2FAEnabled, setIs2FAEnabled, user, onUserUpdate }: AccountProps) => {
  const [userInfo, setUserInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');
  const [securitySaving, setSecuritySaving] = useState(false);
  const [securityMessage, setSecurityMessage] = useState('');
  const [securityError, setSecurityError] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { fetchUserInfo(); }, []);
  useEffect(() => { if (userInfo?.avatarUrl) setAvatarPreview(userInfo.avatarUrl); }, [userInfo?.avatarUrl]);

  const prevTwoFactorRef = useRef(user?.twoFactorEnabled);
  useEffect(() => {
    if (user?.twoFactorEnabled === prevTwoFactorRef.current) return;
    prevTwoFactorRef.current = user?.twoFactorEnabled;
    void fetchUserInfo();
  }, [user?.twoFactorEnabled]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return alert('Vui lòng chọn file ảnh.');
    if (file.size > 5 * 1024 * 1024) return alert('Ảnh phải nhỏ hơn 5MB.');
    setAvatarUploading(true);
    try {
      const optimized = await optimizeImage(file, { maxWidth: 256, maxHeight: 256, maxSizeKB: 100 });
      const res = await AuthApi.uploadAvatar(optimized.dataUrl);
      if (res.success) {
        const updatedUser = { ...userInfo, avatarUrl: optimized.dataUrl };
        setUserInfo(updatedUser); setAvatarPreview(optimized.dataUrl); onUserUpdate?.(updatedUser);
      } else alert(res.message || 'Upload avatar thất bại.');
    } catch { alert('Lỗi khi upload avatar.'); } 
    finally { setAvatarUploading(false); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };

  const handleRemoveAvatar = async () => {
    setAvatarUploading(true);
    try {
      const res = await AuthApi.uploadAvatar(null);
      if (res.success) {
        const updatedUser = { ...userInfo, avatarUrl: null };
        setUserInfo(updatedUser); setAvatarPreview(null); onUserUpdate?.(updatedUser);
      }
    } finally { setAvatarUploading(false); }
  };

  const fetchUserInfo = async () => {
    try { const response = await AuthApi.getMe(); if (response.success) setUserInfo(response.data); } 
    catch (error) { console.error('Failed to fetch user info:', error); }
  };

  const handleSaveProfile = async () => {
    if (!userInfo?.id) return;
    setSaveLoading(true); setSaveSuccess('');
    try {
      const response = await AuthApi.updateProfile(userInfo.id, { fullName: userInfo.fullName });
      if (response.success) {
        setSaveSuccess('Lưu thông tin thành công!');
        setTimeout(() => setSaveSuccess(''), 3000);
      }
    } catch (error) { console.error('Failed to save profile:', error); } 
    finally { setSaveLoading(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(''); setPasswordSuccess('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) return setPasswordError('Mật khẩu mới không khớp!');
    if (passwordForm.newPassword.length < 6) return setPasswordError('Mật khẩu mới phải có ít nhất 6 ký tự!');
    
    setLoading(true);
    try {
      const response = await AuthApi.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      if (response.success) {
        setPasswordSuccess('Đổi mật khẩu thành công!');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => { setShowChangePassword(false); setPasswordSuccess(''); }, 2000);
      } else setPasswordError(response.message || 'Đổi mật khẩu thất bại!');
    } catch (error: any) { setPasswordError(error.response?.data?.message || 'Đổi mật khẩu thất bại!'); } 
    finally { setLoading(false); }
  };

  const handleToggleSecurity = async (field: 'twoFactorEnabled' | 'sessionTimeoutEnabled', value: boolean) => {
    if (!userInfo) return;
    if (field === 'twoFactorEnabled') return setShow2FAModal(true);

    const updatedUser = { ...userInfo, [field]: value };
    setUserInfo(updatedUser); setSecuritySaving(true); setSecurityMessage(''); setSecurityError('');
    try {
      const response = await AuthApi.updateSecuritySettings({
        twoFactorEnabled: updatedUser.twoFactorEnabled ?? false,
        sessionTimeoutEnabled: updatedUser.sessionTimeoutEnabled ?? false,
        sessionTimeoutMinutes: updatedUser.sessionTimeoutMinutes ?? 30,
      });
      if (response.success && response.data) {
        setUserInfo(response.data); onUserUpdate?.(response.data);
        setSecurityMessage('Đã cập nhật cài đặt bảo mật.'); setTimeout(() => setSecurityMessage(''), 2500);
      } else {
        setUserInfo(userInfo); setSecurityError(response.message || 'Cập nhật cài đặt bảo mật thất bại.');
      }
    } catch (error: any) {
      setUserInfo(userInfo); setSecurityError(error?.message || 'Cập nhật cài đặt bảo mật thất bại.');
    } finally { setSecuritySaving(false); }
  };

  const passwordStrength = (password: string) => {
    if (!password) return { strength: 0, label: '', color: '' };
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    if (strength <= 2) return { strength, label: 'Yếu', color: 'bg-rose-500 shadow-[0_0_10px_#f43f5e]' };
    if (strength <= 3) return { strength, label: 'Trung bình', color: 'bg-amber-500 shadow-[0_0_10px_#f59e0b]' };
    return { strength, label: 'Mạnh', color: 'bg-emerald-500 shadow-[0_0_10px_#10b981]' };
  };
  const strength = passwordStrength(passwordForm.newPassword);

  const inputCls = "w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-medium";

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-6xl mx-auto space-y-6 relative">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide">
            Tài Khoản Của Tôi
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium tracking-wide">
            Quản lý thông tin cá nhân và cài đặt bảo mật
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Avatar & Profile Card */}
        <motion.div variants={itemVariants} className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-8 rounded-3xl border border-white/5 relative overflow-hidden flex flex-col items-center text-center">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-500/10 to-transparent -z-10" />
            
            <div className="relative group mb-6">
              <div className="w-40 h-40 rounded-full flex items-center justify-center border-4 border-black/40 bg-slate-900 shadow-[0_0_30px_rgba(59,130,246,0.15)] overflow-hidden relative z-10">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={64} className="text-slate-600" />
                )}
                {avatarUploading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                    <RefreshCw size={24} className="animate-spin text-blue-400" />
                  </div>
                )}
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm" onClick={() => fileInputRef.current?.click()}>
                  <Camera size={24} className="text-white drop-shadow-md" />
                </div>
              </div>
              
              {avatarPreview && !avatarUploading && (
                <button onClick={handleRemoveAvatar} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-rose-500 border-2 border-slate-900 text-white flex items-center justify-center hover:bg-rose-600 hover:scale-110 transition-all z-20 shadow-lg" title="Xóa avatar">
                  <X size={14} />
                </button>
              )}
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleAvatarChange} />
            </div>

            <h3 className="text-2xl font-black text-white">{userInfo?.fullName || 'User Name'}</h3>
            <p className="text-sm text-slate-400 font-mono mt-1 mb-6">{userInfo?.email || 'email@example.com'}</p>
            
            <div className="w-full space-y-3">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-black/40 border border-white/5">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Trạng Thái</span>
                <span className="text-xs font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_5px_#34d399]" /> Active
                </span>
              </div>
              <div className="flex items-center justify-between p-4 rounded-2xl bg-black/40 border border-white/5">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Vai Trò</span>
                <span className="text-xs font-black text-blue-400 uppercase tracking-widest bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20">{userInfo?.role || 'User'}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Details & Security */}
        <motion.div variants={itemVariants} className="lg:col-span-8 space-y-6">
          
          {/* Personal Information */}
          <div className="glass-panel p-8 rounded-3xl border border-white/5 relative overflow-hidden">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
              <User size={14} className="text-blue-400" /> Thông Tin Cơ Bản
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Họ và tên</label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input type="text" value={userInfo?.fullName || ''} onChange={(e) => setUserInfo({...userInfo, fullName: e.target.value})} className={cn(inputCls, 'pl-11')} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Địa chỉ Email</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" />
                  <input type="email" value={userInfo?.email || ''} disabled className={cn(inputCls, 'pl-11 opacity-50 cursor-not-allowed bg-black/60')} />
                </div>
              </div>
            </div>

            <AnimatePresence>
              {saveSuccess && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-6">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center justify-center gap-2 text-sm font-bold text-emerald-400">
                    <Check size={16} /> {saveSuccess}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-8 flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-white/5">
              <button onClick={() => setShowChangePassword(!showChangePassword)}
                className="px-6 py-3 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5">
                <Lock size={16} /> Đổi Mật Khẩu
              </button>
              <button onClick={handleSaveProfile} disabled={saveLoading}
                className="px-6 py-3 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] disabled:opacity-50">
                {saveLoading ? <><RefreshCw size={16} className="animate-spin" /> Đang lưu...</> : <><Save size={16} /> Lưu Thay Đổi</>}
              </button>
            </div>
          </div>

          {/* Change Password Section */}
          <AnimatePresence>
            {showChangePassword && (
              <motion.div initial={{ opacity: 0, y: -20, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -20, height: 0 }} className="overflow-hidden">
                <div className="glass-panel p-8 rounded-3xl border border-blue-500/30 relative bg-blue-500/5 shadow-[0_0_30px_rgba(59,130,246,0.1)]">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-xs font-black uppercase tracking-widest text-blue-400 flex items-center gap-2">
                      <ShieldCheck size={14} /> Cập Nhật Mật Khẩu
                    </h4>
                    <button onClick={() => setShowChangePassword(false)} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                      <X size={14} />
                    </button>
                  </div>

                  <form onSubmit={handleChangePassword} className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Mật khẩu hiện tại</label>
                      <div className="relative">
                        <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input type={showCurrentPassword ? "text" : "password"} value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})} required className={cn(inputCls, 'pl-11 pr-12')} placeholder="••••••••" />
                        <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                          {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Mật khẩu mới</label>
                        <div className="relative">
                          <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                          <input type={showNewPassword ? "text" : "password"} value={passwordForm.newPassword} onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})} required minLength={6} className={cn(inputCls, 'pl-11 pr-12')} placeholder="••••••••" />
                          <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                            {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        {passwordForm.newPassword && (
                          <div className="pt-2 px-1 space-y-1.5">
                            <div className="flex gap-1 h-1.5">
                              {[1, 2, 3, 4, 5].map((lvl) => (
                                <div key={lvl} className={cn("flex-1 rounded-full transition-all duration-300", lvl <= strength.strength ? strength.color : 'bg-white/10')} />
                              ))}
                            </div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Độ mạnh: <span className={cn(strength.strength <= 2 ? 'text-rose-400' : strength.strength <= 3 ? 'text-amber-400' : 'text-emerald-400')}>{strength.label}</span></p>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Xác nhận mật khẩu</label>
                        <div className="relative">
                          <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                          <input type={showConfirmPassword ? "text" : "password"} value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} required className={cn(inputCls, 'pl-11 pr-12', passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword && "border-rose-500 focus:border-rose-500 focus:ring-rose-500/50")} placeholder="••••••••" />
                          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Messages */}
                    <AnimatePresence>
                      {passwordError && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                          <p className="text-sm font-bold text-rose-400 bg-rose-500/10 p-3 rounded-xl border border-rose-500/20 text-center">{passwordError}</p>
                        </motion.div>
                      )}
                      {passwordSuccess && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                          <p className="text-sm font-bold text-emerald-400 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 text-center">{passwordSuccess}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex justify-end gap-3 pt-4">
                      <button type="submit" disabled={loading || passwordForm.newPassword !== passwordForm.confirmPassword}
                        className="px-8 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all disabled:opacity-50 w-full sm:w-auto">
                        {loading ? <><RefreshCw size={16} className="animate-spin" /> Đang cập nhật...</> : <><Check size={16} /> Cập Nhật Mật Khẩu</>}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Security & Preferences */}
          <div className="glass-panel p-8 rounded-3xl border border-white/5 relative overflow-hidden">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
              <Shield size={14} className="text-amber-400" /> Cài Đặt Bảo Mật
            </h4>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between p-5 rounded-2xl bg-black/40 border border-white/5 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                    <Smartphone size={20} className="text-amber-400 drop-shadow-[0_0_5px_currentColor]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white mb-0.5">Xác thực 2 Bước (2FA)</p>
                    <p className="text-[10px] uppercase tracking-widest text-slate-500">Tăng cường bảo mật bằng Google Authenticator</p>
                  </div>
                </div>
                <button type="button" onClick={() => void handleToggleSecurity('twoFactorEnabled', !(userInfo?.twoFactorEnabled ?? false))} disabled={securitySaving}
                  className={cn("relative inline-flex h-7 w-12 items-center rounded-full transition-all border shrink-0",
                    (!!userInfo?.twoFactorEnabled || is2FAEnabled) ? "bg-amber-500 border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.4)]" : "bg-black/60 border-white/10"
                  )}>
                  <span className={cn("inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-sm", (!!userInfo?.twoFactorEnabled || is2FAEnabled) ? "translate-x-6" : "translate-x-1")} />
                </button>
              </div>

              <div className="flex items-center justify-between p-5 rounded-2xl bg-black/40 border border-white/5 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                    <Lock size={20} className="text-purple-400 drop-shadow-[0_0_5px_currentColor]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white mb-0.5">Tự động đăng xuất</p>
                    <p className="text-[10px] uppercase tracking-widest text-slate-500">Đăng xuất khi không hoạt động quá 30 phút</p>
                  </div>
                </div>
                <button type="button" onClick={() => void handleToggleSecurity('sessionTimeoutEnabled', !(userInfo?.sessionTimeoutEnabled ?? false))} disabled={securitySaving}
                  className={cn("relative inline-flex h-7 w-12 items-center rounded-full transition-all border shrink-0",
                    (userInfo?.sessionTimeoutEnabled ?? false) ? "bg-purple-500 border-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.4)]" : "bg-black/60 border-white/10"
                  )}>
                  <span className={cn("inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-sm", (userInfo?.sessionTimeoutEnabled ?? false) ? "translate-x-6" : "translate-x-1")} />
                </button>
              </div>

              <AnimatePresence>
                {(securityMessage || securityError) && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <p className={cn("text-sm font-bold p-3 rounded-xl border text-center", securityError ? "text-rose-400 bg-rose-500/10 border-rose-500/20" : "text-emerald-400 bg-emerald-500/10 border-emerald-500/20")}>
                      {securityError || securityMessage}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
