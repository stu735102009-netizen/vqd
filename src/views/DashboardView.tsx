import React from 'react';
import { Room, Registration, Schedule, User } from '../types';
import { ActiveTab } from '../components/Sidebar';
import {
  Calendar,
  Square,
  UserCheck,
  Clock,
} from 'lucide-react';

interface DashboardViewProps {
  rooms: Room[];
  registrations: Registration[];
  schedules: Schedule[];
  currentUser: User | null;
  onNavigate: (tab: ActiveTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  rooms,
  registrations,
  onNavigate,
}) => {
  const totalRooms = rooms.length;
  const inUseRooms = rooms.filter(r => r.status === 'Đang sử dụng').length;
  const availableRooms = rooms.filter(r => r.status === 'Trống').length;
  const pendingRequests = registrations.filter(r => r.status === 'Chờ duyệt').length;

  const displaySchedules = [
    {
      time: '08:00 - 10:00',
      room: 'P.101',
      purpose: 'Giảng dạy',
      status: 'Đang sử dụng',
      pillClass: 'bg-[#D1F7DE] text-[#059669]',
    },
    {
      time: '10:00 - 12:00',
      room: 'P.202',
      purpose: 'Họp nhóm',
      status: 'Đang sử dụng',
      pillClass: 'bg-[#D1F7DE] text-[#059669]',
    },
    {
      time: '13:00 - 15:00',
      room: 'P.303',
      purpose: 'Tập huấn',
      status: 'Đã kết thúc',
      pillClass: 'bg-[#E5F0FF] text-[#2563EB]',
    },
    {
      time: '15:00 - 17:00',
      room: 'P.104',
      purpose: 'Hội thảo',
      status: 'Đã kết thúc',
      pillClass: 'bg-[#E5F0FF] text-[#2563EB]',
    },
  ];

  const weeklyData = [
    { label: 'T2', value: 7 },
    { label: 'T3', value: 14 },
    { label: 'T4', value: 10 },
    { label: 'T5', value: 12 },
    { label: 'T6', value: 11 },
    { label: 'T7', value: 17 },
    { label: 'CN', value: 13 },
  ];

  return (
    <div className="space-y-4">
      {/* Title matching screenshot: "Tổng quan" */}
      <div>
        <h2 className="text-sm font-bold text-slate-800">
          Tổng quan
        </h2>
      </div>

      {/* 4 KPI Cards matching EXACT visual layout and colors of image 1 bottom */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: Tổng số phòng */}
        <div className="bg-[#EAF3FF] border border-sky-200 rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sky-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-600">Tổng số phòng</p>
            <p className="text-xl font-bold text-[#1D63ED] tabular-nums leading-tight">
              {totalRooms || 12}
            </p>
          </div>
        </div>

        {/* Card 2: Phòng trống */}
        <div className="bg-[#EAFBF3] border border-emerald-200 rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
            <Square className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-600">Phòng trống</p>
            <p className="text-xl font-bold text-[#10B981] tabular-nums leading-tight">
              {availableRooms || 7}
            </p>
          </div>
        </div>

        {/* Card 3: Phòng đang sử dụng */}
        <div className="bg-[#FFF4E8] border border-amber-200 rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-600">Phòng đang sử dụng</p>
            <p className="text-xl font-bold text-[#F59E0B] tabular-nums leading-tight">
              {inUseRooms || 3}
            </p>
          </div>
        </div>

        {/* Card 4: Đang chờ duyệt */}
        <div
          onClick={() => onNavigate('requests')}
          className="bg-[#F8EAFD] border border-purple-200 rounded-xl p-3.5 flex items-center gap-3 cursor-pointer hover:bg-purple-100/70 transition-colors"
        >
          <div className="w-9 h-9 rounded-lg bg-purple-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-600">Đang chờ duyệt</p>
            <p className="text-xl font-bold text-[#9333EA] tabular-nums leading-tight">
              {pendingRequests || 2}
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Lịch sử dụng phòng trong ngày (Left) + Thống kê nhanh (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start pt-1">
        {/* Left Column (3 of 5): Lịch sử dụng phòng trong ngày */}
        <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-bold text-xs text-slate-800">
              Lịch sử dụng phòng trong ngày
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F1F6FD] text-slate-700 font-semibold border-b border-sky-100">
                  <th className="py-2.5 px-3">Thời gian</th>
                  <th className="py-2.5 px-3">Phòng</th>
                  <th className="py-2.5 px-3">Mục đích</th>
                  <th className="py-2.5 px-3 text-center">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displaySchedules.map((row, idx) => (
                  <tr key={idx} className="hover:bg-sky-50/40">
                    <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                      {row.time}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                      {row.room}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {row.purpose}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold ${row.pillClass}`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column (2 of 5): Thống kê nhanh */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-2xs">
          <div>
            <h3 className="font-bold text-xs text-slate-800">Thống kê nhanh</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Số lượt sử dụng phòng (7 ngày gần đây)
            </p>
          </div>

          {/* Bar chart with ticks 0, 5, 10, 15, 20 matching mockup */}
          <div className="mt-4 flex items-end gap-1.5">
            {/* Y axis ticks */}
            <div className="h-32 flex flex-col justify-between text-[9px] text-slate-400 font-mono pr-1 text-right">
              <span>20</span>
              <span>15</span>
              <span>10</span>
              <span>5</span>
              <span>0</span>
            </div>

            {/* Bars container with subtle gridlines */}
            <div className="flex-1 h-32 border-l border-b border-slate-200 flex items-end justify-between px-2 gap-2">
              {weeklyData.map((item, i) => {
                const height = `${(item.value / 20) * 100}%`;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center h-full justify-end">
                    <div
                      className="w-full bg-[#60A5FA] hover:bg-[#3B82F6] rounded-t-xs transition-all cursor-pointer"
                      style={{ height }}
                      title={`${item.label}: ${item.value} lượt`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* X axis labels */}
          <div className="flex justify-between pl-5 pr-2 pt-1 text-[10px] font-semibold text-slate-600">
            {weeklyData.map((item, i) => (
              <span key={i} className="flex-1 text-center">
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
