import React, { useState, useEffect } from 'react';
import { User, Room, Registration, Schedule, NotificationItem } from './types';
import { StorageService } from './services/storage';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './views/DashboardView';
import { UserManagementView } from './views/UserManagementView';
import { RoomManagementView } from './views/RoomManagementView';
import { RoomSearchView } from './views/RoomSearchView';
import { RoomBookingView } from './views/RoomBookingView';
import { BookingManagementView } from './views/BookingManagementView';
import { ReportView } from './views/ReportView';
import { TimetableView } from './views/TimetableView';
import { SystemDesignView } from './views/SystemDesignView';
import { LoginView } from './views/LoginView';
import { PasswordInputField } from './components/PasswordInputField';
import { X, KeyRound, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Application database states
  const [rooms, setRooms] = useState<Room[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Pre-fill state when clicking "Đặt lịch" from Search tab
  const [bookingPrefill, setBookingPrefill] = useState<{
    roomId?: string;
    usageDate?: string;
    startTime?: string;
    endTime?: string;
  }>({});

  // Quick Password modal from top header
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [modalOldPassword, setModalOldPassword] = useState('');
  const [modalNewPassword, setModalNewPassword] = useState('');
  const [modalConfirmPassword, setModalConfirmPassword] = useState('');
  const [modalPwdError, setModalPwdError] = useState<string | null>(null);
  const [modalPwdSuccess, setModalPwdSuccess] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Initialize data on mount
  useEffect(() => {
    StorageService.initStorage();
    const storedUser = StorageService.getCurrentUser();
    setCurrentUser(storedUser);
    refreshAllData(storedUser?.userId);
  }, []);

  const refreshAllData = (userId?: string) => {
    const uid = userId !== undefined ? userId : currentUser?.userId;
    setRooms(StorageService.getRooms());
    setRegistrations(StorageService.getRegistrations());
    setSchedules(StorageService.getSchedules());
    setNotifications(uid ? StorageService.getNotifications(uid) : []);
  };

  // Re-sync notifications whenever currentUser changes
  useEffect(() => {
    if (currentUser?.userId) {
      setNotifications(StorageService.getNotifications(currentUser.userId));
    } else {
      setNotifications([]);
    }
  }, [currentUser?.userId]);

  const handleUserChange = (newUser: User) => {
    StorageService.setCurrentUser(newUser);
    setCurrentUser(newUser);
    refreshAllData(newUser.userId);
    if (newUser.roleId > 2 && (activeTab === 'users' || activeTab === 'rooms' || activeTab === 'requests' || activeTab === 'reports')) {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    StorageService.setCurrentUser(null);
    setCurrentUser(null);
    setNotifications([]);
  };

  const handleBookRoomRedirect = (roomId: string, usageDate?: string, startTime?: string, endTime?: string) => {
    setBookingPrefill({ roomId, usageDate, startTime, endTime });
    setActiveTab('booking');
  };

  const handleBookingSuccess = (newReg: Registration) => {
    refreshAllData();
  };

  const handleModalPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalPwdError(null);
    setModalPwdSuccess(null);

    if (!currentUser) return;

    if (modalOldPassword !== (currentUser.password || 'password123')) {
      setModalPwdError('Mật khẩu hiện tại không chính xác.');
      return;
    }
    if (modalNewPassword.length < 6) {
      setModalPwdError('Mật khẩu mới phải có từ 6 ký tự trở lên.');
      return;
    }
    if (modalNewPassword !== modalConfirmPassword) {
      setModalPwdError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }

    const res = StorageService.updateUser(currentUser.userId, { password: modalNewPassword });
    if (!res.success) {
      setModalPwdError(res.message);
      return;
    }

    setModalPwdSuccess('Cập nhật mật khẩu mới thành công!');
    refreshAllData();
    setTimeout(() => {
      setShowPasswordModal(false);
      setModalOldPassword('');
      setModalNewPassword('');
      setModalConfirmPassword('');
      setModalPwdSuccess(null);
    }, 1200);
  };

  // If not logged in, render the login page matching image 1
  if (!currentUser) {
    return (
      <LoginView
        onLoginSuccess={user => {
          setCurrentUser(user);
          refreshAllData(user.userId);
        }}
      />
    );
  }

  const pendingRequestsCount = registrations.filter(r => r.status === 'Chờ duyệt').length;
  const myPendingRequestsCount = registrations.filter(
    r => currentUser && r.userId.toLowerCase() === currentUser.userId.toLowerCase() && r.status === 'Chờ duyệt'
  ).length;

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsMobileMenuOpen(prev => !prev);
    } else {
      setIsSidebarCollapsed(prev => !prev);
    }
  };

  return (
    <div className="min-h-screen bg-[#EDF4FD] p-0 sm:p-3 md:p-5 lg:p-6 flex items-stretch sm:items-center justify-center font-sans antialiased overflow-x-hidden">
      {/* Outer Card Window Frame: Auto-adjusts seamlessly to full-screen on mobile and framed card on tablet/desktop */}
      <div className="w-full max-w-[1360px] h-screen sm:h-[95vh] md:h-[94vh] bg-white rounded-none sm:rounded-2xl border-0 sm:border-2 border-sky-300 shadow-xl overflow-hidden flex flex-col">
        {/* Top Header */}
        <Header
          currentUser={currentUser}
          onUserChange={handleUserChange}
          onLogout={handleLogout}
          onOpenPasswordModal={() => setShowPasswordModal(true)}
          notifications={notifications}
          onRefreshNotifications={refreshAllData}
          onToggleSidebar={handleToggleSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
        />

        {/* Content Body: Sidebar + Main Content */}
        <div className="flex-1 flex min-h-0 overflow-hidden relative">
          {/* Sidebar Navigation */}
          <Sidebar
            activeTab={activeTab}
            onTabChange={tab => {
              setActiveTab(tab);
              setIsMobileMenuOpen(false);
            }}
            currentUser={currentUser}
            onLogout={handleLogout}
            pendingCount={pendingRequestsCount}
            myPendingCount={myPendingRequestsCount}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
            isMobileOpen={isMobileMenuOpen}
            onCloseMobile={() => setIsMobileMenuOpen(false)}
          />

          {/* Dynamic Viewport: strictly vertical scroll, zero horizontal page panning on mobile */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5 md:p-6 bg-white">
            <div className="max-w-6xl mx-auto">
              {activeTab === 'dashboard' && (
                <DashboardView
                  rooms={rooms}
                  registrations={registrations}
                  schedules={schedules}
                  currentUser={currentUser}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'users' && (
                <UserManagementView
                  currentUser={currentUser}
                  onRefresh={refreshAllData}
                />
              )}

              {activeTab === 'rooms' && (
                <RoomManagementView
                  onRefresh={refreshAllData}
                  onBookRoom={handleBookRoomRedirect}
                />
              )}

              {activeTab === 'search' && (
                <RoomSearchView
                  rooms={rooms}
                  schedules={schedules}
                  onBookRoom={handleBookRoomRedirect}
                />
              )}

              {activeTab === 'timetable' && (
                <TimetableView
                  rooms={rooms}
                  currentUser={currentUser}
                  onBookRoom={handleBookRoomRedirect}
                />
              )}

              {activeTab === 'booking' && (
                <RoomBookingView
                  rooms={rooms}
                  currentUser={currentUser}
                  registrations={registrations}
                  initialRoomId={bookingPrefill.roomId}
                  initialDate={bookingPrefill.usageDate}
                  initialStartTime={bookingPrefill.startTime}
                  initialEndTime={bookingPrefill.endTime}
                  onSuccess={handleBookingSuccess}
                  onRefreshRegistrations={refreshAllData}
                />
              )}

              {activeTab === 'requests' && (
                <BookingManagementView
                  currentUser={currentUser}
                  onRefresh={refreshAllData}
                />
              )}

              {activeTab === 'reports' && (
                <ReportView
                  currentUser={currentUser}
                  onRefreshNotifications={refreshAllData}
                />
              )}

              {activeTab === 'architecture' && <SystemDesignView />}
            </div>
          </main>
        </div>
      </div>

      {/* Quick Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-xs animate-in fade-in duration-150 border border-sky-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-blue-950 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-sky-600" />
                Cập nhật mật khẩu
              </h3>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleModalPasswordSubmit} className="mt-4 space-y-3">
              {modalPwdError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{modalPwdError}</span>
                </div>
              )}
              {modalPwdSuccess && (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{modalPwdSuccess}</span>
                </div>
              )}

              <PasswordInputField
                label="Mật khẩu hiện tại"
                required
                placeholder="Nhập mật khẩu hiện tại"
                value={modalOldPassword}
                onChange={setModalOldPassword}
                showIcon={false}
              />

              <PasswordInputField
                label="Mật khẩu mới"
                required
                placeholder="Tối thiểu 6 ký tự"
                value={modalNewPassword}
                onChange={setModalNewPassword}
                helperText="Tối thiểu 6 ký tự"
                showIcon={false}
              />

              <PasswordInputField
                label="Xác nhận mật khẩu mới"
                required
                placeholder="Nhập lại mật khẩu mới"
                value={modalConfirmPassword}
                onChange={setModalConfirmPassword}
                showIcon={false}
              />

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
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
    </div>
  );
}
