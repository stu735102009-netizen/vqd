import React, { useState } from 'react';
import { User } from '../types';
import { StorageService, ROLES } from '../services/storage';
import {
  User as UserIcon,
  Lock,
  Eye,
  EyeOff,
  ShieldAlert,
  CheckCircle2,
  HelpCircle,
  X,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  KeyRound,
  Info,
} from 'lucide-react';
import { PasswordInputField } from '../components/PasswordInputField';

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  // Empty default state: users must explicitly enter their credentials
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ user: User; roleName: string } | null>(null);

  // Forgot password modal
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  // Role information guide modal
  const [showRoleInfoModal, setShowRoleInfoModal] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const inputAccount = username.trim();
    const inputPassword = password.trim();

    if (!inputAccount || !inputPassword) {
      setErrorMessage('Vui lòng nhập đầy đủ tên đăng nhập (hoặc email) và mật khẩu.');
      return;
    }

    const users = StorageService.getUsers();
    const found = users.find(
      u =>
        u.userId.toLowerCase() === inputAccount.toLowerCase() ||
        u.email.toLowerCase() === inputAccount.toLowerCase()
    );

    if (!found) {
      setErrorMessage('Tài khoản không tồn tại trên hệ thống. Vui lòng kiểm tra lại mã tài khoản hoặc email.');
      return;
    }

    if (found.status === 'Ngừng hoạt động') {
      setErrorMessage(`Tài khoản "${found.fullName}" (${found.userId}) đã bị khóa hoặc ngừng hoạt động.`);
      return;
    }

    const userPassword = found.password || 'password123';
    if (userPassword !== inputPassword) {
      setErrorMessage('Mật khẩu không chính xác. Vui lòng kiểm tra lại.');
      return;
    }

    const role = ROLES.find(r => r.roleId === found.roleId);
    const roleName = role ? role.roleName : 'Người dùng';

    setSuccessInfo({ user: found, roleName });
    StorageService.setCurrentUser(found);

    setTimeout(() => {
      onLoginSuccess(found);
    }, 700);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSuccess(true);
    setTimeout(() => {
      setShowForgotModal(false);
      setForgotSuccess(false);
      setForgotEmail('');
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#EDF4FD] flex items-center justify-center p-3 sm:p-6 font-sans">
      {/* Outer Card matching exact layout of Image 1 top (Giao diện đăng nhập) */}
      <div className="w-full max-w-4xl bg-[#EAF3FD] rounded-3xl border-2 border-sky-300 shadow-xl overflow-hidden p-6 sm:p-10 relative">
        {/* Top-Left Brand Logo matching mockup */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 text-[#1D4ED8] flex items-center justify-center">
            <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
              <path d="M12 3L1 9L12 15L21 10.09V17H23V9M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18Z" />
            </svg>
          </div>
          <div className="leading-tight">
            <h1 className="text-xs sm:text-sm font-bold text-[#1E3A8A] tracking-tight">
              Hệ thống quản lý và đăng ký
            </h1>
            <p className="text-xs sm:text-sm font-bold text-[#1E3A8A]">
              sử dụng phòng học
            </p>
          </div>
        </div>

        {/* Two-column layout: Left School Artwork + Right Floating White Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Left: Illustrated Schoolhouse with Clock Tower matching mockup artwork */}
          <div className="flex flex-col items-center justify-center p-2 relative">
            <div className="w-full max-w-[340px] aspect-4/3 relative flex items-center justify-center">
              <svg viewBox="0 0 400 320" className="w-full h-full drop-shadow-sm select-none">
                {/* Sky clouds */}
                <path d="M50 110 Q70 70 110 80 Q140 60 170 85 Q190 75 210 95 Q220 120 190 130 L60 130 Z" fill="#FFFFFF" opacity="0.9" />
                <path d="M280 130 Q300 95 330 105 Q350 90 380 110 Q390 130 360 145 L275 145 Z" fill="#FFFFFF" opacity="0.8" />
                <path d="M120 140 Q140 115 165 120 Q180 105 205 120 Q215 135 190 145 L115 145 Z" fill="#FFFFFF" opacity="0.85" />

                {/* Hills / Lawn */}
                <ellipse cx="200" cy="330" rx="220" ry="80" fill="#E8F4FA" />
                <ellipse cx="200" cy="315" rx="190" ry="60" fill="#FCECE7" />

                {/* Trees background */}
                <ellipse cx="70" cy="220" rx="35" ry="45" fill="#4ADE80" />
                <ellipse cx="90" cy="240" rx="30" ry="35" fill="#22C55E" />
                <rect x="67" y="240" width="6" height="50" fill="#581C87" rx="3" />

                <ellipse cx="330" cy="220" rx="35" ry="45" fill="#4ADE80" />
                <ellipse cx="310" cy="240" rx="30" ry="35" fill="#22C55E" />
                <rect x="327" y="240" width="6" height="50" fill="#581C87" rx="3" />

                {/* Bushes */}
                <ellipse cx="110" cy="275" rx="30" ry="20" fill="#10B981" />
                <ellipse cx="290" cy="275" rx="30" ry="20" fill="#10B981" />
                <ellipse cx="70" cy="285" rx="25" ry="15" fill="#059669" />
                <ellipse cx="330" cy="285" rx="25" ry="15" fill="#059669" />

                {/* School Building Base (Yellow/Beige) */}
                <rect x="110" y="180" width="180" height="95" fill="#FED7AA" rx="4" />
                <rect x="110" y="175" width="180" height="8" fill="#FDBA74" />

                {/* Roof - Pink / Rose Gable */}
                <polygon points="100,180 200,115 300,180" fill="#EC4899" />
                <polygon points="100,180 200,122 300,180" fill="#F472B6" />

                {/* Clock Tower Center */}
                <rect x="175" y="130" width="50" height="60" fill="#FED7AA" />
                <polygon points="168,130 200,90 232,130" fill="#EC4899" />

                {/* Flag on top */}
                <line x1="200" y1="90" x2="200" y2="65" stroke="#1E293B" strokeWidth="2.5" />
                <polygon points="200,66 226,76 200,86" fill="#EF4444" />

                {/* Round Clock */}
                <circle cx="200" cy="155" r="14" fill="#FFFFFF" stroke="#F43F5E" strokeWidth="3" />
                <line x1="200" y1="155" x2="200" y2="147" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
                <line x1="200" y1="155" x2="207" y2="155" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />

                {/* Windows on Upper Wings */}
                <rect x="130" y="195" width="15" height="15" fill="#60A5FA" rx="1" />
                <rect x="155" y="195" width="15" height="15" fill="#60A5FA" rx="1" />
                <rect x="230" y="195" width="15" height="15" fill="#60A5FA" rx="1" />
                <rect x="255" y="195" width="15" height="15" fill="#60A5FA" rx="1" />

                {/* Windows on Lower Wings */}
                <rect x="130" y="225" width="15" height="18" fill="#60A5FA" rx="1" />
                <rect x="155" y="225" width="15" height="18" fill="#60A5FA" rx="1" />
                <rect x="230" y="225" width="15" height="18" fill="#60A5FA" rx="1" />
                <rect x="255" y="225" width="15" height="18" fill="#60A5FA" rx="1" />

                {/* Main Door */}
                <rect x="187" y="220" width="26" height="55" fill="#3B82F6" rx="2" />
                <line x1="200" y1="220" x2="200" y2="275" stroke="#1D4ED8" strokeWidth="1.5" />
                <circle cx="196" cy="250" r="1.5" fill="#FFFFFF" />
                <circle cx="204" cy="250" r="1.5" fill="#FFFFFF" />
                <rect x="183" y="275" width="34" height="4" fill="#94A3B8" rx="1" />
                <rect x="180" y="279" width="40" height="4" fill="#CBD5E1" rx="1" />
              </svg>
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-2 text-center">
              Cổng thông tin & điều hành cơ sở vật chất phòng học
            </p>
          </div>

          {/* Right: Floating White Login Card matching image 1 top */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100 max-w-sm w-full mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-base font-bold text-slate-800 tracking-tight">
                Đăng nhập hệ thống
              </h2>
              <p className="text-[11px] text-slate-500 mt-1">
                Nhập tài khoản và mật khẩu đã được phân quyền
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="mb-4 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-tight">{errorMessage}</span>
              </div>
            )}

            {/* Success feedback */}
            {successInfo && (
              <div className="mb-4 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold">Đăng nhập thành công!</p>
                  <p className="text-[11px] text-emerald-700">
                    {successInfo.user.fullName} &bull; Vai trò: <strong className="font-semibold">{successInfo.roleName}</strong>
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
              {/* Username Input with icon */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Tài khoản đăng nhập:
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3 top-3 text-[#2563EB]" />
                  <input
                    type="text"
                    required
                    placeholder="Mã tài khoản hoặc email (vd: nvadmin, lvc...)"
                    value={username}
                    onChange={e => {
                      setUsername(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full pl-9 pr-3 py-2.5 border border-sky-200 rounded-lg focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-200 text-xs placeholder:text-slate-400 bg-white"
                  />
                </div>
              </div>

              {/* Password Input with lock & eye icon and always active typing preview */}
              <PasswordInputField
                label="Mật khẩu"
                required
                placeholder="Nhập mật khẩu của bạn"
                value={password}
                onChange={val => {
                  setPassword(val);
                  if (errorMessage) setErrorMessage(null);
                }}
              />

              {/* Submit Pink/Magenta Button matching image 1 top */}
              <button
                type="submit"
                disabled={Boolean(successInfo)}
                className="w-full py-2.5 bg-[#E84A7F] hover:bg-[#D93D72] active:bg-[#c93567] text-white font-bold rounded-lg shadow-xs transition-colors text-xs tracking-wide mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {successInfo ? 'Đang chuyển hướng...' : 'Đăng nhập'}
              </button>

              {/* Forgot password link */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  Quên mật khẩu?
                </button>
              </div>
            </form>

            {/* Phân quyền vai trò & hướng dẫn tài khoản (không có nút đăng nhập thử nghiệm tự động) */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-[11px] mb-2">
                <span className="flex items-center gap-1.5 font-bold text-slate-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  Phân quyền theo vai trò
                </span>
                <button
                  type="button"
                  onClick={() => setShowRoleInfoModal(true)}
                  className="text-blue-600 hover:text-blue-800 font-semibold text-[11px] hover:underline flex items-center gap-0.5"
                >
                  <Info className="w-3 h-3" />
                  Thông tin vai trò
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                <div className="p-1.5 rounded-md bg-slate-50 border border-slate-200/70 text-slate-600">
                  <span className="font-bold text-slate-800 block">Quản trị viên</span>
                  Toàn quyền hệ thống
                </div>
                <div className="p-1.5 rounded-md bg-slate-50 border border-slate-200/70 text-slate-600">
                  <span className="font-bold text-slate-800 block">Quản lý phòng</span>
                  Duyệt đơn, xếp lịch
                </div>
                <div className="p-1.5 rounded-md bg-slate-50 border border-slate-200/70 text-slate-600">
                  <span className="font-bold text-slate-800 block">Giảng viên</span>
                  Tra cứu, đăng ký phòng
                </div>
                <div className="p-1.5 rounded-md bg-slate-50 border border-slate-200/70 text-slate-600">
                  <span className="font-bold text-slate-800 block">Sinh viên</span>
                  Đặt phòng học nhóm
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Role Information Guide Modal */}
      {showRoleInfoModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 text-xs animate-in fade-in duration-150 border border-sky-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                Danh mục vai trò & tài khoản hệ thống
              </h3>
              <button
                onClick={() => setShowRoleInfoModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Hệ thống yêu cầu đăng nhập bằng tài khoản cá nhân đã được phân quyền bởi nhà trường. Dưới đây là các tài khoản mẫu tương ứng với từng nhóm vai trò:
              </p>

              <div className="space-y-2">
                <div className="p-2.5 rounded-lg border border-sky-200 bg-sky-50/50">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-900 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                      1. Quản trị viên (Admin)
                    </span>
                    <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded">Mã: nvadmin</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Nguyễn Văn A &bull; Quản trị người dùng, danh mục phòng học, báo cáo và cài đặt hệ thống.
                  </p>
                </div>

                <div className="p-2.5 rounded-lg border border-indigo-200 bg-indigo-50/50">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                      2. Quản lý phòng học
                    </span>
                    <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded">Mã: ttb / ptd</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Trần Thị B / Phạm Thị D &bull; Tiếp nhận, xét duyệt/từ chối đơn đăng ký phòng, cập nhật trạng thái phòng.
                  </p>
                </div>

                <div className="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/50">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                      3. Giảng viên
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">Mã: lvc / hte</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Lê Văn C / Hoàng Thị E &bull; Tra cứu phòng học trống, gửi phiếu đăng ký sử dụng phòng giảng dạy, tập huấn.
                  </p>
                </div>

                <div className="p-2.5 rounded-lg border border-amber-200 bg-amber-50/50">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-900 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
                      4. Sinh viên
                    </span>
                    <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">Mã: sv01</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Trần Văn Nam &bull; Tra cứu thông tin phòng học, gửi đơn đăng ký phòng học nhóm, sự kiện câu lạc bộ.
                  </p>
                </div>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
                <KeyRound className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-700">Mật khẩu ban đầu mặc định:</span>{' '}
                  <code className="font-mono font-bold text-blue-600 bg-blue-50 px-1 py-0.5 rounded border border-blue-200">password123</code>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Vui lòng tự nhập mã tài khoản và mật khẩu vào biểu mẫu đăng nhập bên ngoài để truy cập đúng phân quyền của bạn.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowRoleInfoModal(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-xs transition-colors"
              >
                Đã hiểu, quay lại đăng nhập
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-xs animate-in fade-in duration-150 border border-sky-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-sky-600" />
                Khôi phục mật khẩu
              </h3>
              <button
                onClick={() => setShowForgotModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {forgotSuccess ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <p className="font-bold text-slate-800">Đã gửi thông tin khôi phục!</p>
                <p className="text-slate-500 text-[11px]">
                  Vui lòng kiểm tra hòm thư hoặc sử dụng mật khẩu mặc định: <span className="font-mono font-bold text-blue-600">password123</span>
                </p>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="mt-4 space-y-3">
                <p className="text-slate-600">
                  Nhập địa chỉ email tài khoản của bạn để nhận mã khôi phục:
                </p>

                <div>
                  <input
                    type="email"
                    required
                    placeholder="vd: nvadmin@school.edu.vn"
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-sky-200 rounded-lg text-xs focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#E84A7F] hover:bg-[#D93D72] text-white font-semibold rounded-lg shadow-xs"
                  >
                    Gửi yêu cầu
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
