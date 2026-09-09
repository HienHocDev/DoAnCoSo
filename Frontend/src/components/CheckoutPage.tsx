import React, { useState, useEffect } from 'react';
import { ArrowLeft, ShieldCheck, CreditCard, Loader2, CheckCircle2, QrCode, Copy, Check, RefreshCw, Smartphone, Clock, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { PaymentApi } from '../services/api';

const VIETQR_BANK = { bankId: 'MB', accountNo: '0123456789', accountName: 'CONG TY TRUSTIDS', template: 'compact2' };

function buildVietQRUrl(amount: number, description: string): string {
  const { bankId, accountNo, accountName, template } = VIETQR_BANK;
  const desc = encodeURIComponent(description.slice(0, 25));
  return `https://img.vietqr.io/image/${bankId}-${accountNo}-${template}.png?amount=${amount}&addInfo=${desc}&accountName=${encodeURIComponent(accountName)}`;
}

const VNPAY_DEMO = {
  atm: { bank: 'NCB', cardNo: '9704198526191432198', name: 'NGUYEN VAN A', issued: '07/15', otp: '123456' },
  visa: { cardNo: '4456530000001005', name: 'NGUYEN VAN A', expiry: '01/25', cvv: '123', otp: '123456' },
};

type VnpayTab = 'atm' | 'visa';

function genOrderCode(): string {
  return `CM${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

interface Plan { id: string; name: string; price: string; billingPeriod: string; description?: string; }

interface CheckoutPageProps {
  theme: Theme;
  plan: Plan;
  onBack: () => void;
  onPaymentSuccess: (orderId: string, planName: string, amount: number) => void;
}

type PaymentMethod = 'vietqr' | 'vnpay';

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const CheckoutPage = ({ theme, plan, onBack, onPaymentSuccess }: CheckoutPageProps) => {
  const [method, setMethod] = useState<PaymentMethod>('vietqr');
  const [vnpayTab, setVnpayTab] = useState<VnpayTab>('atm');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [orderCode] = useState(genOrderCode);
  const [qrLoaded, setQrLoaded] = useState(false);
  const [qrError, setQrError] = useState(false);
  const [seconds, setSeconds] = useState(15 * 60);

  const price = typeof plan.price === 'string' ? parseInt(plan.price.replace(/\D/g, ''), 10) || 0 : Number(plan.price) || 0;
  const finalPrice = plan.billingPeriod === 'yearly' ? Math.round(price * 12 * 0.8) : price;
  const transferContent = `${orderCode} GOI ${plan.name.toUpperCase()}`;
  const qrUrl = buildVietQRUrl(finalPrice, transferContent);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setInterval(() => setSeconds((s: number) => s - 1), 1000);
    return () => clearInterval(t);
  }, [seconds]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(null), 2000); });
  };

  const handleDemoSuccess = async () => {
    setLoading(true);
    try {
      const paymentMethod = method === 'vietqr' ? 'VietQR' : 'VNPay Demo';
      const res = await PaymentApi.demoConfirm(orderCode, plan.name, finalPrice, paymentMethod, plan.billingPeriod);
      if (res.success && res.data) {
        onPaymentSuccess(res.data.orderId || orderCode, plan.name, finalPrice);
      } else {
        const errMsg = res.message || 'Lỗi không xác định';
        if (errMsg.includes('tạm thời') || errMsg.includes('2FA') || errMsg.includes('token')) alert('Lỗi xác thực 2FA: Token không hợp lệ. Vui lòng đăng nhập lại và xác thực 2FA.');
        else if (errMsg.includes('tenant') || errMsg.includes('Tenant') || errMsg.includes('xác định')) alert('Lỗi tenant: Không xác định được workspace. Vui lòng đăng xuất và đăng nhập lại.');
        else if (errMsg.includes('404') || errMsg.includes('not found') || errMsg.includes('endpoint')) alert('Backend chưa cập nhật endpoint mới.\nVui lòng restart backend (Ctrl+C rồi dotnet run).');
        else if (errMsg.includes('Unauthorized') || errMsg.includes('401')) alert(`Lỗi xác thực: ${errMsg}\n\nVui lòng đăng xuất và đăng nhập lại.`);
        else alert(`Lỗi lưu giao dịch: ${errMsg}`);
        setLoading(false);
      }
    } catch (err: any) { alert('Không kết nối được backend tại localhost:5000.\nKiểm tra backend đang chạy chưa.'); setLoading(false); }
  };

  const dark = theme === 'dark';
  const card = dark ? 'glass-panel rounded-3xl border border-white/5 shadow-inner' : 'bg-white rounded-3xl border border-slate-200 shadow-sm';
  const tabBtn = (active: boolean) => cn('flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all', active ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]" : dark ? "text-slate-400 hover:text-white hover:bg-white/5" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100");

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-2xl mx-auto py-10 px-4 space-y-6 relative">
      <div className="absolute top-0 right-1/2 translate-x-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      <motion.button variants={itemVariants} onClick={onBack} className={cn("flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors mb-4 px-4 py-2 rounded-full border border-white/10 shadow-inner", dark ? "text-slate-400 hover:text-white bg-white/5" : "text-slate-500 hover:text-slate-900 bg-slate-100")}>
        <ArrowLeft size={14} /> Quay lại cấu hình
      </motion.button>

      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide mb-2">Thanh Toán</h1>
        <p className="text-slate-400 text-sm font-bold">Vui lòng hoàn tất quá trình thanh toán để kích hoạt gói dịch vụ</p>
      </motion.div>

      {/* Order Summary */}
      <motion.div variants={itemVariants} className={cn(card, "p-8 relative overflow-hidden bg-gradient-to-br from-blue-900/20 to-purple-900/20")}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[40px] pointer-events-none" />
        <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-6 flex items-center gap-2 relative z-10"><ShieldCheck size={14} /> Chi tiết đơn hàng</p>
        <div className="flex items-start justify-between relative z-10">
          <div>
            <p className="text-2xl font-black text-white mb-2">{plan.name}</p>
            {plan.description && <p className="text-xs font-bold text-slate-400">{plan.description}</p>}
          </div>
          <span className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-inner">
            {plan.billingPeriod === 'yearly' ? 'Hàng năm' : 'Hàng tháng'}
          </span>
        </div>
        <div className="border-t border-white/10 mt-6 pt-6 flex justify-between items-center relative z-10">
          <span className="text-xs font-black uppercase tracking-widest text-slate-300">Tổng thanh toán</span>
          <span className="text-3xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
            {finalPrice.toLocaleString('vi-VN')} <span className="text-sm font-bold text-slate-400 ml-1">VND</span>
          </span>
        </div>
      </motion.div>

      {/* Method Selector */}
      <motion.div variants={itemVariants} className={cn(card, "p-8")}>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6">Chọn phương thức thanh toán</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className={cn("flex flex-col gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all relative overflow-hidden group", method === 'vietqr' ? "border-rose-500 bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.2)]" : dark ? "border-white/5 bg-black/20 hover:border-white/10 hover:bg-white/5" : "border-slate-200 bg-slate-50 hover:border-slate-300")}>
            <input type="radio" name="method" value="vietqr" checked={method === 'vietqr'} onChange={() => setMethod('vietqr')} className="hidden" />
            <div className="flex items-center justify-between">
              <div className="w-12 h-10 bg-gradient-to-r from-rose-500 to-rose-700 rounded-xl flex items-center justify-center shadow-inner"><QrCode size={20} className="text-white" /></div>
              <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors", method === 'vietqr' ? "border-rose-500" : "border-slate-500")}>{method === 'vietqr' && <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />}</div>
            </div>
            <div>
              <p className={cn("font-black text-sm transition-colors", method === 'vietqr' ? "text-rose-400" : dark ? "text-white" : "text-slate-900")}>Chuyển Khoản VietQR</p>
              <p className="text-[10px] font-bold text-slate-500 mt-1">Mọi ứng dụng ngân hàng</p>
            </div>
          </label>
          <label className={cn("flex flex-col gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all relative overflow-hidden group", method === 'vnpay' ? "border-blue-500 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]" : dark ? "border-white/5 bg-black/20 hover:border-white/10 hover:bg-white/5" : "border-slate-200 bg-slate-50 hover:border-slate-300")}>
            <input type="radio" name="method" value="vnpay" checked={method === 'vnpay'} onChange={() => setMethod('vnpay')} className="hidden" />
            <div className="flex items-center justify-between">
              <div className="w-12 h-10 bg-gradient-to-r from-blue-600 to-indigo-800 rounded-xl flex items-center justify-center shadow-inner"><span className="text-white text-[10px] font-black uppercase tracking-widest">VNPay</span></div>
              <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors", method === 'vnpay' ? "border-blue-500" : "border-slate-500")}>{method === 'vnpay' && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}</div>
            </div>
            <div>
              <p className={cn("font-black text-sm transition-colors", method === 'vnpay' ? "text-blue-400" : dark ? "text-white" : "text-slate-900")}>Thanh Toán VNPay</p>
              <p className="text-[10px] font-bold text-slate-500 mt-1">Thẻ ATM / Visa / Master</p>
            </div>
          </label>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {method === 'vietqr' && (
          <motion.div key="vietqr" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={cn(card, "p-8")}>
            <div className="flex items-center justify-between mb-8">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500"><QrCode size={12} className="inline mr-1" /> Quét mã để thanh toán</p>
              <div className={cn("flex items-center gap-1.5 text-xs font-mono font-black px-4 py-1.5 rounded-full border shadow-inner transition-colors", seconds > 60 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse")}>
                <Clock size={12} /> {seconds > 0 ? formatTime(seconds) : 'Hết hạn'}
              </div>
            </div>
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="relative rounded-3xl p-4 bg-white shrink-0 shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                {!qrLoaded && !qrError && <div className="w-56 h-56 flex items-center justify-center"><RefreshCw size={32} className="text-slate-300 animate-spin" /></div>}
                {qrError && <div className="w-56 h-56 flex flex-col items-center justify-center gap-3"><AlertCircle size={32} className="text-rose-400" /><p className="text-xs font-bold text-slate-500 text-center uppercase tracking-widest">Lỗi Tải Mã QR</p></div>}
                <img src={qrUrl} alt="VietQR" className={cn("w-56 h-56 object-contain rounded-2xl", (!qrLoaded || qrError) && "hidden")} onLoad={() => setQrLoaded(true)} onError={() => { setQrError(true); setQrLoaded(false); }} />
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-rose-500 to-rose-700 text-white text-[10px] font-black uppercase tracking-widest px-6 py-2 rounded-xl shadow-lg border border-white/20">VietQR</div>
              </div>
              <div className="flex-1 space-y-3 w-full">
                <InfoRow label="Ngân Hàng" value="MB Bank" theme={theme} />
                <InfoRow label="Số Tài Khoản" value={VIETQR_BANK.accountNo} theme={theme} onCopy={() => copyText(VIETQR_BANK.accountNo, 'acc')} copied={copied === 'acc'} />
                <InfoRow label="Chủ Tài Khoản" value={VIETQR_BANK.accountName} theme={theme} />
                <InfoRow label="Số Tiền" value={`${finalPrice.toLocaleString('vi-VN')} VND`} theme={theme} onCopy={() => copyText(String(finalPrice), 'amt')} copied={copied === 'amt'} highlight />
                <InfoRow label="Nội Dung" value={transferContent} theme={theme} onCopy={() => copyText(transferContent, 'desc')} copied={copied === 'desc'} highlight />
              </div>
            </div>
            <div className={cn("mt-8 rounded-2xl p-6 border shadow-inner", dark ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-200")}>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Hướng dẫn thanh toán</p>
              {['Mở ứng dụng Mobile Banking trên điện thoại', 'Chọn tính năng "Quét QR"', 'Quét mã QR hiển thị bên trên hoặc nhập thông tin thủ công', 'Kiểm tra chính xác số tiền & nội dung chuyển khoản trước khi xác nhận'].map((s, i) => (
                <div key={i} className="flex items-start gap-3 text-xs font-bold text-slate-300 mb-3 last:mb-0">
                  <span className={cn("w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 border", dark ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-rose-100 text-rose-600 border-rose-200")}>{i + 1}</span> {s}
                </div>
              ))}
            </div>
            <div className="flex items-start gap-3 mt-4 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-2xl px-5 py-4 shadow-inner">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>Vui lòng nhập <strong>đúng nội dung chuyển khoản</strong> để hệ thống tự động xác nhận giao dịch.</span>
            </div>
            <button onClick={handleDemoSuccess} disabled={loading} className={cn("w-full mt-6 py-4 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(225,29,72,0.4)] border border-white/20", "bg-gradient-to-r from-rose-600 to-rose-700 text-white hover:brightness-110", loading && "opacity-70 cursor-not-allowed")}>
              {loading ? <><Loader2 size={16} className="animate-spin" /> Đang Xác Nhận...</> : <><Smartphone size={16} /> Tôi Đã Chuyển Khoản Xong</>}
            </button>
          </motion.div>
        )}

        {method === 'vnpay' && (
          <motion.div key="vnpay" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={cn(card, "p-8")}>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6"><CreditCard size={12} className="inline mr-1" /> Thanh toán trực tuyến VNPay</p>
            <div className="flex items-center gap-3 mb-6 px-4 py-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs font-bold text-blue-400 shadow-inner">
              <AlertCircle size={16} className="shrink-0" /> Môi trường Demo — Vui lòng sử dụng thông tin thẻ test cung cấp bên dưới.
            </div>
            <div className={cn("flex gap-2 p-1.5 rounded-2xl mb-6 shadow-inner border", dark ? "bg-black/20 border-white/5" : "bg-slate-100 border-slate-200")}>
              <button className={tabBtn(vnpayTab === 'atm')} onClick={() => setVnpayTab('atm')}>🏦 Thẻ ATM Nội Địa</button>
              <button className={tabBtn(vnpayTab === 'visa')} onClick={() => setVnpayTab('visa')}>💳 Thẻ Visa/Master</button>
            </div>
            <div className="space-y-3 mb-8">
              {vnpayTab === 'atm' ? (
                <>
                  <InfoRow label="Ngân Hàng" value={VNPAY_DEMO.atm.bank} theme={theme} />
                  <InfoRow label="Số Thẻ" value={VNPAY_DEMO.atm.cardNo} theme={theme} onCopy={() => copyText(VNPAY_DEMO.atm.cardNo, 'atm-card')} copied={copied === 'atm-card'} highlight />
                  <InfoRow label="Chủ Thẻ" value={VNPAY_DEMO.atm.name} theme={theme} onCopy={() => copyText(VNPAY_DEMO.atm.name, 'atm-name')} copied={copied === 'atm-name'} />
                  <InfoRow label="Phát Hành" value={VNPAY_DEMO.atm.issued} theme={theme} onCopy={() => copyText(VNPAY_DEMO.atm.issued, 'atm-issued')} copied={copied === 'atm-issued'} />
                  <InfoRow label="OTP" value={VNPAY_DEMO.atm.otp} theme={theme} onCopy={() => copyText(VNPAY_DEMO.atm.otp, 'atm-otp')} copied={copied === 'atm-otp'} highlight />
                </>
              ) : (
                <>
                  <InfoRow label="Số Thẻ" value={VNPAY_DEMO.visa.cardNo} theme={theme} onCopy={() => copyText(VNPAY_DEMO.visa.cardNo, 'visa-card')} copied={copied === 'visa-card'} highlight />
                  <InfoRow label="Chủ Thẻ" value={VNPAY_DEMO.visa.name} theme={theme} onCopy={() => copyText(VNPAY_DEMO.visa.name, 'visa-name')} copied={copied === 'visa-name'} />
                  <InfoRow label="Hết Hạn" value={VNPAY_DEMO.visa.expiry} theme={theme} onCopy={() => copyText(VNPAY_DEMO.visa.expiry, 'visa-exp')} copied={copied === 'visa-exp'} />
                  <InfoRow label="CVV" value={VNPAY_DEMO.visa.cvv} theme={theme} onCopy={() => copyText(VNPAY_DEMO.visa.cvv, 'visa-cvv')} copied={copied === 'visa-cvv'} highlight />
                  <InfoRow label="OTP" value={VNPAY_DEMO.visa.otp} theme={theme} onCopy={() => copyText(VNPAY_DEMO.visa.otp, 'visa-otp')} copied={copied === 'visa-otp'} highlight />
                </>
              )}
            </div>
            <button onClick={handleDemoSuccess} disabled={loading} className={cn("w-full py-4 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)] border border-white/20", "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:brightness-110", loading && "opacity-70 cursor-not-allowed")}>
              {loading ? <><Loader2 size={16} className="animate-spin" /> Đang Xử Lý...</> : <><CreditCard size={16} /> Thanh Toán VNPay Demo</>}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 mt-8">
        <ShieldCheck size={14} className="text-emerald-400" /> Thanh toán bảo mật SSL 256-bit
      </div>
    </motion.div>
  );
};

const InfoRow = ({ label, value, theme, onCopy, copied, highlight }: any) => {
  const dark = theme === 'dark';
  return (
    <div className={cn("flex items-center justify-between gap-4 rounded-xl px-4 py-3 border shadow-inner transition-colors", highlight ? dark ? "bg-blue-500/10 border-blue-500/30" : "bg-blue-50 border-blue-200" : dark ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-200")}>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{label}</p>
        <p className={cn("text-sm font-bold truncate", highlight ? "text-blue-400" : dark ? "text-white" : "text-slate-800")}>{value}</p>
      </div>
      {onCopy && (
        <button onClick={onCopy} className={cn("shrink-0 p-2 rounded-xl transition-all border shadow-inner", copied ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" : dark ? "text-slate-400 bg-white/5 border-white/10 hover:text-white hover:bg-white/10" : "text-slate-500 bg-slate-100 border-slate-200 hover:bg-slate-200")} title="Sao chép">
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      )}
    </div>
  );
};

export default CheckoutPage;
