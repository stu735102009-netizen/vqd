import React, { useState, useMemo } from 'react';
import { Room, TimeSlotUsage, User } from '../types';
import { StorageService } from '../services/storage';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pin,
  CheckCircle2,
  Hourglass,
  Plus,
  List,
  LayoutGrid,
  X,
  User as UserIcon,
  MapPin,
} from 'lucide-react';

interface TimetableViewProps {
  rooms: Room[];
  currentUser: User | null;
  onBookRoom: (roomId: string, usageDate?: string, startTime?: string, endTime?: string) => void;
}

const DAY_NAMES = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];
const HOURS = Array.from({ length: 15 }, (_, i) => 7 + i); // 07:00 .. 21:00

function getMondayOfWeek(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay(); // 0 = Sun, 1 = Mon...
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return dt;
}

function formatDateYMD(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateDM(dt: Date): string {
  const d = String(dt.getDate()).padStart(2, '0');
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}`;
}

function addDays(dt: Date, days: number): Date {
  const copy = new Date(dt.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export const TimetableView: React.FC<TimetableViewProps> = ({
  rooms,
  onBookRoom,
}) => {
  const [anchorDate, setAnchorDate] = useState('2026-11-16');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('all');
  const [showPending, setShowPending] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('grid');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotUsage | null>(null);

  const users = StorageService.getUsers();
  const userMap = new Map(users.map(u => [u.userId.toLowerCase(), u]));

  const weekStart = useMemo(() => getMondayOfWeek(anchorDate), [anchorDate]);
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const dt = addDays(weekStart, i);
      return {
        index: i + 1,
        label: DAY_NAMES[i],
        dateStr: formatDateYMD(dt),
        shortDate: formatDateDM(dt),
      };
    });
  }, [weekStart]);

  const targetRooms = useMemo(() => {
    return selectedRoomId === 'all' ? rooms : rooms.filter(r => r.roomId === selectedRoomId);
  }, [rooms, selectedRoomId]);

  // Build chronological schedule per day
  const weeklySlotsByDay = useMemo(() => {
    const map = new Map<string, TimeSlotUsage[]>();
    weekDays.forEach(day => {
      const daySlots: TimeSlotUsage[] = [];
      targetRooms.forEach(room => {
        const busy = StorageService.getRoomBusySlotsOnDate(room.roomId, day.dateStr, showPending);
        daySlots.push(...busy);
      });
      // Sort chronologically by startTime, then by source priority (fixed -> approved -> pending priority), then roomId
      daySlots.sort((a, b) => {
        const timeCmp = a.startTime.localeCompare(b.startTime);
        if (timeCmp !== 0) return timeCmp;
        const sourceRank = (s: TimeSlotUsage['source']) => (s === 'fixed' ? 1 : s === 'approved' ? 2 : 3);
        const srcCmp = sourceRank(a.source) - sourceRank(b.source);
        if (srcCmp !== 0) return srcCmp;
        if (a.source === 'pending' && b.source === 'pending') {
          const tierA = a.actorRoleId !== 4 ? 1 : 2;
          const tierB = b.actorRoleId !== 4 ? 1 : 2;
          if (tierA !== tierB) return tierA - tierB;
        }
        return a.roomId.localeCompare(b.roomId);
      });
      map.set(day.dateStr, daySlots);
    });
    return map;
  }, [weekDays, targetRooms, showPending]);

  const totalWeekSlots = useMemo(() => {
    let fixed = 0;
    let approved = 0;
    let pending = 0;
    weeklySlotsByDay.forEach(list => {
      list.forEach(s => {
        if (s.source === 'fixed') fixed++;
        else if (s.source === 'approved') approved++;
        else pending++;
      });
    });
    return { fixed, approved, pending, total: fixed + approved + pending };
  }, [weeklySlotsByDay]);

  const handleShiftWeek = (deltaDays: number) => {
    setAnchorDate(formatDateYMD(addDays(weekStart, deltaDays)));
  };

  // Vertical timeline layout constants (07:00 to 21:00 = 14 hours)
  const HOUR_HEIGHT = 48; // px per hour
  const DAY_START_MIN = 7 * 60;
  const DAY_END_MIN = 21 * 60;

  // Group overlapping events in a day so they render side-by-side cleanly in the TKB column
  const layoutDayColumns = (slots: TimeSlotUsage[]) => {
    const positioned: Array<{ slot: TimeSlotUsage; col: number; totalCols: number; topPx: number; heightPx: number }> = [];
    // Simple sweep-line column assignment
    const groups: TimeSlotUsage[][] = [];
    for (const slot of slots) {
      const sStart = Math.max(DAY_START_MIN, toMinutes(slot.startTime));
      const sEnd = Math.min(DAY_END_MIN, toMinutes(slot.endTime));
      if (sEnd <= sStart) continue;

      let placed = false;
      for (const g of groups) {
        const overlapsGroup = g.some(other => {
          const oStart = Math.max(DAY_START_MIN, toMinutes(other.startTime));
          const oEnd = Math.min(DAY_END_MIN, toMinutes(other.endTime));
          return sStart < oEnd && oStart < sEnd;
        });
        if (overlapsGroup) {
          g.push(slot);
          placed = true;
          break;
        }
      }
      if (!placed) groups.push([slot]);
    }

    for (const g of groups) {
      const colsEnd: number[] = [];
      const itemCols: number[] = [];
      for (const slot of g) {
        const sStart = Math.max(DAY_START_MIN, toMinutes(slot.startTime));
        const sEnd = Math.min(DAY_END_MIN, toMinutes(slot.endTime));
        let colIdx = colsEnd.findIndex(endMin => endMin <= sStart);
        if (colIdx === -1) {
          colIdx = colsEnd.length;
          colsEnd.push(sEnd);
        } else {
          colsEnd[colIdx] = sEnd;
        }
        itemCols.push(colIdx);
      }
      const totalCols = Math.max(1, colsEnd.length);
      g.forEach((slot, idx) => {
        const sStart = Math.max(DAY_START_MIN, toMinutes(slot.startTime));
        const sEnd = Math.min(DAY_END_MIN, toMinutes(slot.endTime));
        const topPx = ((sStart - DAY_START_MIN) / 60) * HOUR_HEIGHT;
        const heightPx = Math.max(28, ((sEnd - sStart) / 60) * HOUR_HEIGHT);
        positioned.push({
          slot,
          col: itemCols[idx],
          totalCols,
          topPx,
          heightPx,
        });
      });
    }

    return positioned;
  };

  const selectedRoomObj = selectedRoomId !== 'all' ? rooms.find(r => r.roomId === selectedRoomId) : null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-blue-600" />
            Lập lịch & Thời khóa biểu theo tuần (Tiến trình thời gian 07:00 – 21:00)
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Hiển thị trực quan lịch phòng học cố định, lịch đã duyệt và đơn chờ duyệt theo tuần. Hỗ trợ kiểm tra khoảng trống để đặt phòng vào giờ khác.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start text-xs">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1.5 rounded-md font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'grid' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Lưới TKB tuần
          </button>
          <button
            type="button"
            onClick={() => setViewMode('timeline')}
            className={`px-3 py-1.5 rounded-md font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'timeline' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Tiến trình thời gian
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        {/* Week Navigator */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleShiftWeek(-7)}
            className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700 cursor-pointer"
            title="Tuần trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="px-3 py-1.5 bg-sky-50 border border-sky-200 rounded-lg font-mono font-bold text-blue-900">
            Tuần: {weekDays[0].shortDate} – {weekDays[6].shortDate}/{weekStart.getFullYear()}
          </div>

          <button
            type="button"
            onClick={() => handleShiftWeek(7)}
            className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700 cursor-pointer"
            title="Tuần sau"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1 ml-1">
            <button
              type="button"
              onClick={() => setAnchorDate('2026-11-14')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                anchorDate >= '2026-11-09' && anchorDate <= '2026-11-15'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tuần 14/11
            </button>
            <button
              type="button"
              onClick={() => setAnchorDate('2026-11-16')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                anchorDate >= '2026-11-16' && anchorDate <= '2026-11-22'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tuần 16–22/11
            </button>
            <button
              type="button"
              onClick={() => setAnchorDate('2026-10-05')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                anchorDate >= '2026-10-05' && anchorDate <= '2026-10-11'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tuần 05/10
            </button>
          </div>
        </div>

        {/* Room Filter + Pending Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">Lọc phòng:</span>
            <select
              value={selectedRoomId}
              onChange={e => setSelectedRoomId(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-800 font-semibold focus:outline-none focus:border-sky-400"
            >
              <option value="all">Tất cả các phòng ({rooms.length})</option>
              {rooms.map(r => (
                <option key={r.roomId} value={r.roomId}>
                  {r.roomId} - {r.roomName} {r.isFixed ? '(Cố định)' : ''}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-700 font-medium">
            <input
              type="checkbox"
              checked={showPending}
              onChange={e => setShowPending(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Hiện đơn chờ duyệt</span>
          </label>
        </div>
      </div>

      {/* Legend + Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-3 h-3 rounded bg-indigo-600 inline-block" />
            Phòng học cố định ({totalWeekSlots.fixed})
          </span>
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
            Lịch đã duyệt ({totalWeekSlots.approved})
          </span>
          {showPending && (
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <span className="w-3 h-3 rounded bg-amber-400 border border-amber-600 border-dashed inline-block" />
              Đơn chờ duyệt theo ưu tiên ({totalWeekSlots.pending})
            </span>
          )}
        </div>

        <div className="text-[11px] text-slate-500 tabular-nums">
          Tổng ca trong tuần: <strong className="text-slate-800">{totalWeekSlots.total} ca</strong>
          {selectedRoomObj?.isFixed && (
            <span className="ml-2 text-indigo-700 font-semibold">
              · {selectedRoomObj.roomId} cố định cho {selectedRoomObj.fixedClass} (vẫn đặt được giờ trống khác)
            </span>
          )}
        </div>
      </div>

      {/* VIEW MODE 1: WEEKLY TIMETABLE GRID */}
      {viewMode === 'grid' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[980px]">
              {/* Day Headers */}
              <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-slate-200 bg-[#F1F6FD]">
                <div className="py-2.5 px-2 text-center text-[11px] font-bold text-slate-500 border-r border-slate-200">
                  Giờ
                </div>
                {weekDays.map(day => {
                  const slotsCount = (weeklySlotsByDay.get(day.dateStr) || []).length;
                  const isToday = day.dateStr === '2026-11-14';
                  return (
                    <div
                      key={day.dateStr}
                      className={`py-2 px-2 text-center border-r border-slate-200 last:border-r-0 ${
                        isToday ? 'bg-sky-100/70' : ''
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-800">{day.label}</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {day.shortDate} · <span className="text-blue-700 font-semibold">{slotsCount} ca</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Body Timeline (07:00 - 21:00) */}
              <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] relative">
                {/* Left Time Axis */}
                <div className="border-r border-slate-200 bg-slate-50/50">
                  {HOURS.slice(0, -1).map(hour => (
                    <div
                      key={hour}
                      style={{ height: `${HOUR_HEIGHT}px` }}
                      className="border-b border-slate-100 px-1.5 pt-1 text-right text-[10px] font-mono font-semibold text-slate-500"
                    >
                      {String(hour).padStart(2, '0')}:00
                    </div>
                  ))}
                </div>

                {/* 7 Day Columns */}
                {weekDays.map(day => {
                  const daySlots = weeklySlotsByDay.get(day.dateStr) || [];
                  const positioned = layoutDayColumns(daySlots);

                  return (
                    <div
                      key={day.dateStr}
                      style={{ height: `${(HOURS.length - 1) * HOUR_HEIGHT}px` }}
                      className="relative border-r border-slate-200 last:border-r-0 bg-white"
                    >
                      {/* Hourly gridlines + quick click-to-book empty hour */}
                      {HOURS.slice(0, -1).map(hour => {
                        const startStr = `${String(hour).padStart(2, '0')}:00`;
                        const endStr = `${String(Math.min(21, hour + 2)).padStart(2, '0')}:00`;
                        return (
                          <div
                            key={hour}
                            style={{ height: `${HOUR_HEIGHT}px` }}
                            onClick={() => {
                              if (selectedRoomId !== 'all') {
                                onBookRoom(selectedRoomId, day.dateStr, startStr, endStr);
                              }
                            }}
                            title={
                              selectedRoomId !== 'all'
                                ? `Nhấn để đăng ký ${selectedRoomId} ngày ${day.shortDate} từ ${startStr}`
                                : undefined
                            }
                            className={`border-b border-slate-100 ${
                              selectedRoomId !== 'all' ? 'hover:bg-emerald-50/40 cursor-pointer' : ''
                            }`}
                          />
                        );
                      })}

                      {/* Scheduled Blocks */}
                      {positioned.map(({ slot, col, totalCols, topPx, heightPx }) => {
                        const widthPct = 100 / totalCols;
                        const leftPct = col * widthPct;
                        const isFixed = slot.source === 'fixed';
                        const isApproved = slot.source === 'approved';
                        const isTeacher = slot.actorRoleId !== 4;

                        return (
                          <button
                            key={`${slot.id}-${slot.startTime}-${col}`}
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              setSelectedSlot(slot);
                            }}
                            style={{
                              top: `${topPx + 2}px`,
                              height: `${heightPx - 4}px`,
                              left: `calc(${leftPct}% + 2px)`,
                              width: `calc(${widthPct}% - 4px)`,
                            }}
                            className={`absolute rounded-lg p-1.5 text-left overflow-hidden shadow-2xs transition-transform hover:z-20 hover:scale-[1.01] cursor-pointer flex flex-col justify-between ${
                              isFixed
                                ? 'bg-indigo-50 border border-indigo-300 text-indigo-950'
                                : isApproved
                                ? 'bg-emerald-50 border border-emerald-300 text-emerald-950'
                                : 'bg-amber-50 border border-dashed border-amber-400 text-amber-950'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center justify-between gap-1 text-[10px] font-mono font-bold">
                                <span className="truncate">{slot.roomId}</span>
                                <span className="shrink-0">
                                  {isFixed ? 'Cố định' : isApproved ? 'Duyệt' : 'Chờ'}
                                </span>
                              </div>
                              <div className="text-[10px] font-semibold leading-tight truncate mt-0.5">
                                {slot.title}
                              </div>
                            </div>

                            {heightPx >= 48 && (
                              <div className="text-[9px] font-mono opacity-80 truncate">
                                {slot.startTime}–{slot.endTime} · {isTeacher ? 'GV' : 'SV'} {slot.actorName}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: CHRONOLOGICAL PROGRESSION LIST (TIẾN TRÌNH THỜI GIAN) */}
      {viewMode === 'timeline' && (
        <div className="space-y-3">
          {weekDays.map(day => {
            const slots = weeklySlotsByDay.get(day.dateStr) || [];
            const freeSlots =
              selectedRoomId !== 'all'
                ? StorageService.getRoomFreeSlotsOnDate(selectedRoomId, day.dateStr)
                : [];

            return (
              <div key={day.dateStr} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="px-4 py-2.5 bg-[#F1F6FD] border-b border-sky-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{day.label}</span>
                    <span className="text-xs font-mono text-blue-700 font-semibold">{day.dateStr}</span>
                    <span className="text-[11px] text-slate-500">· {slots.length} ca lịch</span>
                  </div>

                  {selectedRoomId !== 'all' && freeSlots.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-emerald-700 font-semibold">Khung giờ trống của {selectedRoomId}:</span>
                      {freeSlots.map((fs, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => onBookRoom(selectedRoomId, day.dateStr, fs.startTime, fs.endTime)}
                          className="px-2 py-0.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded font-mono font-semibold cursor-pointer transition-colors"
                          title={`Đặt ${selectedRoomId} khung ${fs.startTime}-${fs.endTime}`}
                        >
                          + {fs.startTime}–{fs.endTime}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {slots.length === 0 ? (
                  <div className="px-4 py-4 text-xs text-slate-400 flex items-center justify-between">
                    <span>Chưa có lịch xếp phòng trong ngày này.</span>
                    {selectedRoomId !== 'all' && (
                      <button
                        type="button"
                        onClick={() => onBookRoom(selectedRoomId, day.dateStr, '08:00', '10:00')}
                        className="px-3 py-1 bg-[#E84A7F] hover:bg-[#D93D72] text-white rounded-lg text-[11px] font-semibold cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        Đặt lịch ngày này
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {slots.map(slot => {
                      const isFixed = slot.source === 'fixed';
                      const isApproved = slot.source === 'approved';
                      const actor = userMap.get(slot.actorId.toLowerCase());
                      const roleLabel =
                        actor?.roleId === 3
                          ? 'Giáo viên'
                          : actor?.roleId && actor.roleId <= 2
                          ? 'Quản lý/QTV'
                          : 'Học sinh / SV';

                      return (
                        <div
                          key={`${slot.id}-${slot.roomId}-${slot.startTime}`}
                          onClick={() => setSelectedSlot(slot)}
                          className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 cursor-pointer text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded whitespace-nowrap">
                              {slot.startTime} – {slot.endTime}
                            </span>
                            <span className="font-mono font-bold text-blue-700 whitespace-nowrap">
                              {slot.roomId}
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">{slot.title}</div>
                              <div className="text-[11px] text-slate-500">
                                Người sử dụng: <strong className="text-slate-700">{slot.actorName}</strong> ({roleLabel})
                                {slot.priorityLevel && (
                                  <span> · Mức ưu tiên: <strong>{slot.priorityLevel}</strong></span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {isFixed ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold text-[11px]">
                                <Pin className="w-3 h-3" />
                                Phòng cố định
                              </span>
                            ) : isApproved ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                                <CheckCircle2 className="w-3 h-3" />
                                Đã duyệt
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[11px]">
                                <Hourglass className="w-3 h-3" />
                                Chờ duyệt
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: Chi tiết ca lịch & Đề xuất đặt giờ trống khác */}
      {selectedSlot && (() => {
        const roomObj = rooms.find(r => r.roomId === selectedSlot.roomId);
        const freeSlots = StorageService.getRoomFreeSlotsOnDate(selectedSlot.roomId, selectedSlot.date);
        return (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 text-xs border border-sky-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Chi tiết lịch sử dụng phòng {selectedSlot.roomId}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {selectedSlot.date} · {selectedSlot.startTime} – {selectedSlot.endTime}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSlot(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-3.5 space-y-2.5">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Hình thức:</span>
                    <span className="font-bold text-slate-800">
                      {selectedSlot.source === 'fixed'
                        ? 'Lịch phòng học cố định hàng tuần'
                        : selectedSlot.source === 'approved'
                        ? `Đơn đã duyệt (${selectedSlot.registrationId})`
                        : `Đơn chờ duyệt (${selectedSlot.registrationId})`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Nội dung / Mục đích:</span>
                    <span className="font-semibold text-slate-900">{selectedSlot.title}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <UserIcon className="w-3 h-3" /> Người sử dụng:
                    </span>
                    <span className="font-semibold text-slate-900">
                      {selectedSlot.actorName} ({selectedSlot.actorRoleId !== 4 ? 'Giáo viên / Cán bộ' : 'Học sinh / SV'})
                    </span>
                  </div>
                  {roomObj && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Vị trí:
                      </span>
                      <span className="text-slate-700">{roomObj.roomName} · {roomObj.location}</span>
                    </div>
                  )}
                </div>

                {/* Khung giờ trống khác trong cùng ngày */}
                <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-2">
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    Muốn đặt phòng {selectedSlot.roomId} vào giờ khác ngày {selectedSlot.date}?
                  </div>
                  {freeSlots.length === 0 ? (
                    <p className="text-[11px] text-rose-700">
                      Phòng không còn khung giờ trống nào khả dụng trong ngày này (hoặc đang bảo trì).
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {freeSlots.map((fs, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            const rId = selectedSlot.roomId;
                            const dt = selectedSlot.date;
                            setSelectedSlot(null);
                            onBookRoom(rId, dt, fs.startTime, fs.endTime);
                          }}
                          className="px-2.5 py-1 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-300 text-emerald-800 rounded-lg font-mono font-semibold text-[11px] transition-colors cursor-pointer"
                        >
                          Đặt {fs.startTime} – {fs.endTime}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedSlot(null)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
