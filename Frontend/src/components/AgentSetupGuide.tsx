import React, { useState } from 'react';
import { Download, Server, Key, CheckCircle, Terminal, Copy, AlertCircle, ExternalLink, ShieldAlert, Cpu, Network } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';

interface AgentSetupGuideProps {
  theme: Theme;
  t: any;
}

const CodeBlock = ({ code, theme }: { code: string; theme: Theme }) => {
  const [copied, setCopied] = useState(false);
  const dark = theme === 'dark';

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group mt-2">
      <button
        onClick={copy}
        className={cn(
          "absolute top-3 right-3 p-2 rounded-lg border text-xs font-bold transition-all opacity-0 group-hover:opacity-100 shadow-inner z-10",
          copied
            ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
            : dark
              ? "bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10"
              : "bg-white border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
        )}
      >
        {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
      </button>
      <div className={cn("absolute inset-0 rounded-xl blur-[10px] pointer-events-none opacity-50 transition-opacity", dark ? "bg-black/50" : "bg-slate-200/50")} />
      <pre className={cn(
        "p-5 rounded-xl text-sm font-mono overflow-x-auto leading-relaxed relative z-0 border shadow-inner",
        dark ? "bg-[#0d1117] border-white/5 text-slate-300" : "bg-slate-900 border-slate-700 text-slate-100"
      )}>
        <code>{code}</code>
      </pre>
    </div>
  );
};

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const AgentSetupGuide = ({ theme, t }: AgentSetupGuideProps) => {
  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const dark = theme === 'dark';
  const cardClasses = dark ? 'glass-panel rounded-3xl border border-white/5 shadow-inner' : 'bg-white rounded-3xl border border-slate-200 shadow-sm';

  const steps = [
    {
      number: '1', title: 'Tải Agent', icon: Download, color: 'blue',
      description: 'Tải file thực thi của TrustIDS Agent về máy chủ cần giám sát',
      content: (
        <div className="space-y-4">
          <p className={cn("text-[11px] font-black uppercase tracking-widest", dark ? "text-slate-400" : "text-slate-500")}>Có 2 cách để tải agent:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={cn("p-5 rounded-2xl border transition-all hover:bg-white/5", dark ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-200")}>
              <div className="flex items-center gap-3 mb-3">
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shadow-inner", dark ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" : "bg-blue-100 text-blue-600 border border-blue-200")}><ExternalLink size={16} /></div>
                <p className={cn("text-sm font-black", dark ? "text-white" : "text-slate-900")}>Cách 1: Từ Dashboard</p>
              </div>
              <p className={cn("text-xs font-medium leading-relaxed", dark ? "text-slate-400" : "text-slate-600")}>Vào trang <strong>Tác nhân & Tài sản</strong>, chọn tab <strong>Máy chủ</strong> và nhấn nút <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Tải Agent</span></p>
            </div>
            <div className={cn("p-5 rounded-2xl border transition-all hover:bg-white/5", dark ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-200")}>
              <div className="flex items-center gap-3 mb-3">
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shadow-inner", dark ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" : "bg-purple-100 text-purple-600 border border-purple-200")}><Terminal size={16} /></div>
                <p className={cn("text-sm font-black", dark ? "text-white" : "text-slate-900")}>Cách 2: Download trực tiếp</p>
              </div>
              <p className={cn("text-xs font-medium mb-2", dark ? "text-slate-400" : "text-slate-600")}>Sử dụng URL API để tải trực tiếp trên server:</p>
              <CodeBlock code={`${BASE_URL}/api/download/agent`} theme={theme} />
            </div>
          </div>
        </div>
      ),
    },
    {
      number: '2', title: 'Thêm Server & Lấy API Key', icon: Key, color: 'emerald',
      description: 'Khởi tạo danh tính máy chủ trên hệ thống TrustIDS để cấp quyền',
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { step: '1', text: 'Vào trang Tác nhân & Tài sản', icon: Network },
              { step: '2', text: 'Nhấn nút + Thêm máy chủ', icon: Server },
              { step: '3', text: 'Nhập tên nhận diện server', icon: Terminal },
              { step: '4', text: 'Copy mã API Key được cấp', icon: Key },
            ].map((item, idx) => (
              <div key={idx} className={cn("p-4 rounded-xl border relative overflow-hidden group", dark ? "bg-black/20 border-white/5 hover:bg-white/5" : "bg-slate-50 border-slate-200 hover:bg-slate-100")}>
                <div className={cn("absolute -right-4 -bottom-4 opacity-10 transition-transform group-hover:scale-110", dark ? "text-white" : "text-slate-900")}><item.icon size={64} /></div>
                <span className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black mb-3 shadow-inner", dark ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-emerald-100 text-emerald-600 border border-emerald-200")}>{item.step}</span>
                <p className={cn("text-xs font-bold leading-relaxed relative z-10", dark ? "text-slate-300" : "text-slate-700")}>{item.text}</p>
              </div>
            ))}
          </div>
          <div className={cn("p-4 rounded-xl border flex items-start gap-3 shadow-inner", dark ? "bg-amber-500/10 border-amber-500/20" : "bg-amber-50 border-amber-200")}>
            <AlertCircle size={20} className="text-amber-400 shrink-0" />
            <div>
              <p className={cn("text-xs font-black uppercase tracking-widest mb-1", dark ? "text-amber-400" : "text-amber-600")}>Bảo mật API Key</p>
              <p className={cn("text-sm font-medium", dark ? "text-amber-200/70" : "text-amber-700/80")}>API Key chỉ hiển thị 1 lần duy nhất khi tạo. Nếu làm mất, bạn phải tạo lại server mới. Tuyệt đối không chia sẻ mã này.</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      number: '3', title: 'Cài đặt & Chạy Agent', icon: Terminal, color: 'purple',
      description: 'Khởi chạy tiến trình giám sát nền trên máy chủ của bạn',
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={cn("p-6 rounded-2xl border", dark ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-200")}>
              <div className="flex items-center gap-3 mb-4">
                <div className={cn("p-2 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-inner")}><Terminal size={18} /></div>
                <h4 className={cn("text-sm font-black uppercase tracking-widest", dark ? "text-white" : "text-slate-900")}>Môi trường Windows</h4>
              </div>
              <p className="text-xs font-medium text-slate-500 mb-3">Mở PowerShell hoặc CMD với quyền Administrator:</p>
              <CodeBlock code={`# Chạy trực tiếp file thực thi
.\\TrustIDSAgent.exe -k YOUR_API_KEY -u ${BASE_URL}

# Ví dụ thực tế:
.\\TrustIDSAgent.exe -k cm_sk_live_abc123... -u ${BASE_URL}`} theme={theme} />
            </div>

            <div className={cn("p-6 rounded-2xl border", dark ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-200")}>
              <div className="flex items-center gap-3 mb-4">
                <div className={cn("p-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-inner")}><Terminal size={18} /></div>
                <h4 className={cn("text-sm font-black uppercase tracking-widest", dark ? "text-white" : "text-slate-900")}>Linux / macOS</h4>
              </div>
              <p className="text-xs font-medium text-slate-500 mb-3">Cấp quyền thực thi và chạy agent trong terminal:</p>
              <CodeBlock code={`# Cấp quyền thực thi cho file
chmod +x TrustIDSAgent

# Chạy agent ở chế độ nền (hoặc chạy trong tmux/screen)
./TrustIDSAgent -k YOUR_API_KEY -u ${BASE_URL}`} theme={theme} />
            </div>
          </div>

          <div className={cn("p-5 rounded-2xl border flex flex-col md:flex-row gap-6", dark ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-300")}>
            <div className="shrink-0 w-48">
              <p className={cn("text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2", dark ? "text-slate-300" : "text-slate-700")}><Key size={14} /> Tham số cấu hình</p>
              <p className="text-[11px] font-medium text-slate-500">Tùy chỉnh hành vi của Agent thông qua flags</p>
            </div>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { f: '-k, --api-key', d: 'Mã xác thực máy chủ (Bắt buộc)' },
                { f: '-u, --backend-url', d: 'URL đích nhận dữ liệu (Mặc định: localhost:5000)' },
                { f: '-i, --interval', d: 'Chu kỳ gửi logs (giây) (Mặc định: 5)' },
                { f: '-v, --verbose', d: 'Chế độ log chi tiết để debug' },
              ].map((param, i) => (
                <div key={i} className={cn("p-3 rounded-xl border", dark ? "bg-black/40 border-white/5" : "bg-white border-slate-200")}>
                  <code className="text-xs font-black text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">{param.f}</code>
                  <p className={cn("text-[11px] mt-2 font-medium", dark ? "text-slate-400" : "text-slate-600")}>{param.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      number: '4', title: 'Xác minh hoạt động', icon: ShieldAlert, color: 'amber',
      description: 'Kiểm tra trạng thái liên lạc giữa Agent và AI Engine',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { l: 'Dashboard Online', d: 'Máy chủ xuất hiện trạng thái xanh (Online) trên giao diện quản trị', i: Server },
            { l: 'Agent Console', d: 'Thấy log "[INFO] Sent X logs" xuất hiện đều đặn trong terminal', i: Terminal },
            { l: 'Live Metrics', d: 'Biểu đồ CPU, RAM, Network cập nhật realtime trên Dashboard', i: Cpu },
          ].map((check, idx) => (
            <div key={idx} className={cn("p-5 rounded-2xl border flex flex-col items-start gap-4", dark ? "bg-black/20 border-white/5 hover:border-amber-500/50 transition-colors" : "bg-slate-50 border-slate-200")}>
              <div className={cn("p-3 rounded-xl shadow-inner", dark ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-amber-100 text-amber-600 border border-amber-200")}><check.i size={20} /></div>
              <div>
                <p className={cn("text-sm font-black mb-1", dark ? "text-white" : "text-slate-900")}>{check.l}</p>
                <p className={cn("text-xs font-medium", dark ? "text-slate-400" : "text-slate-600")}>{check.d}</p>
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 relative max-w-5xl mx-auto">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Header */}
      <motion.div variants={itemVariants} className={cn(cardClasses, "p-8 md:p-10 relative overflow-hidden bg-gradient-to-br from-blue-900/20 to-purple-900/20")}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[60px] pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide mb-3 flex items-center gap-3">
              <Download size={36} className="text-blue-400" /> Cài Đặt Agent
            </h1>
            <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-xl">
              TrustIDS Agent là tiến trình nhẹ (thanh lịch) chạy ngầm để thu thập logs hệ thống và traffic mạng, sau đó mã hóa và gửi về AI Engine phân tích theo thời gian thực.
            </p>
          </div>
          <div className="flex flex-col items-center gap-2">
             <a href={`${BASE_URL}/api/download/agent`} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all flex items-center gap-2">
              <Download size={16} /> Tải Agent Core
             </a>
             <span className="text-[10px] font-bold text-slate-500">v2.1.0 • Windows/Linux/macOS</span>
          </div>
        </div>
      </motion.div>

      {/* Steps List */}
      <motion.div variants={containerVariants} className="space-y-6">
        {steps.map((step) => {
          const Icon = step.icon;
          const colorClass = 
            step.color === 'blue' ? "text-blue-400 border-blue-500/30 bg-blue-500/10" :
            step.color === 'emerald' ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" :
            step.color === 'purple' ? "text-purple-400 border-purple-500/30 bg-purple-500/10" :
            "text-amber-400 border-amber-500/30 bg-amber-500/10";
            
          return (
            <motion.div key={step.number} variants={itemVariants} className={cn(cardClasses, "overflow-hidden group")}>
              <div className={cn("flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 border-b", dark ? "border-white/5 bg-black/20" : "border-slate-100 bg-slate-50/50")}>
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border shadow-inner transition-transform group-hover:scale-110", colorClass)}>
                  <Icon size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <span className={cn("px-2 py-0.5 rounded text-[10px] font-black shadow-inner border", colorClass)}>STEP {step.number}</span>
                    <h2 className={cn("text-xl font-black tracking-wide", dark ? "text-white" : "text-slate-900")}>{step.title}</h2>
                  </div>
                  <p className={cn("text-xs font-medium mt-1.5", dark ? "text-slate-400" : "text-slate-500")}>{step.description}</p>
                </div>
              </div>
              <div className="p-6 md:p-8">
                {step.content}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Troubleshooting */}
      <motion.div variants={itemVariants} className={cn(cardClasses, "p-8")}>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 shadow-inner"><AlertCircle size={20} /></div>
          <h3 className={cn("text-xl font-black tracking-wide", dark ? "text-white" : "text-slate-900")}>Xử Lý Sự Cố Thường Gặp</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className={cn("p-6 rounded-2xl border", dark ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-200")}>
            <p className={cn("text-sm font-black mb-4 uppercase tracking-widest", dark ? "text-rose-400" : "text-rose-600")}>Agent Không Kết Nối Được</p>
            <ul className="space-y-3">
              {[
                'Kiểm tra lại tính chính xác của API Key (Không thừa khoảng trắng)',
                'Đảm bảo Backend URL đúng định dạng (VD: http://192.168.1.10:5000)',
                'Kiểm tra cấu hình Firewall/Security Group có chặn port 5000 không',
                'Xem lỗi chi tiết trong màn hình console chạy Agent'
              ].map((err, i) => (
                <li key={i} className={cn("flex items-start gap-2 text-xs font-medium", dark ? "text-slate-300" : "text-slate-600")}>
                  <span className="text-rose-500 mt-0.5 shrink-0">•</span> {err}
                </li>
              ))}
            </ul>
          </div>
          <div className={cn("p-6 rounded-2xl border", dark ? "bg-black/20 border-white/5" : "bg-slate-50 border-slate-200")}>
            <p className={cn("text-sm font-black mb-4 uppercase tracking-widest", dark ? "text-amber-400" : "text-amber-600")}>Chạy Nhưng Không Gửi Logs</p>
            <ul className="space-y-3">
              {[
                'Đảm bảo máy chủ đang có lưu lượng mạng thực tế (Agent chỉ gửi khi có data)',
                'Tìm dòng log [INFO] Sent X logs trong màn hình Console',
                'Kiểm tra Backend Server có đang hoạt động và tiếp nhận request không'
              ].map((err, i) => (
                <li key={i} className={cn("flex items-start gap-2 text-xs font-medium", dark ? "text-slate-300" : "text-slate-600")}>
                  <span className="text-amber-500 mt-0.5 shrink-0">•</span> {err}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AgentSetupGuide;
