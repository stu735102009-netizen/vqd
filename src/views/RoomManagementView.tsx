import React, { useState } from 'react';
import { Room, FixedSchedule } from '../types';
import { StorageService } from '../services/storage';
import {
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  X,
  CheckCircle2,
  Pin,
  Clock,
  CalendarClock,
  Plus,
  CalendarPlus,
} from 'lucide-react';

interface RoomManagementViewProps {
  onRefresh: () => void;
  onBookRoom?: (roomId: string, usageDate?: string, startTime?: string, endTime?: string) => void;
}

const DAY_NAMES: Record<number, string> = {
  1: 'Thứ 2',
  2: 'Thứ 3',
  3: 'Thứ 4',
  4: 'Thứ 5',
  5: 'Thứ 6',
  6: 'Thứ 7',
  7: 'Chủ Nhật',
};

export const RoomManagementView: React.FC<RoomManagementViewProps> = ({
  onRefresh,
  onBookRoom,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [subTab, setSubTab] = useState<'rooms' | 'fixed'>('rooms');
  const [rooms, setRooms] = useState<Room[]>(StorageService.getRooms());
  const [fixedSchedules, setFixedSchedules] = useState<FixedSchedule[]>(
    StorageService.getFixedSchedules()
  );
  const users = StorageService.getUsers();

  // Room filters
  const [searchTerm, setSearchTerm] = useState('');
  const [floorFilter, setFloorFilter] = useState('all');
  const [buildingFilter, setBuildingFilter] = useState('all');
  const [roomTypeFilter, setRoomTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fixedFilter, setFixedFilter] = useState<'all' | 'fixed' | 'shared'>('all');
  const [inspectDate, setInspectDate] = useState<string>(todayStr);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<Room | null>(null);
  const [inspectingRoom, setInspectingRoom] = useState<Room | null>(null);
  const [showAddFixedModal, setShowAddFixedModal] = useState(false);

  // Room form states
  const [formData, setFormData] = useState({
    roomId: '',
    roomName: '',
    roomType: 'Phòng học',
    capacity: 40,
    floor: 'Tầng 1',
    building: 'Tòa A',
    status: 'Trống' as Room['status'],
    facilities: 'Máy chiếu, Điều hòa',
    isFixed: false,
    fixedClass: '',
    fixedNote: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [deleteWarning, setDeleteWarning] = useState<string | null>(null);

  // Fixed schedule form states
  const [fixedForm, setFixedForm] = useState({
    roomId: rooms.find(r => r.isFixed)?.roomId || rooms[0]?.roomId || 'P.102',
    className: '',
    subject: '',
    teacherId: users.find(u => u.roleId === 3)?.userId || 'lvc',
    dayOfWeek: 1,
    startTime: '07:30',
    endTime: '11:30',
    startDate: '2026-09-01',
    endDate: '2026-12-31',
  });
  const [fixedFeedback, setFixedFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const refreshList = () => {
    setRooms(StorageService.getRooms());
    setFixedSchedules(StorageService.getFixedSchedules());
    onRefresh();
  };

  const filteredRooms = rooms.filter(r => {
    const matchesSearch =
      r.roomId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.roomName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.fixedClass || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFloor =
      floorFilter === 'all' || (r.floor ? r.floor === floorFilter : r.location.includes(floorFilter));
    const matchesBuilding =
      buildingFilter === 'all' ||
      (r.building ? r.building === buildingFilter : r.location.includes(buildingFilter));
    const matchesType = roomTypeFilter === 'all' || r.roomType === roomTypeFilter;
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesFixed =
      fixedFilter === 'all' ||
      (fixedFilter === 'fixed' && !!r.isFixed) ||
      (fixedFilter === 'shared' && !r.isFixed);
    return matchesSearch && matchesFloor && matchesBuilding && matchesType && matchesStatus && matchesFixed;
  });

  const handleOpenAdd = () => {
    setFormData({
      roomId: '',
      roomName: '',
      roomType: 'Phòng học',
      capacity: 40,
      floor: 'Tầng 1',
      building: 'Tòa A',
      status: 'Trống',
      facilities: 'Máy chiếu, Điều hòa',
      isFixed: false,
      fixedClass: '',
      fixedNote: '',
    });
    setFormError(null);
    setFormSuccess(null);
    setShowAddModal(true);
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const roomId = formData.roomId.trim().toUpperCase();
    const roomName = formData.roomName.trim();
    const roomType = formData.roomType.trim();
    const floor = formData.floor.trim();
    const building = formData.building.trim();
    const capacity = Number(formData.capacity);

    if (!roomId || !roomName || !roomType || !floor || !building || !capacity) {
      setFormError(
        'Vui lòng nhập đầy đủ các thông tin phòng học bắt buộc: Mã phòng, Tên phòng, Sức chứa, Vị trí (Tầng, Tòa) và Loại phòng.'
      );
      return;
    }
    if (capacity <= 0 || isNaN(capacity)) {
      setFormError('Sức chứa phòng học phải là số nguyên dương lớn hơn 0.');
      return;
    }
    if (formData.isFixed && !formData.fixedClass.trim()) {
      setFormError('Vui lòng nhập Tên lớp / Đơn vị sử dụng cố định khi chọn Phòng học cố định.');
      return;
    }

    const res = StorageService.addRoom({
      roomId,
      roomName,
      roomType,
      capacity,
      floor,
      building,
      location: `${floor} - ${building}`,
      status: formData.status,
      facilities: formData.facilities
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
      image: '/src/assets/images/modern_classroom_interior_1793116480493.jpg',
      isFixed: formData.isFixed,
      fixedClass: formData.isFixed ? formData.fixedClass.trim() : undefined,
      fixedNote: formData.isFixed ? formData.fixedNote.trim() : undefined,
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
    }, 1000);
  };

  const handleOpenEdit = (room: Room) => {
    setEditingRoom(room);
    let roomFloor = room.floor || 'Tầng 1';
    let roomBuilding = room.building || 'Tòa A';
    if (!room.floor && room.location) {
      const parts = room.location.split('-');
      if (parts[0]) roomFloor = parts[0].trim();
      if (parts[1]) roomBuilding = parts[1].trim();
    }

    setFormData({
      roomId: room.roomId,
      roomName: room.roomName,
      roomType: room.roomType || 'Phòng học',
      capacity: room.capacity,
      floor: roomFloor,
      building: roomBuilding,
      status: room.status,
      facilities: room.facilities?.join(', ') || 'Máy chiếu, Điều hòa',
      isFixed: !!room.isFixed,
      fixedClass: room.fixedClass || '',
      fixedNote: room.fixedNote || '',
    });
    setFormError(null);
    setFormSuccess(null);
  };

  const handleUpdateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom) return;
    setFormError(null);
    setFormSuccess(null);

    const roomName = formData.roomName.trim();
    const roomType = formData.roomType.trim();
    const floor = formData.floor.trim();
    const building = formData.building.trim();
    const capacity = Number(formData.capacity);

    if (!roomName || !roomType || !floor || !building || !capacity) {
      setFormError(
        'Vui lòng nhập đầy đủ các thông tin: Tên phòng, Sức chứa, Vị trí (Tầng, Tòa), Loại phòng và Trạng thái.'
      );
      return;
    }
    if (capacity <= 0 || isNaN(capacity)) {
      setFormError('Sức chứa phòng học phải là số nguyên dương lớn hơn 0.');
      return;
    }
    if (formData.isFixed && !formData.fixedClass.trim()) {
      setFormError('Vui lòng nhập Tên lớp / Đơn vị sử dụng cố định.');
      return;
    }

    const res = StorageService.updateRoom(editingRoom.roomId, {
      roomName,
      roomType,
      capacity,
      floor,
      building,
      location: `${floor} - ${building}`,
      status: formData.status,
      facilities: formData.facilities
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
      isFixed: formData.isFixed,
      fixedClass: formData.isFixed ? formData.fixedClass.trim() : undefined,
      fixedNote: formData.isFixed ? formData.fixedNote.trim() : undefined,
    });

    if (!res.success) {
      setFormError(res.message);
      return;
    }

    setFormSuccess('Cập nhật thông tin phòng học thành công!');
    refreshList();
    setTimeout(() => {
      setEditingRoom(null);
      setFormSuccess(null);
    }, 1000);
  };

  const handlePromptDelete = (room: Room) => {
    setDeletingRoom(room);
    setDeleteWarning(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingRoom) return;
    const res = StorageService.deleteRoom(deletingRoom.roomId);
    if (!res.success) {
      setDeleteWarning(res.message);
      return;
    }
    refreshList();
    setDeletingRoom(null);
  };

  const handleDeactivateInstead = () => {
    if (!deletingRoom) return;
    StorageService.updateRoom(deletingRoom.roomId, { status: 'Ngừng hoạt động' });
    refreshList();
    setDeletingRoom(null);
  };

  const handleAddFixedSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    setFixedFeedback(null);
    const res = StorageService.addFixedSchedule({
      roomId: fixedForm.roomId,
      className: fixedForm.className.trim(),
      subject: fixedForm.subject.trim(),
      teacherId: fixedForm.teacherId,
      dayOfWeek: Number(fixedForm.dayOfWeek),
      startTime: fixedForm.startTime,
      endTime: fixedForm.endTime,
      startDate: fixedForm.startDate,
      endDate: fixedForm.endDate,
      status: 'Đang áp dụng',
    });

    if (!res.success) {
      setFixedFeedback({ type: 'error', message: res.message });
      return;
    }

    setFixedFeedback({ type: 'success', message: res.message });
    refreshList();
    setTimeout(() => {
      setShowAddFixedModal(false);
      setFixedFeedback(null);
    }, 1000);
  };

  const handleDeleteFixedSchedule = (fixedId: string) => {
    StorageService.deleteFixedSchedule(fixedId);
    refreshList();
  };

  return (
    <div className="space-y-4">
      {/* Header & Sub-tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800">
            Quản lý phòng học & Lịch cố định
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Theo dõi phòng học cố định, khung giờ đang sử dụng trong ngày và hỗ trợ đặt phòng vào khung giờ trống khác.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setSubTab('rooms')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                subTab === 'rooms'
                  ? 'bg-white text-blue-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Danh sách phòng ({rooms.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('fixed')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                subTab === 'fixed'
                  ? 'bg-white text-indigo-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Pin className="w-3 h-3" />
              <span>Lịch phòng cố định ({fixedSchedules.length})</span>
            </button>
          </div>

          {subTab === 'rooms' ? (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-[#E84A7F] hover:bg-[#D93D72] text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              + Thêm phòng học
            </button>
          ) : (
            <button
              onClick={() => {
                setFixedFeedback(null);
                setShowAddFixedModal(true);
              }}
              className="px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm lịch cố định</span>
            </button>
          )}
        </div>
      </div>

      {/* SUB-TAB 1: Danh sách phòng & Kiểm tra giờ sử dụng */}
      {subTab === 'rooms' && (
        <>
          {/* Date Inspector Bar */}
          <div className="bg-sky-50/60 border border-sky-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <CalendarClock className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Đang kiểm tra <strong>khung giờ sử dụng &amp; giờ trống</strong> cho ngày:
              </span>
              <input
                type="date"
                value={inspectDate}
                onChange={e => setInspectDate(e.target.value)}
                className="px-2.5 py-1 bg-white border border-sky-200 rounded-lg font-mono text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setInspectDate(todayStr)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  inspectDate === todayStr
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Hôm nay ({todayStr})
              </button>
              <button
                type="button"
                onClick={() => setInspectDate('2026-11-16')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  inspectDate === '2026-11-16'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Thứ 2 (16/11)
              </button>
              <button
                type="button"
                onClick={() => setInspectDate('2026-11-20')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  inspectDate === '2026-11-20'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Thứ 6 (20/11)
              </button>
            </div>
          </div>

          {/* Filter Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm mã, tên, lớp..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg shadow-2xs focus:outline-none focus:border-sky-400 placeholder:text-slate-400"
              />
            </div>

            <select
              value={fixedFilter}
              onChange={e => setFixedFilter(e.target.value as 'all' | 'fixed' | 'shared')}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả phân loại</option>
              <option value="fixed">Phòng học cố định</option>
              <option value="shared">Phòng dùng chung</option>
            </select>

            <select
              value={roomTypeFilter}
              onChange={e => setRoomTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả loại phòng</option>
              <option value="Phòng học">Phòng học</option>
              <option value="Phòng máy">Phòng máy</option>
              <option value="Hội trường">Hội trường</option>
              <option value="Phòng họp">Phòng họp</option>
              <option value="Phòng thực hành">Phòng thực hành</option>
            </select>

            <select
              value={floorFilter}
              onChange={e => setFloorFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả tầng</option>
              <option value="Tầng 1">Tầng 1</option>
              <option value="Tầng 2">Tầng 2</option>
              <option value="Tầng 3">Tầng 3</option>
              <option value="Tầng 4">Tầng 4</option>
              <option value="Tầng 5">Tầng 5</option>
            </select>

            <select
              value={buildingFilter}
              onChange={e => setBuildingFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả tòa</option>
              <option value="Tòa A">Tòa A</option>
              <option value="Tòa B">Tòa B</option>
              <option value="Tòa C">Tòa C</option>
              <option value="Tòa D">Tòa D</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg shadow-2xs text-slate-700"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="Trống">Trống</option>
              <option value="Đang sử dụng">Đang sử dụng</option>
              <option value="Bảo trì">Bảo trì</option>
              <option value="Ngừng hoạt động">Ngừng hoạt động</option>
            </select>
          </div>

          {/* Room Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F1F6FD] text-slate-700 font-bold border-b border-sky-100">
                    <th className="py-2.5 px-3 text-center w-10">STT</th>
                    <th className="py-2.5 px-3">Phòng học</th>
                    <th className="py-2.5 px-3">Phân loại cố định</th>
                    <th className="py-2.5 px-3 text-center">Sức chứa</th>
                    <th className="py-2.5 px-3">Vị trí</th>
                    <th className="py-2.5 px-3">Đang sử dụng ngày {inspectDate} &amp; Giờ trống khác</th>
                    <th className="py-2.5 px-3 text-center">Trạng thái</th>
                    <th className="py-2.5 px-3 text-center w-36">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRooms.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        Không tìm thấy phòng học phù hợp.
                      </td>
                    </tr>
                  ) : (
                    filteredRooms.map((room, idx) => {
                      const busySlots = StorageService.getRoomBusySlotsOnDate(
                        room.roomId,
                        inspectDate,
                        true
                      );
                      const freeSlots = StorageService.getRoomFreeSlotsOnDate(
                        room.roomId,
                        inspectDate
                      );
                      const isDisabled =
                        room.status === 'Bảo trì' || room.status === 'Ngừng hoạt động';

                      return (
                        <tr key={room.roomId} className="hover:bg-sky-50/30 transition-colors align-top">
                          <td className="py-3 px-3 text-center text-slate-700 font-medium">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-mono font-bold text-slate-800">{room.roomId}</div>
                            <div className="font-semibold text-slate-700">{room.roomName}</div>
                            <div className="text-[11px] text-slate-500">
                              {room.roomType || 'Phòng học'}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            {room.isFixed ? (
                              <div>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-[11px]">
                                  <Pin className="w-3 h-3" />
                                  Phòng cố định
                                </span>
                                {room.fixedClass && (
                                  <div className="text-[11px] font-semibold text-slate-700 mt-1">
                                    {room.fixedClass}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[11px]">
                                Dùng chung
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-slate-700">
                            {room.capacity}
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            {room.location || `${room.floor || ''} - ${room.building || ''}`}
                          </td>
                          <td className="py-3 px-3 min-w-[230px]">
                            {isDisabled ? (
                              <span className="text-[11px] text-rose-600 font-medium">
                                Phòng đang {room.status.toLowerCase()} — tạm ngưng đặt lịch
                              </span>
                            ) : (
                              <div className="space-y-1.5">
                                {busySlots.length === 0 ? (
                                  <div className="text-[11px] text-emerald-700 font-medium">
                                    Chưa có lịch bận trong ngày
                                  </div>
                                ) : (
                                  <div className="flex flex-wrap gap-1">
                                    {busySlots.map(slot => (
                                      <span
                                        key={slot.id}
                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                                          slot.source === 'fixed'
                                            ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                            : slot.source === 'approved'
                                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                                            : 'bg-amber-50 text-amber-800 border-amber-200'
                                        }`}
                                        title={slot.title}
                                      >
                                        <Clock className="w-2.5 h-2.5" />
                                        {slot.startTime}-{slot.endTime}{' '}
                                        ({slot.source === 'fixed' ? 'Cố định' : slot.source === 'approved' ? 'Đã duyệt' : 'Chờ duyệt'})
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {freeSlots.length > 0 && (
                                  <div className="text-[11px] text-emerald-700">
                                    Còn <strong>{freeSlots.length}</strong> khung giờ trống:{' '}
                                    <span className="font-mono">
                                      {freeSlots.map(f => `${f.startTime}-${f.endTime}`).join(', ')}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {room.status === 'Trống' ? (
                              <span className="inline-block bg-[#D1F7DE] text-[#059669] font-bold px-3 py-0.5 rounded-full text-[11px]">
                                Trống
                              </span>
                            ) : room.status === 'Đang sử dụng' ? (
                              <span className="inline-block bg-[#FFEAEA] text-[#EF4444] font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                                Đang sử dụng
                              </span>
                            ) : room.status === 'Bảo trì' ? (
                              <span className="inline-block bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                                Bảo trì
                              </span>
                            ) : (
                              <span className="inline-block bg-slate-100 text-slate-600 font-medium px-2.5 py-0.5 rounded-full text-[11px]">
                                {room.status}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setInspectingRoom(room)}
                                className="px-2 py-1 bg-sky-50 hover:bg-sky-100 text-blue-700 border border-sky-200 rounded text-[11px] font-semibold transition-colors cursor-pointer"
                                title="Xem khung giờ sử dụng & đặt giờ trống khác"
                              >
                                Giờ trống
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(room)}
                                className="text-[#2563EB] hover:text-[#1D4ED8] transition-colors p-1 cursor-pointer"
                                title="Chỉnh sửa"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePromptDelete(room)}
                                className="text-[#EF4444] hover:text-[#DC2626] transition-colors p-1 cursor-pointer"
                                title="Xóa"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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

            <div className="px-4 py-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Hiển thị {filteredRooms.length} / {rooms.length} phòng học</span>
              <span className="text-[11px]">
                Lưu ý: Phòng đang sử dụng ở 1 khung giờ vẫn có thể đăng ký ở các khung giờ trống khác trong ngày.
              </span>
            </div>
          </div>
        </>
      )}

      {/* SUB-TAB 2: Lịch phòng học cố định */}
      {subTab === 'fixed' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-100 bg-indigo-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Pin className="w-3.5 h-3.5 text-indigo-600" />
                Bảng phân công lịch phòng học cố định theo tuần
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Lịch cố định được tự động khóa trên Thời khóa biểu và ngăn trùng lặp khi sinh viên/giáo viên đặt phòng, nhưng vẫn cho phép đặt các khung giờ trống khác.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F1F6FD] text-slate-700 font-bold border-b border-sky-100">
                  <th className="py-2.5 px-3">Mã CĐ</th>
                  <th className="py-2.5 px-3">Phòng học</th>
                  <th className="py-2.5 px-3">Lớp / Đơn vị cố định</th>
                  <th className="py-2.5 px-3">Môn học / Nội dung</th>
                  <th className="py-2.5 px-3">Giáo viên</th>
                  <th className="py-2.5 px-3">Thứ hàng tuần</th>
                  <th className="py-2.5 px-3">Khung giờ</th>
                  <th className="py-2.5 px-3">Thời gian áp dụng</th>
                  <th className="py-2.5 px-3 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fixedSchedules.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">
                      Chưa có lịch phòng học cố định nào.
                    </td>
                  </tr>
                ) : (
                  fixedSchedules.map(fs => {
                    const room = rooms.find(r => r.roomId === fs.roomId);
                    const teacher = users.find(u => u.userId.toLowerCase() === fs.teacherId.toLowerCase());
                    return (
                      <tr key={fs.fixedId} className="hover:bg-indigo-50/20">
                        <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">
                          {fs.fixedId}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-mono font-bold text-slate-800">{fs.roomId}</span>
                          <span className="block text-[11px] text-slate-500">{room?.roomName}</span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{fs.className}</td>
                        <td className="py-2.5 px-3 text-slate-700">{fs.subject}</td>
                        <td className="py-2.5 px-3 text-slate-600">
                          {teacher?.fullName || fs.teacherId}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-indigo-700">
                          {DAY_NAMES[fs.dayOfWeek] || `Thứ ${fs.dayOfWeek}`}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">
                          {fs.startTime} - {fs.endTime}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                          {fs.startDate} &rarr; {fs.endDate}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteFixedSchedule(fs.fixedId)}
                            className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                            title="Xóa lịch cố định"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: Inspect Room Usage & Book Another Free Slot */}
      {inspectingRoom && (() => {
        const busySlots = StorageService.getRoomBusySlotsOnDate(
          inspectingRoom.roomId,
          inspectDate,
          true
        );
        const freeSlots = StorageService.getRoomFreeSlotsOnDate(
          inspectingRoom.roomId,
          inspectDate
        );
        const isDisabled =
          inspectingRoom.status === 'Bảo trì' || inspectingRoom.status === 'Ngừng hoạt động';

        return (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-sky-200 animate-in fade-in duration-150">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-[#F8FBFF]">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-blue-600" />
                    Lịch sử dụng &amp; Đặt khung giờ khác — {inspectingRoom.roomId}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {inspectingRoom.roomName} · {inspectingRoom.location} · Sức chứa {inspectingRoom.capacity} chỗ
                    {inspectingRoom.isFixed && ` · Cố định (${inspectingRoom.fixedClass})`}
                  </p>
                </div>
                <button
                  onClick={() => setInspectingRoom(null)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between gap-3 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="font-medium text-slate-700">Chọn ngày kiểm tra:</span>
                  <input
                    type="date"
                    value={inspectDate}
                    onChange={e => setInspectDate(e.target.value)}
                    className="px-2.5 py-1 bg-white border border-slate-200 rounded font-mono text-xs"
                  />
                </div>

                {/* Busy slots */}
                <div>
                  <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-rose-500" />
                    Phòng đang sử dụng trong các khung giờ:
                  </h4>
                  {busySlots.length === 0 ? (
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-500">
                      Không có lịch cố định hay đơn đăng ký nào trong ngày {inspectDate}.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                      {busySlots.map(slot => (
                        <div
                          key={slot.id}
                          className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                            slot.source === 'fixed'
                              ? 'bg-indigo-50/70 border-indigo-200 text-indigo-900'
                              : slot.source === 'approved'
                              ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                              : 'bg-amber-50/70 border-amber-200 text-amber-900'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold truncate">{slot.title}</div>
                            <div className="text-[11px] opacity-80">
                              {slot.actorName} ·{' '}
                              {slot.source === 'fixed'
                                ? 'Lịch cố định'
                                : slot.source === 'approved'
                                ? 'Đã duyệt'
                                : 'Đơn chờ duyệt'}
                            </div>
                          </div>
                          <span className="font-mono font-bold shrink-0 px-2 py-0.5 bg-white/80 rounded border border-black/5">
                            {slot.startTime} - {slot.endTime}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Free slots -> Book another time */}
                <div>
                  <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Đặt phòng này vào khung giờ trống khác ({inspectDate}):
                  </h4>
                  {isDisabled ? (
                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
                      Phòng đang ở trạng thái "{inspectingRoom.status}", tạm thời không nhận đăng ký mới.
                    </div>
                  ) : freeSlots.length === 0 ? (
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
                      Phòng đã kín toàn bộ khung giờ (07:00 - 21:00) trong ngày {inspectDate}. Vui lòng chọn ngày khác.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {freeSlots.map(slot => (
                        <div
                          key={`${slot.startTime}-${slot.endTime}`}
                          className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-mono font-bold text-emerald-900">
                              {slot.startTime} - {slot.endTime}
                            </div>
                            <div className="text-[10px] text-emerald-700">
                              Trống {Math.floor(slot.durationMinutes / 60)}h
                              {slot.durationMinutes % 60 > 0 ? ` ${slot.durationMinutes % 60}p` : ''}
                            </div>
                          </div>
                          {onBookRoom && (
                            <button
                              type="button"
                              onClick={() => {
                                const rId = inspectingRoom.roomId;
                                setInspectingRoom(null);
                                onBookRoom(rId, inspectDate, slot.startTime, slot.endTime);
                              }}
                              className="px-2.5 py-1 bg-[#E84A7F] hover:bg-[#D93D72] text-white font-bold rounded text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <CalendarPlus className="w-3 h-3" />
                              Đặt giờ này
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-3 border-t border-slate-100 flex justify-end bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setInspectingRoom(null)}
                  className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg text-xs cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: Thêm phòng học */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in duration-150 border border-sky-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Thêm phòng học</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="p-5 space-y-3 text-xs max-h-[82vh] overflow-y-auto">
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
                    Mã phòng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="vd: P.303"
                    value={formData.roomId}
                    onChange={e => setFormData({ ...formData, roomId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg uppercase focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Tên phòng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="vd: Phòng 303"
                    value={formData.roomName}
                    onChange={e => setFormData({ ...formData, roomName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Sức chứa (người) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Số người"
                    value={formData.capacity}
                    onChange={e => setFormData({ ...formData, capacity: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Loại phòng <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.roomType}
                    onChange={e => setFormData({ ...formData, roomType: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-sky-400"
                  >
                    <option value="Phòng học">Phòng học</option>
                    <option value="Phòng máy">Phòng máy</option>
                    <option value="Hội trường">Hội trường</option>
                    <option value="Phòng họp">Phòng họp</option>
                    <option value="Phòng thực hành">Phòng thực hành</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Vị trí (Tầng) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.floor}
                    onChange={e => setFormData({ ...formData, floor: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-sky-400"
                  >
                    <option value="Tầng 1">Tầng 1</option>
                    <option value="Tầng 2">Tầng 2</option>
                    <option value="Tầng 3">Tầng 3</option>
                    <option value="Tầng 4">Tầng 4</option>
                    <option value="Tầng 5">Tầng 5</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Vị trí (Tòa nhà) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.building}
                    onChange={e => setFormData({ ...formData, building: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-sky-400"
                  >
                    <option value="Tòa A">Tòa A</option>
                    <option value="Tòa B">Tòa B</option>
                    <option value="Tòa C">Tòa C</option>
                    <option value="Tòa D">Tòa D</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">
                  Trạng thái phòng ban đầu <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.status}
                  onChange={e =>
                    setFormData({ ...formData, status: e.target.value as Room['status'] })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-sky-400"
                >
                  <option value="Trống">Trống</option>
                  <option value="Đang sử dụng">Đang sử dụng</option>
                  <option value="Bảo trì">Bảo trì</option>
                  <option value="Ngừng hoạt động">Ngừng hoạt động</option>
                </select>
              </div>

              {/* Phòng học cố định */}
              <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2">
                <label className="flex items-center gap-2 font-bold text-indigo-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFixed}
                    onChange={e => setFormData({ ...formData, isFixed: e.target.checked })}
                    className="rounded border-indigo-300 text-indigo-600"
                  />
                  <span>Đánh dấu là Phòng học cố định</span>
                </label>

                {formData.isFixed && (
                  <div className="space-y-2 pt-1">
                    <div>
                      <label className="block font-medium text-indigo-800 mb-1">
                        Lớp / Đơn vị sử dụng cố định <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="vd: Lớp KTPM-K21"
                        value={formData.fixedClass}
                        onChange={e => setFormData({ ...formData, fixedClass: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-indigo-800 mb-1">
                        Ghi chú lịch cố định
                      </label>
                      <input
                        type="text"
                        placeholder="vd: Cố định sáng T2, T4, T6 — giờ khác được đặt tự do"
                        value={formData.fixedNote}
                        onChange={e => setFormData({ ...formData, fixedNote: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#E84A7F] hover:bg-[#D93D72] text-white font-semibold rounded-lg shadow-xs cursor-pointer"
                >
                  Lưu phòng học
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Sửa phòng học */}
      {editingRoom && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in duration-150 border border-sky-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Cập nhật phòng học</h3>
                <p className="text-[11px] text-slate-500">
                  Mã phòng: <strong className="font-mono">{editingRoom.roomId}</strong>
                </p>
              </div>
              <button
                onClick={() => setEditingRoom(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateRoom} className="p-5 space-y-3 text-xs max-h-[82vh] overflow-y-auto">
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
                  Tên phòng <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.roomName}
                  onChange={e => setFormData({ ...formData, roomName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Sức chứa <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.capacity}
                    onChange={e => setFormData({ ...formData, capacity: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Loại phòng <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.roomType}
                    onChange={e => setFormData({ ...formData, roomType: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-sky-400"
                  >
                    <option value="Phòng học">Phòng học</option>
                    <option value="Phòng máy">Phòng máy</option>
                    <option value="Hội trường">Hội trường</option>
                    <option value="Phòng họp">Phòng họp</option>
                    <option value="Phòng thực hành">Phòng thực hành</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Vị trí (Tầng) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.floor}
                    onChange={e => setFormData({ ...formData, floor: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-sky-400"
                  >
                    <option value="Tầng 1">Tầng 1</option>
                    <option value="Tầng 2">Tầng 2</option>
                    <option value="Tầng 3">Tầng 3</option>
                    <option value="Tầng 4">Tầng 4</option>
                    <option value="Tầng 5">Tầng 5</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">
                    Vị trí (Tòa nhà) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.building}
                    onChange={e => setFormData({ ...formData, building: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-sky-400"
                  >
                    <option value="Tòa A">Tòa A</option>
                    <option value="Tòa B">Tòa B</option>
                    <option value="Tòa C">Tòa C</option>
                    <option value="Tòa D">Tòa D</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">
                  Trạng thái phòng <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.status}
                  onChange={e =>
                    setFormData({ ...formData, status: e.target.value as Room['status'] })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-sky-400"
                >
                  <option value="Trống">Trống</option>
                  <option value="Đang sử dụng">Đang sử dụng</option>
                  <option value="Bảo trì">Bảo trì</option>
                  <option value="Ngừng hoạt động">Ngừng hoạt động</option>
                </select>
              </div>

              {/* Phòng học cố định */}
              <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2">
                <label className="flex items-center gap-2 font-bold text-indigo-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFixed}
                    onChange={e => setFormData({ ...formData, isFixed: e.target.checked })}
                    className="rounded border-indigo-300 text-indigo-600"
                  />
                  <span>Phòng học cố định</span>
                </label>

                {formData.isFixed && (
                  <div className="space-y-2 pt-1">
                    <div>
                      <label className="block font-medium text-indigo-800 mb-1">
                        Lớp / Đơn vị sử dụng cố định <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="vd: Lớp KTPM-K21"
                        value={formData.fixedClass}
                        onChange={e => setFormData({ ...formData, fixedClass: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-indigo-800 mb-1">
                        Ghi chú lịch cố định
                      </label>
                      <input
                        type="text"
                        placeholder="Ghi chú khung giờ cố định"
                        value={formData.fixedNote}
                        onChange={e => setFormData({ ...formData, fixedNote: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#E84A7F] hover:bg-[#D93D72] text-white font-semibold rounded-lg shadow-xs cursor-pointer"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Thêm lịch phòng học cố định */}
      {showAddFixedModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-indigo-200 animate-in fade-in duration-150">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-indigo-50/50">
              <h3 className="font-bold text-sm text-indigo-950 flex items-center gap-2">
                <Pin className="w-4 h-4 text-indigo-600" />
                Thêm lịch phòng học cố định
              </h3>
              <button
                onClick={() => setShowAddFixedModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddFixedSchedule} className="p-5 space-y-3 text-xs">
              {fixedFeedback && (
                <div
                  className={`p-2.5 rounded-lg border flex items-start gap-2 ${
                    fixedFeedback.type === 'error'
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  }`}
                >
                  {fixedFeedback.type === 'error' ? (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{fixedFeedback.message}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Phòng học *</label>
                  <select
                    value={fixedForm.roomId}
                    onChange={e => setFixedForm({ ...fixedForm, roomId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    {rooms.map(r => (
                      <option key={r.roomId} value={r.roomId}>
                        {r.roomId} - {r.roomName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-1">Thứ hàng tuần *</label>
                  <select
                    value={fixedForm.dayOfWeek}
                    onChange={e =>
                      setFixedForm({ ...fixedForm, dayOfWeek: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map(d => (
                      <option key={d} value={d}>
                        {DAY_NAMES[d]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Lớp cố định *</label>
                  <input
                    type="text"
                    required
                    placeholder="vd: Lớp KTPM-K21"
                    value={fixedForm.className}
                    onChange={e => setFixedForm({ ...fixedForm, className: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Giáo viên phụ trách</label>
                  <select
                    value={fixedForm.teacherId}
                    onChange={e => setFixedForm({ ...fixedForm, teacherId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    {users
                      .filter(u => u.roleId <= 3)
                      .map(u => (
                        <option key={u.userId} value={u.userId}>
                          {u.fullName} ({u.userId})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 mb-1">Môn học / Nội dung *</label>
                <input
                  type="text"
                  required
                  placeholder="vd: Kỹ thuật lập trình"
                  value={fixedForm.subject}
                  onChange={e => setFixedForm({ ...fixedForm, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Từ giờ (07:00+) *</label>
                  <input
                    type="time"
                    min="07:00"
                    max="21:00"
                    required
                    value={fixedForm.startTime}
                    onChange={e => setFixedForm({ ...fixedForm, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Đến giờ (-21:00) *</label>
                  <input
                    type="time"
                    min="07:00"
                    max="21:00"
                    required
                    value={fixedForm.endTime}
                    onChange={e => setFixedForm({ ...fixedForm, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Áp dụng từ ngày *</label>
                  <input
                    type="date"
                    required
                    value={fixedForm.startDate}
                    onChange={e => setFixedForm({ ...fixedForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Đến hết ngày *</label>
                  <input
                    type="date"
                    required
                    value={fixedForm.endDate}
                    onChange={e => setFixedForm({ ...fixedForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddFixedModal(false)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold rounded-lg shadow-xs cursor-pointer"
                >
                  Lưu lịch cố định
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Xóa phòng học */}
      {deletingRoom && (() => {
        const hasActiveSchedule = StorageService.getSchedules().some(
          s => s.roomId === deletingRoom.roomId && s.date >= todayStr
        );
        const hasActiveRegistration = StorageService.getRegistrations().some(
          r => r.roomId === deletingRoom.roomId && r.status !== 'Từ chối' && r.usageDate >= todayStr
        );
        const cannotDelete = hasActiveSchedule || hasActiveRegistration;

        return (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-5 text-xs animate-in fade-in duration-150 border border-sky-200">
              <h3 className="font-bold text-sm text-slate-900 mb-2 flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-rose-600" />
                Xác nhận xóa phòng học
              </h3>
              <p className="text-slate-600 mb-3">
                Bạn có chắc chắn muốn xóa phòng{' '}
                <strong>
                  {deletingRoom.roomId} ({deletingRoom.roomName})
                </strong>
                ?
              </p>

              {cannotDelete ? (
                <div className="p-3 mb-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-xs">Không thể xóa phòng học này!</p>
                      <p className="text-[11px] mt-1 text-rose-700">
                        Phòng đang còn đơn đăng ký hoặc lịch sử dụng có hiệu lực trong hệ thống.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleDeactivateInstead}
                    className="w-full py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded text-xs transition-colors cursor-pointer"
                  >
                    Chuyển sang "Ngừng hoạt động" thay thế
                  </button>
                </div>
              ) : deleteWarning ? (
                <div className="p-3 mb-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 space-y-2">
                  <p className="font-medium">{deleteWarning}</p>
                  <button
                    onClick={handleDeactivateInstead}
                    className="w-full py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded text-xs transition-colors cursor-pointer"
                  >
                    Chuyển sang "Ngừng hoạt động"
                  </button>
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setDeletingRoom(null)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Đóng
                </button>
                {!cannotDelete && !deleteWarning && (
                  <button
                    onClick={handleConfirmDelete}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg shadow-xs cursor-pointer"
                  >
                    Xác nhận xóa
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
