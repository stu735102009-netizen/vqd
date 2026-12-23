import React, { useState } from 'react';
import { User } from '../types';
import { StorageService, ROLES } from '../services/storage';
import {
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  X,
  CheckCircle2,
} from 'lucide-react';
import { PasswordInputField } from '../components/PasswordInputField';

interface UserManagementViewProps {
  currentUser: User | null;
  onRefresh: () => void;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  currentUser,
  onRefresh,
}) => {
  const [users, setUsers] = useState<User[]>(StorageService.getUsers());
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    userId: '',
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    roleId: 3,
    status: 'Hoạt động' as 'Hoạt động' | 'Ngừng hoạt động',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [deleteWarning, setDeleteWarning] = useState<string | null>(null);

  const refreshList = () => {
    setUsers(StorageService.getUsers());
    onRefresh();
  };

  const filteredUsers = users.filter(u => {
    return (
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleOpenAddModal = () => {
    setFormData({
      userId: '',
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
      roleId: 3,
      status: 'Hoạt động',
    });
    setFormError(null);
    setFormSuccess(null);
    setShowAddModal(true);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const userId = formData.userId.trim();
    const fullName = formData.fullName.trim();
    const email = formData.email.trim();
    const password = formData.password.trim();
    const phone = formData.phoneNumber.trim();

    // Check required fields
    if (!userId || !fullName || !email || !password) {
      setFormError('Vui lòng nhập đầy đủ các trường bắt buộc: Tên đăng nhập (Mã TK), Họ tên, Email và Mật khẩu.');
      return;
    }

    // Constraint: Tên đăng nhập không được có dấu gạch chỉ là ký tự chữ và số
    const usernameRegex = /^[a-zA-Z0-9]+$/;
    if (!usernameRegex.test(userId)) {
      setFormError('Tên đăng nhập (mã tài khoản) không được có dấu gạch (không có "-" hay "_"), chỉ bao gồm ký tự chữ và số. Vui lòng nhập lại!');
      return;
    }

    // Constraint: Mật khẩu là tối thiểu 6 ký tự
    if (password.length < 6) {
      setFormError('Mật khẩu phải có tối thiểu 6 ký tự. Vui lòng nhập lại!');
      return;
    }

    // Constraint: Email theo đúng định dạng email
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      setFormError('Địa chỉ email không đúng định dạng (ví dụ: user@school.edu.vn hoặc user@gmail.com). Vui lòng kiểm tra và nhập lại!');
      return;
    }

    const res = StorageService.addUser({
      userId: userId.toLowerCase(),
      fullName,
      email: email.toLowerCase(),
      phoneNumber: phone,
      password,
      roleId: formData.roleId,
      status: formData.status,
    });

    if (!res.success) {
      setFormError(res.message);
      return;
    }

    setFormSuccess(res.message);
    refreshList();
    setTimeout(() => {
      setShowAddModal(false);
      setFormSuccess(null);
    }, 1200);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      userId: user.userId,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber || '',
      password: '',
      roleId: user.roleId,
      status: user.status,
    });
    setFormError(null);
    setFormSuccess(null);
  };

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setFormError(null);
    setFormSuccess(null);

    const fullName = formData.fullName.trim();
    const email = formData.email.trim();
    const phone = formData.phoneNumber.trim();
    const password = formData.password.trim();

    if (!fullName || !email) {
      setFormError('Họ và tên và Email không được để trống.');
      return;
    }

    // Email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      setFormError('Địa chỉ email không đúng định dạng (ví dụ: user@gmail.com hoặc user@school.edu.vn). Vui lòng nhập lại!');
      return;
    }

    // If changing password, must be >= 6 chars
    if (password && password.length < 6) {
      setFormError('Mật khẩu mới phải có tối thiểu 6 ký tự. Vui lòng nhập lại!');
      return;
    }

    const updatePayload: Partial<User> = {
      fullName,
      email: email.toLowerCase(),
      phoneNumber: phone,
      roleId: formData.roleId,
      status: formData.status,
    };

    if (password) {
      updatePayload.password = password;
    }

    const res = StorageService.updateUser(editingUser.userId, updatePayload);
    if (!res.success) {
      setFormError(res.message);
      return;
    }

    setFormSuccess('Cập nhật tài khoản thành công!');
    refreshList();
    setTimeout(() => {
      setEditingUser(null);
      setFormSuccess(null);
    }, 1200);
  };

  const handlePromptDelete = (user: User) => {
    setDeletingUser(user);
    setDeleteWarning(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingUser) return;
    const res = StorageService.deleteUser(deletingUser.userId);
    if (!res.success) {
      setDeleteWarning(res.message);
      return;
    }
    refreshList();
    setDeletingUser(null);
  };

  const handleDeactivateInstead = () => {
    if (!deletingUser) return;
    StorageService.updateUser(deletingUser.userId, { status: 'Ngừng hoạt động' });
    refreshList();
    setDeletingUser(null);
  };

  return (
    <div className="space-y-4">
      {/* Top Header matching image 2 top */}
      <h2 className="text-sm font-bold text-slate-800">
        Quản lý tài khoản
      </h2>

      {/* Search Input and + Thêm tài khoản in single or flex row matching image 2 top */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, tài khoản, email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg shadow-2xs focus:outline-none focus:border-sky-400 placeholder:text-slate-400"
          />
        </div>

        <button
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto px-4 py-2 bg-[#E84A7F] hover:bg-[#D93D72] text-white text-xs font-bold rounded-lg shadow-xs transition-colors shrink-0 text-center cursor-pointer"
        >
          + Thêm tài khoản
        </button>
      </div>

      {/* Table matching EXACT columns, font and status pills from image 2 top */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F1F6FD] text-slate-700 font-bold border-b border-sky-100">
                <th className="py-2.5 px-4 text-center w-14">STT</th>
                <th className="py-2.5 px-4">Tên người dùng</th>
                <th className="py-2.5 px-4">Tài khoản</th>
                <th className="py-2.5 px-4">Vai trò</th>
                <th className="py-2.5 px-4 text-center">Trạng thái</th>
                <th className="py-2.5 px-4 text-center w-24">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Không tìm thấy tài khoản phù hợp.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u, idx) => {
                  const role = ROLES.find(r => r.roleId === u.roleId);
                  const isCurrent = currentUser?.userId === u.userId;
                  return (
                    <tr key={u.userId} className="hover:bg-sky-50/30 transition-colors">
                      <td className="py-2.5 px-4 text-center text-slate-700 font-medium">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">
                        {u.fullName}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 font-mono">
                        {u.userId}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">
                        {role?.roleName || 'Nhân viên'}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <span className="inline-block bg-[#D1F7DE] text-[#059669] font-bold px-3 py-0.5 rounded-full text-xs">
                          {u.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-3">
                          <button
                            onClick={() => handleOpenEdit(u)}
                            className="text-[#2563EB] hover:text-[#1D4ED8] transition-colors p-1"
                            title="Chỉnh sửa"
                          >
                            <Pencil className="w-3.5 h-3.5 fill-current" />
                          </button>
                          <button
                            onClick={() => handlePromptDelete(u)}
                            disabled={isCurrent}
                            className={`p-1 transition-colors ${
                              isCurrent
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-[#EF4444] hover:text-[#DC2626]'
                            }`}
                            title={isCurrent ? 'Tài khoản đang đăng nhập' : 'Xóa'}
                          >
                            <Trash2 className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination matching mockup: < [1] 2 > > */}
        <div className="px-4 py-2.5 border-t border-slate-100 flex items-center justify-end gap-1.5 text-xs text-slate-600">
          <button className="w-6 h-6 border border-slate-200 rounded flex items-center justify-center text-slate-400 hover:text-slate-700">
            &lt;
          </button>
          <span className="w-6 h-6 rounded bg-[#E84A7F] text-white font-bold flex items-center justify-center text-xs">
            1
          </span>
          <button className="w-6 h-6 border border-slate-200 rounded hover:bg-slate-50 text-slate-600 font-medium flex items-center justify-center text-xs">
            2
          </button>
          <button className="w-6 h-6 border border-slate-200 rounded flex items-center justify-center text-slate-400 hover:text-slate-700">
            &gt;
          </button>
        </div>
      </div>

      {/* MODAL: Thêm tài khoản */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in duration-150 border border-sky-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">
                Thêm tài khoản
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-5 space-y-3.5 text-xs">
              {formError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}
              {formSuccess && (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Mã TK / Tên đăng nhập <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Chỉ chữ và số (vd: gvnguyen01)"
                    value={formData.userId}
                    onChange={e => setFormData({ ...formData, userId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Không chứa dấu gạch (-) hay (_)</p>
                </div>

                <div>
                  <PasswordInputField
                    label="Mật khẩu"
                    required
                    placeholder="Tối thiểu 6 ký tự"
                    value={formData.password}
                    onChange={val => setFormData({ ...formData, password: val })}
                    helperText="Tối thiểu 6 ký tự"
                    showIcon={false}
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">
                  Họ và tên <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="vd: Nguyễn Văn Hưng"
                  value={formData.fullName}
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="email@school.edu.vn"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Theo đúng định dạng email</p>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    placeholder="vd: 0912345678"
                    value={formData.phoneNumber}
                    onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Vai trò
                  </label>
                  <select
                    value={formData.roleId}
                    onChange={e => setFormData({ ...formData, roleId: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    {ROLES.map(r => (
                      <option key={r.roleId} value={r.roleId}>
                        {r.roleName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Trạng thái
                  </label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as 'Hoạt động' | 'Ngừng hoạt động' })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Hoạt động">Hoạt động</option>
                    <option value="Ngừng hoạt động">Ngừng hoạt động</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#E84A7F] hover:bg-[#D93D72] text-white font-semibold rounded-lg shadow-xs"
                >
                  Lưu tài khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Sửa tài khoản */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in duration-150 border border-sky-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Cập nhật tài khoản
                </h3>
                <p className="text-[11px] text-slate-500">Mã TK: <strong className="font-mono">{editingUser.userId}</strong></p>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="p-5 space-y-3.5 text-xs">
              {formError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}
              {formSuccess && (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-600 mb-1">
                  Họ và tên <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="user@school.edu.vn"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Phải đúng định dạng & không trùng</p>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    placeholder="vd: 0912345678"
                    value={formData.phoneNumber}
                    onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <PasswordInputField
                    label="Đổi mật khẩu mới (tùy chọn)"
                    required={false}
                    placeholder="Tối thiểu 6 ký tự (nếu đổi)"
                    value={formData.password}
                    onChange={val => setFormData({ ...formData, password: val })}
                    helperText="Để trống nếu không muốn đổi mật khẩu"
                    showIcon={false}
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Vai trò
                  </label>
                  <select
                    value={formData.roleId}
                    onChange={e => setFormData({ ...formData, roleId: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    {ROLES.map(r => (
                      <option key={r.roleId} value={r.roleId}>
                        {r.roleName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">
                  Trạng thái tài khoản
                </label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as 'Hoạt động' | 'Ngừng hoạt động' })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Hoạt động">Hoạt động</option>
                  <option value="Ngừng hoạt động">Ngừng hoạt động</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#E84A7F] hover:bg-[#D93D72] text-white font-semibold rounded-lg shadow-xs"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Xóa tài khoản */}
      {deletingUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-5 text-xs animate-in fade-in duration-150 border border-sky-200">
            <h3 className="font-bold text-sm text-slate-900 mb-2">
              Xác nhận xóa tài khoản
            </h3>
            <p className="text-slate-600 mb-3">
              Bạn có chắc chắn muốn xóa tài khoản <strong>{deletingUser.fullName}</strong> ({deletingUser.userId})?
            </p>

            {deleteWarning ? (
              <div className="p-3 mb-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 space-y-2">
                <p className="font-medium">{deleteWarning}</p>
                <button
                  onClick={handleDeactivateInstead}
                  className="w-full py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded text-xs transition-colors"
                >
                  Chuyển sang "Ngừng hoạt động"
                </button>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setDeletingUser(null)}
                className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
              >
                Hủy bỏ
              </button>
              {!deleteWarning && (
                <button
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg shadow-xs"
                >
                  Xác nhận xóa
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
