import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Search, Shield, Trash2, Edit2, Lock, Key, Mail, AlertCircle, CheckCircle, CreditCard, User, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Theme } from '../types';
import { UsersApi, type User as ApiUser } from '../services/api';
import { ChangeSubscriptionModal } from './ChangeSubscriptionModal';
import { formatDateOnlyVi } from '../utils/dateUtils';

interface UserManagementProps {
  theme: Theme;
  t: any;
  userRole?: string;
}

type ModalType = 'add' | 'edit' | 'password' | null;

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export const UserManagement = ({ theme, userRole }: UserManagementProps) => {
  const currentRole = userRole;
  const isStaff = currentRole === 'Staff';
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [editingUser, setEditingUser] = useState<ApiUser | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [changingSubscriptionUser, setChangingSubscriptionUser] = useState<ApiUser | null>(null);
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'User',
  });

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await UsersApi.getAll(1, 100);
      if (response.success && response.data) setUsers(response.data.items);
      else showNotification('error', response.message || 'Không thể tải danh sách người dùng');
    } catch (error) { showNotification('error', 'Lỗi khi tải danh sách người dùng'); } 
    finally { setLoading(false); }
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddUser = () => {
    setFormData({ fullName: '', email: '', password: '', confirmPassword: '', role: 'User' });
    setModalType('add');
  };

  const handleEditUser = (user: ApiUser) => {
    setEditingUser(user);
    setFormData({ fullName: user.fullName, email: user.email, password: '', confirmPassword: '', role: user.role });
    setModalType('edit');
  };

  const handleChangePassword = (user: ApiUser) => {
    setEditingUser(user);
    setFormData({ ...formData, password: '', confirmPassword: '' });
    setModalType('password');
  };

  const handleSubmitAdd = async () => {
    if (!formData.fullName || !formData.email || !formData.password) return showNotification('error', 'Vui lòng điền đầy đủ thông tin!');
    if (formData.password !== formData.confirmPassword) return showNotification('error', 'Mật khẩu xác nhận không khớp!');
    if (formData.password.length < 6) return showNotification('error', 'Mật khẩu phải có ít nhất 6 ký tự!');

    try {
      const response = await UsersApi.create({
        email: formData.email, password: formData.password, fullName: formData.fullName, role: formData.role,
      });
      if (response.success) { showNotification('success', 'Thêm người dùng thành công!'); setModalType(null); loadUsers(); } 
      else showNotification('error', response.message || 'Thêm người dùng thất bại!');
    } catch (error) { showNotification('error', 'Thêm người dùng thất bại!'); }
  };

  const handleSubmitEdit = async () => {
    if (!formData.fullName || !formData.email || !editingUser) return showNotification('error', 'Vui lòng điền đầy đủ thông tin!');
    try {
      const response = await UsersApi.update(editingUser.id, { fullName: formData.fullName, role: formData.role });
      if (response.success) { showNotification('success', 'Cập nhật người dùng thành công!'); setModalType(null); loadUsers(); } 
      else showNotification('error', response.message || 'Cập nhật người dùng thất bại!');
    } catch (error) { showNotification('error', 'Cập nhật người dùng thất bại!'); }
  };

  const handleSubmitPassword = async () => {
    if (!formData.password || !formData.confirmPassword || !editingUser) return showNotification('error', 'Vui lòng nhập mật khẩu!');
    if (formData.password !== formData.confirmPassword) return showNotification('error', 'Mật khẩu xác nhận không khớp!');
    if (formData.password.length < 6) return showNotification('error', 'Mật khẩu phải có ít nhất 6 ký tự!');

    try {
      const response = await UsersApi.changePassword(editingUser.id, formData.password);
      if (response.success) { showNotification('success', 'Đổi mật khẩu thành công!'); setModalType(null); } 
      else showNotification('error', response.message || 'Đổi mật khẩu thất bại!');
    } catch (error) { showNotification('error', 'Đổi mật khẩu thất bại!'); }
  };

  const handleToggleStatus = async (user: ApiUser) => {
    const newStatus = user.isActive !== false;
    const action = newStatus ? 'khóa' : 'mở khóa';
    if (!confirm(`Bạn có chắc muốn ${action} tài khoản "${user.fullName}"?`)) return;

    try {
      const response = await UsersApi.toggleStatus(user.id, !newStatus);
      if (response.success) { showNotification('success', `${action.charAt(0).toUpperCase() + action.slice(1)} tài khoản thành công!`); loadUsers(); } 
      else showNotification('error', response.message || `${action.charAt(0).toUpperCase() + action.slice(1)} tài khoản thất bại!`);
    } catch (error) { showNotification('error', `${action.charAt(0).toUpperCase() + action.slice(1)} tài khoản thất bại!`); }
  };

  const handleDeleteUser = async (user: ApiUser) => {
    if (!confirm(`Bạn có chắc muốn xóa người dùng "${user.fullName}"?\n\nHành động này không thể hoàn tác!`)) return;
    try {
      const response = await UsersApi.delete(user.id);
      if (response.success) { showNotification('success', 'Xóa người dùng thành công!'); loadUsers(); } 
      else showNotification('error', response.message || 'Xóa người dùng thất bại!');
    } catch (error) { showNotification('error', 'Xóa người dùng thất bại!'); }
  };

  const filteredUsers = users.filter(user =>
    user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.role.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const displayedUsers = isStaff ? filteredUsers.filter(u => u.role === 'User') : filteredUsers;

  const inputCls = "w-full px-5 py-3.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm font-medium";

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 relative">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div initial={{ opacity: 0, y: -50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className={cn("fixed top-6 right-6 z-[200] px-6 py-4 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] border flex items-center gap-3 backdrop-blur-md",
              notification.type === 'success' ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-rose-500/10 border-rose-500/30 text-rose-400"
            )}>
            {notification.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <span className="font-bold text-sm tracking-wide">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)] tracking-wide flex items-center gap-3">
            <Users size={32} className="text-blue-400" /> Quản Lý Người Dùng
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium tracking-wide">
            Quản lý tài khoản và phân quyền trong hệ thống
          </p>
        </div>
        <button onClick={handleAddUser}
          className="px-6 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] transition-all">
          <UserPlus size={18} /> Thêm Người Dùng
        </button>
      </motion.div>

      {/* Table Container */}
      <motion.div variants={itemVariants} className="glass-panel rounded-3xl border border-white/5 overflow-hidden">
        {/* Search */}
        <div className="p-5 border-b border-white/5 flex flex-col sm:flex-row items-center gap-4 bg-white/[0.02]">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input type="text" placeholder="Tìm kiếm theo tên, email, vai trò..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(inputCls, 'pl-11 py-3')} />
          </div>
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-black/40 px-4 py-2 rounded-xl border border-white/5 shrink-0">
            {displayedUsers.length} / {users.length} <span className="hidden sm:inline">người dùng</span>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-white/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-slate-500 bg-black/40 border-b border-white/5">
                <th className="px-6 py-5 font-black">Người dùng</th>
                <th className="px-6 py-5 font-black">Vai trò</th>
                <th className="px-6 py-5 font-black">Gói Dịch Vụ</th>
                <th className="px-6 py-5 font-black">Trạng thái</th>
                <th className="px-6 py-5 font-black">Lần cuối đăng nhập</th>
                <th className="px-6 py-5 font-black text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Đang đồng bộ dữ liệu...</p>
                    </div>
                  </td>
                </tr>
              ) : displayedUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center gap-4 opacity-50">
                      <div className="w-16 h-16 rounded-full border border-dashed border-slate-500 flex items-center justify-center">
                        <Users size={24} className="text-slate-400" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Không tìm thấy kết quả</p>
                    </div>
                  </td>
                </tr>
              ) : (
                displayedUsers.map((user) => (
                  <tr key={user.id} className="transition-all hover:bg-white/[0.02] group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm border shadow-inner shrink-0",
                          user.role === 'SuperAdmin' ? "bg-purple-500/10 text-purple-400 border-purple-500/20" :
                          user.role === 'Admin' ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                          user.role === 'Staff' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                          "bg-slate-500/10 text-slate-400 border-slate-500/20"
                        )}>
                          {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white truncate group-hover:text-blue-400 transition-colors">{user.fullName}</p>
                          <p className="text-xs text-slate-500 font-mono truncate">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn("text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded border inline-flex items-center gap-1.5",
                        user.role === 'SuperAdmin' ? "bg-purple-500/10 text-purple-400 border-purple-500/30" :
                        user.role === 'Admin' ? "bg-blue-500/10 text-blue-400 border-blue-500/30" :
                        user.role === 'Staff' ? "bg-amber-500/10 text-amber-400 border-amber-500/30" :
                        "bg-slate-500/10 text-slate-400 border-slate-500/30"
                      )}>
                        {user.role === 'SuperAdmin' && <Shield size={10} className="drop-shadow-[0_0_5px_currentColor]" />}
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {user.tenantName || 'Free'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn("text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded border inline-flex items-center gap-1.5",
                        user.isActive !== false ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                      )}>
                        <span className={cn("w-1.5 h-1.5 rounded-full", user.isActive !== false ? "bg-emerald-400 shadow-[0_0_5px_#34d399]" : "bg-rose-400 shadow-[0_0_5px_#f43f5e]")} />
                        {user.isActive !== false ? 'Active' : 'Locked'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-mono text-slate-500 bg-black/40 px-2.5 py-1 rounded border border-white/5 inline-block">
                        {user.lastLoginAt ? formatDateOnlyVi(user.lastLoginAt) : 'Never'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                        {!isStaff && (
                          <button onClick={() => setChangingSubscriptionUser(user)} className="p-2 rounded-xl bg-black/40 border border-white/5 hover:bg-emerald-500/20 hover:border-emerald-500/40 text-slate-400 hover:text-emerald-400 transition-all" title="Thay đổi gói">
                            <CreditCard size={14} />
                          </button>
                        )}
                        <button onClick={() => handleEditUser(user)} className="p-2 rounded-xl bg-black/40 border border-white/5 hover:bg-blue-500/20 hover:border-blue-500/40 text-slate-400 hover:text-blue-400 transition-all" title="Chỉnh sửa">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => handleChangePassword(user)} className="p-2 rounded-xl bg-black/40 border border-white/5 hover:bg-amber-500/20 hover:border-amber-500/40 text-slate-400 hover:text-amber-400 transition-all" title="Đổi mật khẩu">
                          <Key size={14} />
                        </button>
                        <button onClick={() => handleToggleStatus(user)} className="p-2 rounded-xl bg-black/40 border border-white/5 hover:bg-orange-500/20 hover:border-orange-500/40 text-slate-400 hover:text-orange-400 transition-all" title={user.isActive !== false ? "Khóa" : "Mở khóa"}>
                          <Lock size={14} />
                        </button>
                        <button onClick={() => handleDeleteUser(user)} className="p-2 rounded-xl bg-black/40 border border-white/5 hover:bg-rose-500/20 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 transition-all" title="Xóa">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Modals */}
      <AnimatePresence>
        {modalType && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setModalType(null)} />
            
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md relative z-10 glass-panel rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
              
              <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
                  {modalType === 'add' && <><UserPlus size={16} className="text-blue-400" /> Thêm người dùng</>}
                  {modalType === 'edit' && <><Edit2 size={16} className="text-amber-400" /> Chỉnh sửa</>}
                  {modalType === 'password' && <><Key size={16} className="text-purple-400" /> Đổi mật khẩu</>}
                </h3>
                <button onClick={() => setModalType(null)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><X size={14} /></button>
              </div>

              <div className="p-6 space-y-5">
                {(modalType === 'add' || modalType === 'edit') && (
                  <>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Họ và tên *</label>
                      <input type="text" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} className={inputCls} placeholder="VD: Nguyễn Văn A" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email *</label>
                      <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputCls} placeholder="VD: user@example.com" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Vai trò *</label>
                      <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className={cn(inputCls, 'appearance-none cursor-pointer')}>
                        {currentRole === 'SuperAdmin' && (
                          <>
                            <option value="User" className="bg-slate-900">User - Người dùng thường</option>
                            <option value="Staff" className="bg-slate-900">Staff - Nhân viên</option>
                            <option value="Admin" className="bg-slate-900">Admin - Quản trị viên</option>
                            <option value="SuperAdmin" className="bg-slate-900">Super Admin</option>
                          </>
                        )}
                        {currentRole === 'Admin' && (
                          <>
                            <option value="User" className="bg-slate-900">User - Người dùng thường</option>
                            <option value="Staff" className="bg-slate-900">Staff - Nhân viên</option>
                          </>
                        )}
                        {currentRole === 'Staff' && <option value="User" className="bg-slate-900">User - Người dùng thường</option>}
                      </select>
                    </div>
                  </>
                )}

                {(modalType === 'add' || modalType === 'password') && (
                  <>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{modalType === 'add' ? 'Mật khẩu *' : 'Mật khẩu mới *'}</label>
                      <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className={inputCls} placeholder="Tối thiểu 6 ký tự" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Xác nhận mật khẩu *</label>
                      <input type="password" value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} className={inputCls} placeholder="Nhập lại mật khẩu" />
                    </div>
                  </>
                )}
              </div>

              <div className="p-6 border-t border-white/5 bg-black/20 flex gap-3">
                <button onClick={() => setModalType(null)} className="flex-1 py-3 rounded-xl font-black text-sm bg-white/5 hover:bg-white/10 text-slate-300 transition-all border border-white/5">Hủy</button>
                <button onClick={() => { if (modalType === 'add') handleSubmitAdd(); else if (modalType === 'edit') handleSubmitEdit(); else if (modalType === 'password') handleSubmitPassword(); }} 
                  className="flex-1 py-3 rounded-xl font-black text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all">
                  Xác nhận
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Change Subscription Modal */}
      {changingSubscriptionUser && (
        <ChangeSubscriptionModal theme={theme} user={{ id: changingSubscriptionUser.id, fullName: changingSubscriptionUser.fullName, email: changingSubscriptionUser.email, tenantId: changingSubscriptionUser.tenantId }} onClose={() => setChangingSubscriptionUser(null)} onSuccess={() => { loadUsers(); setChangingSubscriptionUser(null); }} />
      )}
    </motion.div>
  );
};
