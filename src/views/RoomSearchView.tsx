import React, { useState } from 'react';
import { Search, Pin, Clock, CalendarPlus } from 'lucide-react';
import { Room, Schedule } from '../types';
import { StorageService } from '../services/storage';

interface RoomSearchViewProps {
  rooms: Room[];
  schedules: Schedule[];
  onBookRoom: (roomId: string, usageDate?: string, startTime?: string, endTime?: string) => void;
}

export const RoomSearchView: React.FC<RoomSearchViewProps> = ({
  rooms,
  onBookRoom,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [roomQuery, setRoomQuery] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('all');
  const [selectedBuilding, setSelectedBuilding] = useState('all');
  const [selectedRoomType, setSelectedRoomType] = useState('all');
  const [minCapacity, setMinCapacity] = useState<number | ''>('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [fixedFilter, setFixedFilter] = useState<'all' | 'fixed' | 'shared'>('all');
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('11:00');

  const searchResults = rooms
    .map(room => {
      const matchesQuery =
        !roomQuery.trim() ||
        room.roomId.toLowerCase().includes(roomQuery.toLowerCase()) ||
        room.roomName.toLowerCase().includes(roomQuery.toLowerCase()) ||
        (room.fixedClass || '').toLowerCase().includes(roomQuery.toLowerCase());

      const roomFloor =
        room.floor || (room.location?.includes('Tầng') ? room.location.split('-')[0].trim() : '');
      const matchesFloor =
        selectedFloor === 'all' || roomFloor === selectedFloor || room.location.includes(selectedFloor);

      const roomBuilding =
        room.building ||
        (room.location?.includes('Tòa') || room.location?.includes('Nhà')
          ? room.location.split('-')[1]?.trim()
          : '');
      const matchesBuilding =
        selectedBuilding === 'all' ||
        roomBuilding === selectedBuilding ||
        room.location.includes(selectedBuilding);

      const matchesRoomType = selectedRoomType === 'all' || room.roomType === selectedRoomType;
      const matchesCapacity = minCapacity === '' || room.capacity >= Number(minCapacity);
      const matchesFixed =
        fixedFilter === 'all' ||
        (fixedFilter === 'fixed' && !!room.isFixed) ||
        (fixedFilter === 'shared' && !room.isFixed);

      const isMaintenanceOrDisabled =
        room.status === 'Bảo trì' || room.status === 'Ngừng hoạt động';

      const conflictCheck = StorageService.checkRoomConflict(
        room.roomId,
        selectedDate,
        startTime,
        endTime
      );

      // Lịch khả dụng được tính strictly theo khoảng thời gian [startTime, endTime] trên selectedDate:
      // Một phòng có status "Đang sử dụng" vẫn KHẢ DỤNG ("Trống") ở các khung giờ không trùng lịch!
      let availabilityStatus: string = 'Trống';
      if (isMaintenanceOrDisabled) {
        availabilityStatus = room.status;
      } else if (conflictCheck.hasConflict) {
        availabilityStatus = 'Đang sử dụng';
      } else {
        availabilityStatus = 'Trống';
      }

      const matchesStatus =
        selectedStatus === 'all' || availabilityStatus === selectedStatus;

      const isAvailable = availabilityStatus === 'Trống';
      const busySlots = StorageService.getRoomBusySlotsOnDate(room.roomId, selectedDate, false);
      const freeSlots = StorageService.getRoomFreeSlotsOnDate(room.roomId, selectedDate);

      return {
        room,
        matches:
          matchesQuery &&
          matchesFloor &&
          matchesBuilding &&
          matchesRoomType &&
          matchesCapacity &&
          matchesFixed &&
          matchesStatus,
        availabilityStatus,
        isAvailable,
        conflictCheck,
        busySlots,
        freeSlots,
      };
    })
    .filter(res => res.matches);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handleResetFilters = () => {
    setRoomQuery('');
    setSelectedFloor('all');
    setSelectedBuilding('all');
    setSelectedRoomType('all');
    setMinCapacity('');
    setSelectedStatus('all');
    setFixedFilter('all');
    setSelectedDate(todayStr);
    setStartTime('08:00');
    setEndTime('11:00');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-sm font-bold text-slate-800">
          Tra cứu phòng học &amp; Khung giờ trống
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Nếu phòng học đang có lịch (hoặc là phòng cố định) ở khung giờ bạn tìm, bạn vẫn có thể chọn <strong>khung giờ trống khác trong ngày</strong> để đăng ký.
        </p>
      </div>

      {/* Filter Box */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs space-y-3 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-2.5">
          <div>
            <label className="block text-slate-600 mb-1 font-medium">Tên phòng / Lớp</label>
            <input
              type="text"
              placeholder="vd: P.101, KTPM..."
              value={roomQuery}
              onChange={e => setRoomQuery(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg shadow-2xs focus:outline-none focus:border-sky-400 placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-slate-600 mb-1 font-medium">Tầng</label>
            <select
              value={selectedFloor}
              onChange={e => setSelectedFloor(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả tầng</option>
              <option value="Tầng 1">Tầng 1</option>
              <option value="Tầng 2">Tầng 2</option>
              <option value="Tầng 3">Tầng 3</option>
              <option value="Tầng 4">Tầng 4</option>
              <option value="Tầng 5">Tầng 5</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 mb-1 font-medium">Tòa nhà</label>
            <select
              value={selectedBuilding}
              onChange={e => setSelectedBuilding(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả tòa</option>
              <option value="Tòa A">Tòa A</option>
              <option value="Tòa B">Tòa B</option>
              <option value="Tòa C">Tòa C</option>
              <option value="Tòa D">Tòa D</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 mb-1 font-medium">Sức chứa từ</label>
            <input
              type="number"
              min="1"
              placeholder="Số chỗ..."
              value={minCapacity}
              onChange={e => setMinCapacity(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg shadow-2xs placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-slate-600 mb-1 font-medium">Loại phòng</label>
            <select
              value={selectedRoomType}
              onChange={e => setSelectedRoomType(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả loại phòng</option>
              <option value="Phòng học">Phòng học</option>
              <option value="Phòng máy">Phòng máy</option>
              <option value="Hội trường">Hội trường</option>
              <option value="Phòng họp">Phòng họp</option>
              <option value="Phòng thực hành">Phòng thực hành</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 mb-1 font-medium">Phân loại cố định</label>
            <select
              value={fixedFilter}
              onChange={e => setFixedFilter(e.target.value as 'all' | 'fixed' | 'shared')}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả</option>
              <option value="fixed">Phòng cố định</option>
              <option value="shared">Phòng dùng chung</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 mb-1 font-medium">Trạng thái khung giờ</label>
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả</option>
              <option value="Trống">Trống (Khả dụng)</option>
              <option value="Đang sử dụng">Đang sử dụng giờ này</option>
              <option value="Bảo trì">Bảo trì</option>
              <option value="Ngừng hoạt động">Ngừng hoạt động</option>
            </select>
          </div>
        </div>

        {/* Row 2: Khung giờ kiểm tra & Nút tìm kiếm */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end pt-2 border-t border-slate-100">
          <div className="md:col-span-4">
            <label className="block text-slate-600 mb-1 font-medium">Ngày dự kiến sử dụng</label>
            <input
              type="date"
              required
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg shadow-2xs font-mono text-xs"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block text-slate-600 mb-1 font-medium">Khung giờ (07:00 - 21:00)</label>
            <div className="flex items-center gap-1.5 min-w-0">
              <input
                type="time"
                value={startTime}
                min="07:00"
                max="21:00"
                onChange={e => setStartTime(e.target.value)}
                className="w-full min-w-0 px-2 py-1.5 border border-slate-200 rounded-lg shadow-2xs font-mono text-xs"
              />
              <span className="text-slate-400 text-xs shrink-0 px-0.5">Đến</span>
              <input
                type="time"
                value={endTime}
                min="07:00"
                max="21:00"
                onChange={e => setEndTime(e.target.value)}
                className="w-full min-w-0 px-2 py-1.5 border border-slate-200 rounded-lg shadow-2xs font-mono text-xs"
              />
            </div>
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="w-1/3 py-2 px-3 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 font-medium text-xs rounded-lg transition-colors cursor-pointer"
            >
              Đặt lại
            </button>
            <button
              type="submit"
              className="w-2/3 py-2 px-4 bg-[#E84A7F] hover:bg-[#D93D72] active:bg-[#C23363] text-white font-bold text-xs rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Tra cứu phòng</span>
            </button>
          </div>
        </div>
      </form>

      {/* Subtitle */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-xs text-slate-800">
          Kết quả tra cứu ({searchResults.length} phòng) — Ngày {selectedDate} ({startTime} - {endTime})
        </h3>
      </div>

      {/* Results Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F1F6FD] text-slate-700 font-bold border-b border-sky-100">
                <th className="py-2.5 px-3 text-center w-10">STT</th>
                <th className="py-2.5 px-3">Phòng học</th>
                <th className="py-2.5 px-3 text-center">Sức chứa</th>
                <th className="py-2.5 px-3">Vị trí</th>
                <th className="py-2.5 px-3">Lịch bận &amp; Giờ trống khác trong ngày</th>
                <th className="py-2.5 px-3 text-center">Khả dụng ({startTime}-{endTime})</th>
                <th className="py-2.5 px-3 text-center w-36">Đặt lịch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {searchResults.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Không tìm thấy phòng phù hợp với điều kiện tìm kiếm.
                  </td>
                </tr>
              ) : (
                searchResults.map((item, idx) => {
                  const { room, isAvailable, availabilityStatus, busySlots, freeSlots, conflictCheck } = item;
                  const isMaint = room.status === 'Bảo trì' || room.status === 'Ngừng hoạt động';

                  return (
                    <tr key={room.roomId} className="hover:bg-sky-50/30 transition-colors align-top">
                      <td className="py-3 px-3 text-center text-slate-700 font-medium">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-slate-800">{room.roomId}</span>
                          {room.isFixed && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                              <Pin className="w-2.5 h-2.5" />
                              Cố định
                            </span>
                          )}
                        </div>
                        <div className="font-semibold text-slate-700">{room.roomName}</div>
                        <div className="text-[11px] text-slate-500">
                          {room.roomType || 'Phòng học'}
                          {room.fixedClass ? ` · ${room.fixedClass}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-slate-700">
                        {room.capacity}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {room.location || `${room.floor || ''} - ${room.building || ''}`}
                      </td>
                      <td className="py-3 px-3 min-w-[230px]">
                        {isMaint ? (
                          <span className="text-[11px] text-rose-600">
                            Đang {room.status.toLowerCase()}
                          </span>
                        ) : (
                          <div className="space-y-1.5">
                            {busySlots.length === 0 ? (
                              <span className="text-[11px] text-emerald-700 font-medium">
                                Trống cả ngày (07:00 - 21:00)
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {busySlots.map(b => (
                                  <span
                                    key={b.id}
                                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                                      b.source === 'fixed'
                                        ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                        : 'bg-rose-50 text-rose-700 border-rose-200'
                                    }`}
                                    title={b.title}
                                  >
                                    <Clock className="w-2.5 h-2.5" />
                                    Bận {b.startTime}-{b.endTime} ({b.source === 'fixed' ? 'Cố định' : 'Đã duyệt'})
                                  </span>
                                ))}
                              </div>
                            )}

                            {!isAvailable && freeSlots.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                                <span className="text-[10px] font-semibold text-emerald-700">
                                  Đặt giờ khác:
                                </span>
                                {freeSlots.map(fs => (
                                  <button
                                    key={`${fs.startTime}-${fs.endTime}`}
                                    type="button"
                                    onClick={() =>
                                      onBookRoom(room.roomId, selectedDate, fs.startTime, fs.endTime)
                                    }
                                    className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                                  >
                                    <CalendarPlus className="w-2.5 h-2.5" />
                                    {fs.startTime}-{fs.endTime}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {isAvailable ? (
                          <span className="inline-block bg-[#D1F7DE] text-[#059669] font-bold px-3 py-0.5 rounded-full text-[11px]">
                            Trống
                          </span>
                        ) : availabilityStatus === 'Đang sử dụng' ? (
                          <div className="space-y-0.5">
                            <span className="inline-block bg-[#FFF4E8] text-[#D97706] font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                              Đang sử dụng
                            </span>
                            {conflictCheck.conflictSource === 'fixed' && (
                              <div className="text-[10px] text-indigo-700">Trùng lịch cố định</div>
                            )}
                          </div>
                        ) : availabilityStatus === 'Bảo trì' ? (
                          <span className="inline-block bg-[#FFEAEA] text-[#EF4444] font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                            Bảo trì
                          </span>
                        ) : (
                          <span className="inline-block bg-slate-100 text-slate-500 font-medium px-2.5 py-0.5 rounded-full text-[11px]">
                            {availabilityStatus}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {isAvailable ? (
                          <button
                            onClick={() => onBookRoom(room.roomId, selectedDate, startTime, endTime)}
                            className="px-3.5 py-1.5 bg-[#E84A7F] hover:bg-[#D93D72] text-white rounded-md font-bold text-xs shadow-2xs transition-colors cursor-pointer"
                          >
                            Đặt lịch
                          </button>
                        ) : !isMaint && freeSlots.length > 0 ? (
                          <button
                            onClick={() =>
                              onBookRoom(
                                room.roomId,
                                selectedDate,
                                freeSlots[0].startTime,
                                freeSlots[0].endTime
                              )
                            }
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-bold text-[11px] shadow-2xs transition-colors cursor-pointer"
                            title={`Đặt khung giờ trống ${freeSlots[0].startTime} - ${freeSlots[0].endTime}`}
                          >
                            Đặt giờ khác
                          </button>
                        ) : (
                          <button
                            disabled
                            className="px-2.5 py-1.5 bg-slate-100 text-slate-400 rounded-md font-medium text-xs cursor-not-allowed"
                          >
                            Không khả dụng
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
