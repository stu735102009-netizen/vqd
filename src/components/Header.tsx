import React, { useState } from 'react';
import { User, NotificationItem } from '../types';
import { StorageService, ROLES } from '../services/storage';
import {
  Bell,
  Check,
  CheckCheck,
  MoreVertical,
  LogOut,
  ShieldCheck,
  KeyRound,
  PanelLeft,
  X,
  Trash2,
  Clock,
  BellOff,
  User as UserIcon,
} from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  onUserChange?: (user: User) => void;
  onLogout: () => void;
  onOpenPasswordModal: () => void;
  notifications: NotificationItem[];
  onRefreshNotifications: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onLogout,
  onOpenPasswordModal,
  notifications,
  onRefreshNotifications,
  onToggleSidebar,
  isSidebarCollapsed,
}) => {
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [selectedNotifDetail, setSelectedNotifDetail] = useState<NotificationItem | null>(null);

  const unreadCount = notifications.filter(n => n.status === 'Chưa đọc').length;

  const handleMarkAllRead = () => {
    if (!currentUser) return;
    StorageService.markAllNotificationsAsRead(currentUser.userId);
    onRefreshNotifications();
  };

  const handleMarkSingleRead = (id: string) => {
    StorageService.markNotificationAsRead(id);
    onRefreshNotifications();
  };

  const handleDeleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;
    StorageService.deleteNotification(id, currentUser.userId);
    onRefreshNotifications();
  };

  const handleClearAll = () => {
    if (!currentUser) return;
    if (confirm('Bạn có chắc chắn muốn xóa toàn bộ thông báo trong hộp thư của mình?')) {
      StorageService.clearUserNotifications(currentUser.userId);
      onRefreshNotifications();
    }
  };

  const currentRoleName = ROLES.find(r => r.roleId === currentUser?.roleId)?.roleName || 'Người dùng';

  const filteredNotifications = notifications.filter(item => {
    if (notifFilter === 'unread') return item.status === 'Chưa đọc';
    return true;
  });

  return (
    <header className="h-16 bg-white border-b border-sky-100 px-3 sm:px-6 flex items-center justify-between shrink-0 select-none relative z-30">
      {/* Title & Branding */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-1.5 -ml-1 text-slate-500 hover:text-blue-700 hover:bg-sky-50 rounded-lg transition-colors border border-transparent hover:border-sky-200"
            title={isSidebarCollapsed ? "Mở rộng thanh tác vụ" : "Thu gọn thanh tác vụ"}
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        )}
        <div className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-[#1D4ED8] shrink-0">
          <svg className="w-7 h-7 sm:w-8 sm:h-8 fill-current" viewBox="0 0 24 24">
            <path d="M12 3L1 9L12 15L21 10.09V17H23V9M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18Z" />
          </svg>
        </div>
        <div className="leading-tight min-w-0">
          <h1 className="text-xs sm:text-sm font-bold text-[#1E3A8A] tracking-tight truncate">
            Hệ thống quản lý và đăng ký
          </h1>
          <p className="text-[11px] sm:text-xs font-bold text-[#1E3A8A] truncate">
            sử dụng phòng học
          </p>
        </div>
      </div>

      {/* Right Actions: Assigned Role Badge + Notification Bell + User Profile */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* User's assigned role badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-sky-50 border border-sky-200/80 rounded-lg text-xs">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="text-slate-500 text-[11px]">Vai trò:</span>
          <span className="font-bold text-blue-800 text-[11px]">
            {currentRoleName}
          </span>
        </div>

        {/* Notifications Button */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifMenu(!showNotifMenu);
              setShowUserMenu(false);
            }}
            className={`relative p-2 rounded-xl transition-all ${
              showNotifMenu
                ? 'bg-sky-100 text-blue-700'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
            title="Thông báo của tôi"
            aria-label="Xem thông báo"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#E84A7F] text-white rounded-full text-[9px] font-bold flex items-center justify-center tabular-nums animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Responsive Notification Sheet / Dropdown (Optimized for Mobile & Desktop) */}
          {showNotifMenu && (
            <>
              {/* Backdrop Overlay (full-screen click to close on both mobile and desktop) */}
              <div
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs z-40 sm:bg-transparent sm:backdrop-blur-none"
                onClick={() => setShowNotifMenu(false)}
              />

              {/* Notification Box: Bottom-sheet on Mobile, Anchored Dropdown on Desktop */}
              <div className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl border-t border-sky-200 animate-in slide-in-from-bottom duration-200 sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 sm:rounded-2xl sm:border sm:border-sky-200 sm:max-h-[520px] sm:shadow-xl sm:animate-in sm:fade-in sm:zoom-in-95">
                {/* Mobile Pull Bar Indicator */}
                <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto my-2 shrink-0 sm:hidden" />

                {/* Header Row */}
                <div className="px-4 py-3 border-b border-sky-100 flex items-center justify-between bg-sky-50/70 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                      <Bell className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-xs sm:text-sm text-slate-900">
                          Thông báo của tôi
                        </h3>
                        {unreadCount > 0 && (
                          <span className="bg-[#E84A7F] text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                            {unreadCount} mới
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 font-medium">
                        Tài khoản: <strong className="text-blue-900">{currentUser?.fullName}</strong> ({currentUser?.userId})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="p-1.5 text-xs text-sky-700 hover:text-sky-900 hover:bg-sky-100 rounded-lg font-medium flex items-center gap-1 transition-colors"
                        title="Đánh dấu tất cả là đã đọc"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline text-[11px]">Đọc tất cả</span>
                      </button>
                    )}
                    <button
                      onClick={() => setShowNotifMenu(false)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Đóng thông báo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Filter Tabs & Quick Actions */}
                <div className="px-4 py-2 border-b border-slate-100 bg-white flex items-center justify-between text-xs shrink-0">
                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setNotifFilter('all')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                        notifFilter === 'all'
                          ? 'bg-white text-blue-800 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Tất cả ({notifications.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifFilter('unread')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                        notifFilter === 'unread'
                          ? 'bg-white text-rose-700 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Chưa đọc ({unreadCount})
                    </button>
                  </div>

                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="text-[10px] text-slate-400 hover:text-rose-600 flex items-center gap-1 font-medium px-1.5 py-1 rounded hover:bg-rose-50 transition-colors"
                      title="Xóa toàn bộ thông báo của bạn"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Xóa hết</span>
                    </button>
                  )}
                </div>

                {/* Notifications List Body */}
                <div className="overflow-y-auto divide-y divide-slate-100 max-h-[55vh] sm:max-h-72 p-1 sm:p-0">
                  {filteredNotifications.length === 0 ? (
                    <div className="py-10 px-4 text-center">
                      <div className="w-12 h-12 rounded-full bg-sky-50 text-sky-500 flex items-center justify-center mx-auto mb-2.5">
                        <BellOff className="w-5 h-5 text-sky-400" />
                      </div>
                      <p className="text-xs font-bold text-slate-700">
                        {notifFilter === 'unread'
                          ? 'Không có thông báo chưa đọc nào.'
                          : 'Hộp thông báo của bạn đang trống.'}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1 max-w-[240px] mx-auto leading-relaxed">
                        Chỉ các thông báo liên quan trực tiếp đến tài khoản{' '}
                        <span className="font-semibold text-slate-600">{currentUser?.userId}</span>{' '}
                        mới hiển thị tại đây.
                      </p>
                    </div>
                  ) : (
                    filteredNotifications.map(item => (
                      <div
                        key={item.notificationId}
                        onClick={() => {
                          handleMarkSingleRead(item.notificationId);
                          setSelectedNotifDetail(item);
                        }}
                        className={`p-3 text-left transition-all cursor-pointer hover:bg-slate-50 flex items-start justify-between gap-2.5 group relative ${
                          item.status === 'Chưa đọc'
                            ? 'bg-sky-50/60 border-l-3 border-[#E84A7F]'
                            : 'opacity-90'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          {/* Attributes Row: notificationId, userId, status, createdDate */}
                          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5 text-[10px]">
                            <div className="flex items-center gap-1.5 font-mono">
                              <span className="bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded shadow-2xs">
                                {item.notificationId}
                              </span>
                              <span className="text-slate-400">|</span>
                              <span className="text-slate-600 bg-slate-100 px-1 py-0.5 rounded">
                                TK: <strong className="text-slate-800">{item.userId}</strong>
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span
                                className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                                  item.status === 'Chưa đọc'
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {item.status}
                              </span>
                              <span className="text-slate-400 flex items-center gap-0.5 tabular-nums">
                                <Clock className="w-2.5 h-2.5 text-slate-300" />
                                {item.createdDate}
                              </span>
                            </div>
                          </div>

                          <h4 className="text-xs font-bold text-slate-900 leading-snug">
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                            {item.content}
                          </p>
                        </div>

                        {/* Action buttons on item */}
                        <div className="flex items-center gap-1 shrink-0 pt-0.5 opacity-80 group-hover:opacity-100">
                          {item.status === 'Chưa đọc' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkSingleRead(item.notificationId);
                              }}
                              className="p-1 hover:bg-sky-100 text-sky-700 rounded transition-colors"
                              title="Đánh dấu đã đọc"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => handleDeleteNotification(item.notificationId, e)}
                            className="p-1 hover:bg-rose-100 text-slate-400 hover:text-rose-600 rounded transition-colors"
                            title="Xóa thông báo này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer bar on mobile */}
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between sm:hidden">
                  <span className="text-[10px] text-slate-400">
                    Chỉ lưu trữ thông báo của tài khoản này
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNotifMenu(false)}
                    className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* User profile avatar & dropdown */}
        <div className="relative flex items-center">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifMenu(false);
            }}
            className="flex items-center gap-1.5 sm:gap-2 py-1 px-1.5 sm:px-2 hover:bg-sky-50/70 rounded-lg transition-colors group text-left"
          >
            <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-xs border border-sky-200 shrink-0">
              <svg className="w-4 h-4 fill-current text-sky-700" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            </div>
            <div className="leading-tight hidden md:block">
              <p className="text-xs font-bold text-slate-800 truncate max-w-[120px]">
                {currentUser?.fullName || 'Người dùng'}
              </p>
              <p className="text-[10px] text-slate-400">
                {currentRoleName}
              </p>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-400 group-hover:text-slate-600 ml-0.5" />
          </button>

          {showUserMenu && (
            <>
              <div
                className="fixed inset-0 z-40 bg-transparent"
                onClick={() => setShowUserMenu(false)}
              />
              <div className="absolute right-0 top-12 w-52 bg-white border border-sky-200 rounded-xl shadow-xl z-50 py-1.5 animate-in fade-in duration-150">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900 truncate">{currentUser?.fullName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {currentRoleName}
                  </span>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenPasswordModal();
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                    Đổi mật khẩu
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Đăng xuất
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* MODAL: Chi tiết thông báo (Hiển thị đầy đủ thông tin theo Bảng Thông báo) */}
      {selectedNotifDetail && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 text-xs border border-sky-200 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-pink-100 text-[#E84A7F] flex items-center justify-center font-bold">
                  <Bell className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Chi tiết thông báo
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Cấu trúc thuộc tính theo Bảng Thông báo hệ thống
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNotifDetail(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Notification Attributes Table matching Image 2 Bảng Thông báo */}
            <div className="mt-3.5 space-y-2.5">
              <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">
                    Mã thông báo (notificationId):
                  </span>
                  <strong className="font-mono text-blue-700 text-xs">
                    {selectedNotifDetail.notificationId}
                  </strong>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">
                    Mã tài khoản nhận (userId):
                  </span>
                  <strong className="font-mono text-slate-800 text-xs">
                    {selectedNotifDetail.userId}
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">
                    Ngày tạo thông báo (createdDate):
                  </span>
                  <span className="font-mono text-slate-700 font-semibold text-xs">
                    {selectedNotifDetail.createdDate}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">
                    Trạng thái thông báo (status):
                  </span>
                  <span
                    className={`inline-block font-bold px-2 py-0.5 rounded text-[11px] ${
                      selectedNotifDetail.status === 'Chưa đọc'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {selectedNotifDetail.status}
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-medium block mb-1">
                  Tiêu đề thông báo (title):
                </span>
                <p className="font-bold text-slate-900 text-xs bg-white p-2 rounded-lg border border-slate-200">
                  {selectedNotifDetail.title}
                </p>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-medium block mb-1">
                  Nội dung thông báo (content):
                </span>
                <p className="text-slate-700 text-xs bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed">
                  {selectedNotifDetail.content}
                </p>
              </div>

              {selectedNotifDetail.relatedRegistrationId && (
                <div className="p-2.5 bg-sky-50 rounded-xl border border-sky-100 text-[11px] text-sky-800 flex items-center justify-between">
                  <span>Mã đơn đăng ký liên quan:</span>
                  <strong className="font-mono text-blue-700 font-bold">
                    {selectedNotifDetail.relatedRegistrationId}
                  </strong>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={(e) => {
                  handleDeleteNotification(selectedNotifDetail.notificationId, e);
                  setSelectedNotifDetail(null);
                }}
                className="text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Xóa thông báo
              </button>

              <button
                type="button"
                onClick={() => setSelectedNotifDetail(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg text-xs transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
