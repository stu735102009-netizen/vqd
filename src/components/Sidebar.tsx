import React, { useState } from 'react';
import { User } from '../types';
import {
  Home,
  Users,
  DoorOpen,
  Search,
  Calendar,
  ClipboardList,
  BarChart2,
  CalendarDays,
  Network,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

export type ActiveTab =
  | 'dashboard'
  | 'users'
  | 'rooms'
  | 'search'
  | 'timetable'
  | 'booking'
  | 'requests'
  | 'reports'
  | 'architecture';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentUser: User | null;
  onLogout: () => void;
  pendingCount: number;
  myPendingCount?: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  currentUser,
  onLogout,
  pendingCount,
  myPendingCount,
  isCollapsed: controlledCollapsed,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;
  const toggleCollapse = onToggleCollapse || (() => setInternalCollapsed(prev => !prev));

  const roleId = currentUser?.roleId || 4;
  const isAdmin = roleId === 1;
  const isManagerOrAdmin = roleId === 1 || roleId === 2;

  const navItems = [
    {
      id: 'dashboard' as ActiveTab,
      label: 'Trang chủ',
      icon: Home,
      visible: true,
    },
    {
      id: 'users' as ActiveTab,
      label: 'Quản lý tài khoản',
      icon: Users,
      visible: isAdmin,
    },
    {
      id: 'rooms' as ActiveTab,
      label: 'Quản lý phòng học',
      icon: DoorOpen,
      visible: isManagerOrAdmin,
    },
    {
      id: 'search' as ActiveTab,
      label: 'Tra cứu phòng',
      icon: Search,
      visible: true,
    },
    {
      id: 'timetable' as ActiveTab,
      label: 'Lập lịch tuần (TKB)',
      icon: CalendarDays,
      visible: true,
    },
    {
      id: 'booking' as ActiveTab,
      label: 'Đăng ký sử dụng phòng',
      icon: Calendar,
      visible: true,
      badge: myPendingCount && myPendingCount > 0 ? myPendingCount : undefined,
    },
    {
      id: 'requests' as ActiveTab,
      label: 'Quản lý đăng ký',
      icon: ClipboardList,
      visible: isManagerOrAdmin,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      id: 'reports' as ActiveTab,
      label: 'Báo cáo và thống kê',
      icon: BarChart2,
      visible: isManagerOrAdmin,
    },
    {
      id: 'architecture' as ActiveTab,
      label: 'Sơ đồ tuần tự & CSDL',
      icon: Network,
      visible: true,
    },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs z-40 lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 lg:static lg:z-auto
          ${isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
          ${isCollapsed ? 'lg:w-16' : 'lg:w-56'}
          w-64 bg-white text-slate-700 flex flex-col shrink-0 border-r border-sky-100 select-none transition-all duration-200 ease-in-out
        `}
      >
        {/* Navigation list matching exact sidebar styling in screenshots */}
        <div className="flex-1 py-3 px-2 space-y-1 overflow-y-auto text-xs">
          {/* Header Row: Title & Toggle/Close Button */}
          <div
            className={`flex items-center pb-2 mb-2 border-b border-sky-100/80 ${
              isCollapsed ? 'lg:justify-center px-2' : 'justify-between px-2'
            }`}
          >
            <span
              className={`text-[11px] font-bold text-slate-400 uppercase tracking-wider ${
                isCollapsed ? 'lg:hidden block' : 'block'
              }`}
            >
              Danh mục
            </span>

            {/* Desktop Toggle Button */}
            <button
              type="button"
              onClick={toggleCollapse}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-purple-50 transition-colors items-center justify-center cursor-pointer border border-slate-200/60 hover:border-purple-200 shadow-2xs"
              title={isCollapsed ? 'Mở rộng thanh tác vụ' : 'Thu gọn thanh tác vụ'}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4 text-purple-600" />
              ) : (
                <ChevronLeft className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Đóng menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {navItems
            .filter(item => item.visible)
            .map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  title={item.label}
                  className={`w-full flex items-center rounded-lg font-medium transition-all text-left relative ${
                    isCollapsed ? 'lg:justify-center px-3 lg:px-0 py-2.5' : 'justify-between px-3 py-2.5'
                  } ${
                    isActive
                      ? 'bg-[#F2EAFA] text-[#7C3AED] font-semibold border border-purple-200/70 shadow-2xs'
                      : 'text-slate-700 hover:text-blue-700 hover:bg-slate-50'
                  }`}
                >
                  <div className={`flex items-center gap-2.5 ${isCollapsed ? 'lg:justify-center truncate' : 'truncate'}`}>
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#7C3AED]' : 'text-slate-600'
                      }`}
                    />
                    <span className={`truncate text-xs ${isCollapsed ? 'lg:hidden block' : 'block'}`}>
                      {item.label}
                    </span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`${
                        isCollapsed
                          ? 'lg:absolute lg:top-1 lg:right-1.5 lg:w-2.5 lg:h-2.5 lg:rounded-full lg:p-0 text-[10px] font-bold px-1.5 py-0.2 rounded-full tabular-nums'
                          : 'text-[10px] font-bold px-1.5 py-0.2 rounded-full tabular-nums'
                      } ${
                        isActive ? 'bg-[#7C3AED] text-white' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <span className={isCollapsed ? 'lg:hidden' : ''}>{item.badge}</span>
                    </span>
                  )}
                </button>
              );
            })}

          {/* Đăng xuất */}
          <button
            onClick={() => {
              onLogout();
              if (onCloseMobile) onCloseMobile();
            }}
            title="Đăng xuất"
            className={`w-full flex items-center rounded-lg text-slate-700 hover:text-rose-600 hover:bg-rose-50 font-medium transition-colors text-left ${
              isCollapsed ? 'lg:justify-center px-3 lg:px-0 py-2.5' : 'gap-2.5 px-3 py-2.5'
            }`}
          >
            <LogOut className="w-4 h-4 text-slate-600 shrink-0" />
            <span className={`text-xs ${isCollapsed ? 'lg:hidden block' : 'block'}`}>Đăng xuất</span>
          </button>
        </div>
      </aside>
    </>
  );
};
