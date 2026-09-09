import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Smartphone, Lock, Mail, User, Building2, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { Theme, Language, AuthMode } from '../types';

// ── Falling stars (reuse từ LandingPage) ─────────────────────────────────────
const AUTH_STARS = Array.from({ length: 25 }, (_, i) => ({
  id: i,
  left:  `${(i * 4.1 + Math.sin(i) * 15 + 50) % 100}%`,
  delay: `${(i * 0.7) % 14}s`,
  dur:   `${9 + (i % 7) * 1.5}s`,
  size:  6 + (i % 5) * 2.5,
  sway:  (i % 2 === 0 ? 1 : -1) * (15 + (i % 4) * 10),
  color: ['rgba(59,130,246,0.5)','rgba(16,185,129,0.5)','rgba(99,102,241,0.5)','rgba(168,85,247,0.5)','rgba(255,255,255,0.4)'][i % 5],
}));

const StarSVG = ({ size, color }: { size: number; color: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} className="drop-shadow-[0_0_5px_currentColor]">
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
  </svg>
);

const AuthFallingStars = () => (
  <>
    <style>{`
      @keyframes authStarFall {
        0%   { transform: translateY(-30px) translateX(0);           opacity: 0; }
        8%   { opacity: 1; }
        88%  { opacity: 0.7; }
        100% { transform: translateY(105vh) translateX(var(--auth-sway)); opacity: 0; }
      }
      @keyframes authStarSpin {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
      }
    `}</style>
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {AUTH_STARS.map(s => (
        <div key={s.id} style={{
          position: 'absolute', top: '-30px', left: s.left, opacity: 0,
          animation: `authStarFall ${s.dur} ${s.delay} infinite ease-in-out`,
          ['--auth-sway' as any]: `${s.sway}px`,
        }}>
          <div style={{ animation: `authStarSpin ${s.dur} ${s.delay} infinite linear` }}>
            <StarSVG size={s.size} color={s.color} />
          </div>
        </div>
      ))}
    </div>
  </>
);

interface AuthFormProps {
  theme: Theme;
  language: Language;
  setLanguage: (lang: Language) => void;
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;
  setShowAuth: (show: boolean) => void;
  handleLogin: (email: string, password: string, twoFactorCode?: string) => Promise<{ success: boolean; message: string; requiresTwoFactor?: boolean }>;
  handleRegister: (companyName: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
  pending2FA: { email: string; password: string; tempToken: string } | null;
  setPending2FA: (v: { email: string; password: string; tempToken: string } | null) => void;
  handleLoginWith2FA: (code: string) => Promise<{ success: boolean; message: string }>;
  t: any;
}

const formVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25, staggerChildren: 0.1 } },
  exit: { opacity: 0, scale: 0.95, y: -20, transition: { duration: 0.2 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export const AuthForm = ({
  theme, language, setLanguage, authMode, setAuthMode, setShowAuth, handleLogin,
  handleRegister, pending2FA, setPending2FA, handleLoginWith2FA, t
}: AuthFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorError, setTwoFactorError] = useState('');
  const [verifying2FA, setVerifying2FA] = useState(false);

  const prevPendingRef = useRef(pending2FA);
  useEffect(() => {
    if (pending2FA && pending2FA !== prevPendingRef.current) {
      prevPendingRef.current = pending2FA;
      setStep('otp');
    }
    if (!pending2FA && prevPendingRef.current !== null) {
      prevPendingRef.current = null;
    }
  }, [pending2FA]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (authMode === 'register') {
        if (password !== confirmPassword) return setError('Mật khẩu xác nhận không khớp.');
        if (password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự.');
        const result = await handleRegister(companyName || fullName, email, password);
        if (!result.success) setError(result.message);
      } else {
        const result = await handleLogin(email, password);
        if (!result.success) setError(result.message);
      }
    } catch {
      setError('Lỗi kết nối. Vui lòng kiểm tra backend server.');
    } finally { setIsLoading(false); }
  };

  const onSubmitOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFactorCode || twoFactorCode.length < 6) return setTwoFactorError('Vui lòng nhập mã 6 chữ số.');
    setTwoFactorError(''); setVerifying2FA(true);
    try {
      const result = await handleLoginWith2FA(twoFactorCode);
      if (!result.success) setTwoFactorError(result.message);
    } catch { setTwoFactorError('Lỗi kết nối.'); } 
    finally { setVerifying2FA(false); }
  };

  // 2FA OTP Screen
  if (step === 'otp') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#030816]">
        <AuthFallingStars />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-900/20 via-[#030816] to-indigo-900/20 z-0"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none z-0"></div>
        
        <div className="absolute top-8 right-8 flex items-center gap-4 z-10">
          <button onClick={() => { setStep('credentials'); setTwoFactorCode(''); setTwoFactorError(''); setError(''); setPending2FA(null); }}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-xs font-bold shadow-[0_0_15px_rgba(255,255,255,0.05)]">
            ← Quay lại
          </button>
        </div>

        <motion.div variants={formVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-md p-8 sm:p-10 rounded-3xl glass-panel border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(59,130,246,0.3)] relative">
              <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping opacity-20"></div>
              <Smartphone size={36} className="text-blue-400 drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
            </div>
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 tracking-wide text-center">Xác Thực 2 Bước</h2>
            <p className="text-slate-400 text-sm mt-2 text-center">
              Mở Google Authenticator và nhập mã 6 số để tiếp tục
            </p>
          </div>

          {twoFactorError && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-bold text-center flex items-center justify-center gap-2">
              {twoFactorError}
            </motion.div>
          )}

          <form onSubmit={onSubmitOTP} className="space-y-6">
            <div className="space-y-3">
              <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={6} value={twoFactorCode} onChange={e => setTwoFactorCode(e.target.value.replace(/\D/g, ''))} autoFocus
                className="w-full text-center text-4xl tracking-[0.5em] font-mono font-black rounded-2xl px-4 py-6 bg-black/40 border border-white/10 text-white placeholder-slate-700 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all"
                placeholder="000000" />
            </div>

            <button type="submit" disabled={verifying2FA || twoFactorCode.length < 6}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:shadow-none mt-4">
              {verifying2FA ? (
                <><RefreshCw size={20} className="animate-spin" /> Đang kiểm tra...</>
              ) : 'Xác Nhận Đăng Nhập'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Main Auth Screen
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#030816]">
      <AuthFallingStars />
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-emerald-900/10 via-[#030816] to-blue-900/10 z-0"></div>
      <div className="absolute -top-20 -right-20 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      
      <div className="absolute top-8 right-8 flex items-center gap-3 z-10">
        <button onClick={() => setLanguage(language === 'en' ? 'vi' : 'en')}
          className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-xs font-bold shadow-[0_0_15px_rgba(255,255,255,0.05)]">
          {language === 'en' ? 'VI' : 'EN'}
        </button>
        <button onClick={() => setShowAuth(false)}
          className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-xs font-bold shadow-[0_0_15px_rgba(255,255,255,0.05)]">
          {language === 'en' ? 'Back' : 'Quay lại'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={authMode} variants={formVariants} initial="hidden" animate="visible" exit="exit" className="w-full max-w-md p-8 sm:p-10 rounded-3xl glass-panel border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] relative z-10 backdrop-blur-2xl">
          <motion.div variants={itemVariants} className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 p-[1px] mb-6 shadow-[0_0_30px_rgba(16,185,129,0.4)]">
              <div className="w-full h-full bg-[#030816] rounded-2xl flex items-center justify-center">
                <Shield className="text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" size={32} />
              </div>
            </div>
            <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 tracking-wide text-center">TrustIDS SOC</h1>
            <p className="text-slate-400 font-medium text-sm mt-2 text-center tracking-wide">
              {authMode === 'login' ? 'Next-Gen Security Operations Center' : 'Create your Secure Workspace'}
            </p>
          </motion.div>

          {error && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-bold text-center flex items-center justify-center gap-2">
              {error}
            </motion.div>
          )}

          <form onSubmit={onSubmit} className="space-y-5">
            <AnimatePresence>
              {authMode === 'register' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Tên Tổ Chức / Công Ty</label>
                  <div className="relative">
                    <Building2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all text-sm font-medium"
                      placeholder="TrustIDS Enterprise" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div variants={itemVariants} className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all text-sm font-medium"
                  placeholder="admin@trustids.vn" />
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-1">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Password</label>
                {authMode === 'login' && <button type="button" className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300">Quên mật khẩu?</button>}
              </div>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all text-sm font-medium tracking-widest"
                  placeholder="••••••••" />
              </div>
            </motion.div>

            <AnimatePresence>
              {authMode === 'register' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Xác Nhận Password</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-all text-sm font-medium tracking-widest"
                      placeholder="••••••••" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button variants={itemVariants} type="submit" disabled={isLoading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:shadow-none mt-6">
              {isLoading ? (
                <><RefreshCw size={20} className="animate-spin" /> Đang kết nối...</>
              ) : (
                <>{authMode === 'login' ? 'ĐĂNG NHẬP VÀO HỆ THỐNG' : 'TẠO WORKSPACE MIỄN PHÍ'} <ArrowRight size={18} /></>
              )}
            </motion.button>
          </form>

          <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-white/5 text-center">
            <button onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setError(''); setEmail(''); setPassword(''); setConfirmPassword(''); setCompanyName('');
              }}
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
              {authMode === 'login' ? (
                <span>Chưa có tài khoản? <span className="text-emerald-400 font-bold ml-1 hover:underline">Đăng ký ngay</span></span>
              ) : (
                <span>Đã có tài khoản? <span className="text-emerald-400 font-bold ml-1 hover:underline">Đăng nhập</span></span>
              )}
            </button>
          </motion.div>

          {authMode === 'login' && (
            <motion.div variants={itemVariants} className="mt-6 text-center">
              <p className="text-[11px] font-mono text-slate-500 bg-white/5 px-3 py-1.5 rounded-lg inline-block border border-white/5">
                Demo: admin@TrustIDS.vn / TrustIDS@2026
              </p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
