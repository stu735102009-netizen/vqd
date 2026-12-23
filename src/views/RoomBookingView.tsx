import React, { useState, useEffect } from 'react';
import { Room, User, Registration, PriorityLevel } from '../types';
import { StorageService } from '../services/storage';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  XCircle,
  Calendar,
  Users,
  FileText,
  PlusCircle,
  History,
  Building2,
  MapPin,
  Check,
  ShieldAlert,
  Pin,
  CalendarPlus,
} from 'lucide-react';

interface RoomBookingViewProps {
  rooms: Room[];
  currentUser: User | null;
  registrations?: Registration[];
  initialRoomId?: string;
  initialDate?: string;
  initialStartTime?: string;
  initialEndTime?: string;
  onSuccess: (reg: Registration) => void;
  onRefreshRegistrations?: () => void;
}

export const RoomBookingView: React.FC<RoomBookingViewProps> = ({
  rooms,
  currentUser,
  registrations: externalRegistrations,
  initialRoomId,
  initialDate,
  initialStartTime,
  initialEndTime,
  onSuccess,
  onRefreshRegistrations,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const isTeacherOrStaff = (currentUser?.roleId ?? 4) <= 3;

  const [activeSubTab, setActiveSubTab] = useState<'new_booking' | 'my_bookings'>('new_booking');
  const [internalRegistrations, setInternalRegistrations] = useState<Registration[]>(
    externalRegistrations || StorageService.getRegistrations()
  );

  const defaultRoom = initialRoomId
    ? rooms.find(r => r.roomId === initialRoomId) || rooms[0]
    : rooms[0];

  const [selectedRoomId, setSelectedRoomId] = useState(defaultRoom?.roomId || 'P.101');
  const [usageDate, setUsageDate] = useState(initialDate || todayStr);
  const [startTime, setStartTime] = useState(initialStartTime || '10:00');
  const [endTime, setEndTime] = useState(initialEndTime || '12:00');
  const [purpose, setPurpose] = useState(isTeacherOrStaff ? 'Giảng dạy' : 'Học nhóm');
  const [participantCount, setParticipantCount] = useState<number>(30);
  const [priorityLevel, setPriorityLevel] = useState<PriorityLevel>(
    isTeacherOrStaff ? 'Cao' : 'Trung bình'
  );
  const [notes, setNotes] = useState('');

  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    message: string;
    reg?: Registration;
  } | null>(null);
  const [cancelMsg, setCancelMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );
  const [statusFilter, setStatusFilter] = useState<'all' | 'Chờ duyệt' | 'Đã duyệt' | 'Từ chối'>(
    'all'
  );

  useEffect(() => {
    if (externalRegistrations) {
      setInternalRegistrations(externalRegistrations);
    } else {
      setInternalRegistrations(StorageService.getRegistrations());
    }
  }, [externalRegistrations]);

  useEffect(() => {
    if (initialRoomId) setSelectedRoomId(initialRoomId);
    if (initialDate) setUsageDate(initialDate);
    if (initialStartTime) setStartTime(initialStartTime);
    if (initialEndTime) setEndTime(initialEndTime);
  }, [initialRoomId, initialDate, initialStartTime, initialEndTime]);

  const currentRoom = rooms.find(r => r.roomId === selectedRoomId) || rooms[0];
  const conflictCheck = StorageService.checkRoomConflict(
    selectedRoomId,
    usageDate,
    startTime,
    endTime
  );
  const roomBusySlots = StorageService.getRoomBusySlotsOnDate(selectedRoomId, usageDate, true);
  const roomFreeSlots = StorageService.getRoomFreeSlotsOnDate(selectedRoomId, usageDate);

  const myRegistrations = internalRegistrations.filter(
    r => currentUser && r.userId.toLowerCase() === currentUser.userId.toLowerCase()
  );

  const pendingCount = myRegistrations.filter(r => r.status === 'Chờ duyệt').length;
  const approvedCount = myRegistrations.filter(r => r.status === 'Đã duyệt').length;
  const rejectedCount = myRegistrations.filter(r => r.status === 'Từ chối').length;

  const filteredMyRegistrations = myRegistrations.filter(r => {
    if (statusFilter === 'all') return true;
    return r.status === statusFilter;
  });

  const handleReset = () => {
    setSelectedRoomId(rooms[0]?.roomId || 'P.101');
    setUsageDate(todayStr);
    setStartTime('10:00');
    setEndTime('12:00');
    setPurpose(isTeacherOrStaff ? 'Giảng dạy' : 'Học nhóm');
    setParticipantCount(30);
    setPriorityLevel(isTeacherOrStaff ? 'Cao' : 'Trung bình');
    setNotes('');
    setFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!currentUser) {
      setFeedback({ type: 'error', message: 'Bạn cần đăng nhập để thực hiện đăng ký phòng.' });
      return;
    }

    if (
      !selectedRoomId ||
      !usageDate ||
      !startTime ||
      !endTime ||
      !purpose ||
      !participantCount
    ) {
      setFeedback({
        type: 'error',
        message:
          'Thiếu thông tin bắt buộc! Vui lòng điền đầy đủ: Mã phòng, Ngày sử dụng, Thời gian bắt đầu, Thời gian kết thúc, Mục đích sử dụng và Số lượng người tham gia.',
      });
      return;
    }

    const minTime = '07:00';
    const maxTime = '21:00';
    if (startTime < minTime || startTime > maxTime || endTime < minTime || endTime > maxTime) {
      setFeedback({
        type: 'error',
        message:
          'Thời gian sử dụng phòng không hợp lệ! Phòng học chỉ được phép sử dụng từ 7h00 sáng (07:00) đến 9h00 tối (21:00). Vui lòng điều chỉnh lại thời gian bắt đầu và kết thúc.',
      });
      return;
    }

    if (startTime >= endTime) {
      setFeedback({
        type: 'error',
        message: 'Thời gian không hợp lệ! Thời gian kết thúc phải sau thời gian bắt đầu.',
      });
      return;
    }

    if (Number(participantCount) <= 0) {
      setFeedback({
        type: 'error',
        message: 'Số lượng người tham gia phải là số nguyên dương lớn hơn 0.',
      });
      return;
    }

    const res = StorageService.createRegistration({
      userId: currentUser.userId,
      roomId: selectedRoomId,
      usageDate,
      startTime,
      endTime,
      purpose,
      participantCount: Number(participantCount),
      priorityLevel,
      notes: notes.trim(),
    });

    if (!res.success) {
      setFeedback({ type: 'error', message: res.message });
      return;
    }

    if (res.registration) {
      setFeedback({
        type: 'success',
        message: res.message,
        reg: res.registration,
      });

      setInternalRegistrations(StorageService.getRegistrations());
      onSuccess(res.registration);
      if (onRefreshRegistrations) onRefreshRegistrations();
    }
  };

  const handleCancelRegistration = (regId: string) => {
    if (!currentUser) return;
    if (confirm(`Bạn có chắc chắn muốn hủy đơn đăng ký ${regId}?`)) {
      const res = StorageService.cancelRegistration(regId, currentUser.userId);
      if (!res.success) {
        setCancelMsg({ type: 'error', text: res.message });
      } else {
        setCancelMsg({ type: 'success', text: res.message });
        setInternalRegistrations(StorageService.getRegistrations());
        if (onRefreshRegistrations) onRefreshRegistrations();
      }
      setTimeout(() => setCancelMsg(null), 3500);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            Đăng ký và trạng thái đơn phòng học
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Gửi yêu cầu mượn phòng học (tự động gắn mức độ ưu tiên theo vai trò &amp; thời gian gửi đơn) của{' '}
            <strong>{currentUser?.fullName}</strong> ({currentUser?.userId})
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveSubTab('new_booking')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'new_booking'
                ? 'bg-white text-blue-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5 text-blue-600" />
            <span>Tạo đơn đăng ký</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('my_bookings')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all relative cursor-pointer ${
              activeSubTab === 'my_bookings'
                ? 'bg-white text-blue-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5 text-blue-600" />
            <span>Đơn của tôi ({myRegistrations.length})</span>
            {pendingCount > 0 && <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div
          onClick={() => {
            setActiveSubTab('my_bookings');
            setStatusFilter('all');
          }}
          className={`p-3 rounded-xl border transition-all cursor-pointer ${
            activeSubTab === 'my_bookings' && statusFilter === 'all'
              ? 'bg-blue-50/80 border-blue-300 ring-1 ring-blue-300'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="text-[11px] font-medium text-slate-500">Tổng số đơn</div>
          <div className="text-lg font-bold text-slate-900 mt-0.5">{myRegistrations.length}</div>
          <div className="text-[10px] text-slate-400">Đã gửi trong hệ thống</div>
        </div>

        <div
          onClick={() => {
            setActiveSubTab('my_bookings');
            setStatusFilter('Chờ duyệt');
          }}
          className={`p-3 rounded-xl border transition-all cursor-pointer ${
            activeSubTab === 'my_bookings' && statusFilter === 'Chờ duyệt'
              ? 'bg-amber-50 border-amber-300 ring-1 ring-amber-300'
              : 'bg-white border-slate-200 hover:border-amber-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-amber-700">Chờ xét duyệt</span>
            <Clock className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-lg font-bold text-amber-900 mt-0.5">{pendingCount}</div>
          <div className="text-[10px] text-amber-600">Đang chờ quản lý duyệt</div>
        </div>

        <div
          onClick={() => {
            setActiveSubTab('my_bookings');
            setStatusFilter('Đã duyệt');
          }}
          className={`p-3 rounded-xl border transition-all cursor-pointer ${
            activeSubTab === 'my_bookings' && statusFilter === 'Đã duyệt'
              ? 'bg-emerald-50 border-emerald-300 ring-1 ring-emerald-300'
              : 'bg-white border-slate-200 hover:border-emerald-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-emerald-700">Đã đăng ký phòng</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-lg font-bold text-emerald-900 mt-0.5">{approvedCount}</div>
          <div className="text-[10px] text-emerald-600">Đã duyệt &amp; vào lịch phòng</div>
        </div>

        <div
          onClick={() => {
            setActiveSubTab('my_bookings');
            setStatusFilter('Từ chối');
          }}
          className={`p-3 rounded-xl border transition-all cursor-pointer ${
            activeSubTab === 'my_bookings' && statusFilter === 'Từ chối'
              ? 'bg-rose-50 border-rose-300 ring-1 ring-rose-300'
              : 'bg-white border-slate-200 hover:border-rose-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-rose-700">Bị từ chối</span>
            <XCircle className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-lg font-bold text-rose-900 mt-0.5">{rejectedCount}</div>
          <div className="text-[10px] text-rose-600">Xem lý do không duyệt</div>
        </div>
      </div>

      {cancelMsg && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
            cancelMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {cancelMsg.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{cancelMsg.text}</span>
        </div>
      )}

      {/* VIEW 1: Tạo Đơn Mới */}
      {activeSubTab === 'new_booking' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
          {/* Left Form (3 of 5) */}
          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
            <div className="pb-3 mb-3 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-xs text-slate-800">Thông tin phiếu đăng ký</h3>
              <span className="text-[10px] text-slate-500">
                Người đăng ký: <strong className="text-slate-700">{currentUser?.fullName}</strong>
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              {feedback?.type === 'error' && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{feedback.message}</span>
                </div>
              )}

              {feedback?.type === 'success' && feedback.reg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-xs">Đã gửi đơn đăng ký thành công!</p>
                      <p className="text-[11px] text-emerald-700 mt-0.5">
                        Mã đơn: <strong>{feedback.reg.registrationId}</strong> &bull; Ưu tiên:{' '}
                        <strong>{feedback.reg.priorityLevel}</strong> &bull; Trạng thái:{' '}
                        <span className="font-semibold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded text-[10px]">
                          Chờ duyệt
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('my_bookings')}
                    className="text-[11px] text-emerald-800 underline font-semibold hover:text-emerald-950 shrink-0 cursor-pointer"
                  >
                    Xem đơn của tôi &rarr;
                  </button>
                </div>
              )}

              {/* Role Priority Banner */}
              <div
                className={`p-3 rounded-lg border flex items-start gap-2 ${
                  isTeacherOrStaff
                    ? 'bg-blue-50/70 border-blue-200 text-blue-900'
                    : 'bg-amber-50/70 border-amber-200 text-amber-900'
                }`}
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  {isTeacherOrStaff ? (
                    <>
                      <strong>Quyền ưu tiên vai trò: Nhóm 1 (Giáo viên / Cán bộ).</strong> Đơn đăng ký của bạn luôn được xếp hiển thị <strong>lên trước</strong> nhóm Học sinh / Sinh viên trong hàng đợi duyệt.
                    </>
                  ) : (
                    <>
                      <strong>Quyền ưu tiên vai trò: Nhóm Học sinh / Sinh viên.</strong> Hệ thống hiển thị đơn của Giáo viên lên trước, sau đó đến đơn của Học sinh được sắp xếp theo <strong>thời gian gửi đơn</strong> (gửi sớm xếp trước).
                    </>
                  )}
                </div>
              </div>

              {/* Account & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50/80 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-slate-500 text-[11px] mb-0.5">
                    Mã tài khoản đăng ký
                  </label>
                  <div className="font-mono font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    <span className="bg-sky-100 text-sky-800 px-2 py-0.5 rounded text-[11px]">
                      {currentUser?.userId}
                    </span>
                    <span className="font-sans font-normal text-slate-500 text-[11px]">
                      ({currentUser?.fullName})
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 text-[11px] mb-0.5">
                    Ngày tạo đơn đăng ký
                  </label>
                  <div className="font-mono font-bold text-slate-800 text-xs">{todayStr}</div>
                </div>
              </div>

              {/* Chọn mã phòng */}
              <div>
                <label className="block text-slate-600 mb-1 font-medium">
                  Mã phòng đăng ký <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedRoomId}
                  onChange={e => setSelectedRoomId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white shadow-2xs font-medium text-slate-700"
                >
                  {rooms.map(r => (
                    <option key={r.roomId} value={r.roomId}>
                      {r.roomId} - {r.roomName} ({r.roomType}, {r.capacity} chỗ, {r.location}
                      {r.isFixed ? ` · Cố định: ${r.fixedClass}` : ''})
                    </option>
                  ))}
                </select>
              </div>

              {/* Ngày & Khung giờ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">
                    Ngày sử dụng phòng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={usageDate}
                    onChange={e => setUsageDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg shadow-2xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-medium">
                    Thời gian bắt đầu <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    min="07:00"
                    max="21:00"
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg shadow-2xs font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Từ 7h00 sáng (07:00)</p>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-medium">
                    Thời gian kết thúc <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    min="07:00"
                    max="21:00"
                    value={endTime}
                    onChange={e => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg shadow-2xs font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Đến 9h00 tối (21:00)</p>
                </div>
              </div>

              {/* Warning on conflict */}
              {conflictCheck.hasConflict && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    {conflictCheck.conflictSource === 'fixed' && conflictCheck.conflictFixed ? (
                      <span>
                        Khung giờ này trùng với <strong>lịch phòng học cố định</strong> của{' '}
                        <strong>{conflictCheck.conflictFixed.className}</strong> (
                        {conflictCheck.conflictFixed.startTime} -{' '}
                        {conflictCheck.conflictFixed.endTime}). Vui lòng chọn một{' '}
                        <strong>khung giờ trống khác</strong> ở cột bên phải!
                      </span>
                    ) : (
                      <span>
                        Khung giờ này đã trùng với lịch được duyệt (
                        {conflictCheck.conflictSchedule?.startTime} -{' '}
                        {conflictCheck.conflictSchedule?.endTime}). Vui lòng chọn khung giờ trống khác ở cột bên phải!
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Mục đích, Số người, Mức độ ưu tiên */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Mục đích sử dụng</label>
                  <select
                    value={purpose}
                    onChange={e => setPurpose(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white shadow-2xs text-slate-700"
                  >
                    <option value="Giảng dạy">Giảng dạy</option>
                    <option value="Thực hành">Thực hành</option>
                    <option value="Họp nhóm">Họp nhóm</option>
                    <option value="Học nhóm">Học nhóm</option>
                    <option value="Hội thảo">Hội thảo</option>
                    <option value="Tập huấn">Tập huấn</option>
                    <option value="Sinh hoạt CLB">Sinh hoạt CLB</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-medium">
                    Số lượng người tham gia <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={participantCount}
                    onChange={e => setParticipantCount(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg shadow-2xs font-mono"
                    placeholder="Không giới hạn"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-medium">
                    Mức độ ưu tiên
                  </label>
                  <select
                    value={priorityLevel}
                    onChange={e => setPriorityLevel(e.target.value as PriorityLevel)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white shadow-2xs text-slate-700"
                  >
                    <option value="Cao">Cao (Khẩn / Giảng dạy chính)</option>
                    <option value="Trung bình">Trung bình (Tiêu chuẩn)</option>
                    <option value="Thấp">Thấp (Hoạt động tự chọn)</option>
                  </select>
                </div>
              </div>

              {/* Ghi chú */}
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Ghi chú (nếu có)</label>
                <textarea
                  rows={2}
                  placeholder="Mô tả chi tiết nội dung buổi học/họp hoặc thiết bị cần hỗ trợ..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg shadow-2xs placeholder:text-slate-400"
                />
              </div>

              {/* Action buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg shadow-2xs transition-colors cursor-pointer"
                >
                  Đặt lại
                </button>
                <button
                  type="submit"
                  disabled={conflictCheck.hasConflict}
                  className={`px-8 py-2 rounded-lg font-bold text-white shadow-xs transition-colors cursor-pointer ${
                    conflictCheck.hasConflict
                      ? 'bg-slate-300 cursor-not-allowed text-slate-500'
                      : 'bg-[#E84A7F] hover:bg-[#D93D72]'
                  }`}
                >
                  Gửi đơn đăng ký
                </button>
              </div>
            </form>
          </div>

          {/* Right Column (2 of 5): Lịch phòng & Giờ trống khác + Thông tin phòng */}
          <div className="lg:col-span-2 space-y-4">
            {/* Khung giờ đang sử dụng & Giờ trống khác trong ngày */}
            <div className="bg-white border border-sky-200 rounded-xl p-4 shadow-2xs space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  Lịch phòng {selectedRoomId} ngày {usageDate}
                </h3>
                {currentRoom?.isFixed && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                    <Pin className="w-2.5 h-2.5" />
                    Cố định
                  </span>
                )}
              </div>

              <div>
                <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                  Đang sử dụng / Đã có lịch:
                </div>
                {roomBusySlots.length === 0 ? (
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-500">
                    Chưa có lịch bận nào trong ngày {usageDate}.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {roomBusySlots.map(slot => (
                      <div
                        key={slot.id}
                        className={`p-2 rounded-lg border flex items-center justify-between gap-2 text-[11px] ${
                          slot.source === 'fixed'
                            ? 'bg-indigo-50/70 border-indigo-200 text-indigo-900'
                            : slot.source === 'approved'
                            ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                            : 'bg-amber-50/70 border-amber-200 text-amber-900'
                        }`}
                      >
                        <span className="truncate font-medium">
                          {slot.source === 'fixed' ? 'Cố định' : slot.source === 'approved' ? 'Đã duyệt' : 'Chờ duyệt'}:{' '}
                          {slot.title}
                        </span>
                        <span className="font-mono font-bold shrink-0">
                          {slot.startTime}-{slot.endTime}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="text-[11px] font-semibold text-emerald-700 mb-1.5">
                  Khung giờ trống khác có thể đặt (nhấn để chọn nhanh):
                </div>
                {roomFreeSlots.length === 0 ? (
                  <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700">
                    Không còn khung giờ trống nào trong ngày này.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {roomFreeSlots.map(fs => (
                      <button
                        key={`${fs.startTime}-${fs.endTime}`}
                        type="button"
                        onClick={() => {
                          setStartTime(fs.startTime);
                          setEndTime(fs.endTime);
                        }}
                        className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-md font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <CalendarPlus className="w-3 h-3" />
                        {fs.startTime} - {fs.endTime}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Room Preview Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
              <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-xs text-slate-800">Thông tin phòng đã chọn</h3>
                <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                  {currentRoom?.roomId}
                </span>
              </div>

              <div className="relative rounded-lg overflow-hidden h-32 bg-slate-100 border border-slate-200">
                <img
                  src={
                    currentRoom?.image ||
                    '/src/assets/images/modern_classroom_interior_1793116480493.jpg'
                  }
                  alt={currentRoom?.roomName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="font-bold text-slate-900 text-sm">
                  {currentRoom?.roomName} &bull;{' '}
                  <span className="font-normal text-slate-500 text-xs">
                    {currentRoom?.roomType}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{currentRoom?.location}</span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                  <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    Sức chứa tham khảo:{' '}
                    <strong className="text-slate-800">{currentRoom?.capacity} người</strong>
                  </span>
                </div>

                {currentRoom?.isFixed && (
                  <div className="p-2 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-800">
                    <strong>Phòng học cố định:</strong> {currentRoom.fixedClass}
                    {currentRoom.fixedNote ? ` — ${currentRoom.fixedNote}` : ''}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: Danh sách đơn của tôi */}
      {activeSubTab === 'my_bookings' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden space-y-4 p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Danh sách &amp; tiến độ xét duyệt đơn của bạn
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Hiển thị trạng thái các đơn mượn phòng học do tài khoản{' '}
                <strong className="text-slate-800">{currentUser?.fullName}</strong> gửi
              </p>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-start sm:self-auto text-xs">
              {(['all', 'Chờ duyệt', 'Đã duyệt', 'Từ chối'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-blue-800 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {st === 'all' ? `Tất cả (${myRegistrations.length})` : st}
                </button>
              ))}
            </div>
          </div>

          {filteredMyRegistrations.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-700">
                {statusFilter === 'all'
                  ? 'Bạn chưa có đơn đăng ký phòng nào.'
                  : `Không có đơn nào ở trạng thái "${statusFilter}".`}
              </p>
              <button
                type="button"
                onClick={() => setActiveSubTab('new_booking')}
                className="mt-3 px-4 py-1.5 bg-[#E84A7F] hover:bg-[#D93D72] text-white rounded-lg text-xs font-semibold shadow-2xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Đăng ký mượn phòng ngay
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-sky-50/50 text-slate-700 border-b border-sky-100">
                    <th className="py-2.5 px-3 font-semibold">Mã đơn</th>
                    <th className="py-2.5 px-3 font-semibold">Phòng</th>
                    <th className="py-2.5 px-3 font-semibold">Ngày sử dụng</th>
                    <th className="py-2.5 px-3 font-semibold">Khung giờ</th>
                    <th className="py-2.5 px-3 font-semibold">Mục đích</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Số người</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Ưu tiên</th>
                    <th className="py-2.5 px-3 font-semibold">Trạng thái</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMyRegistrations.map(r => {
                    const roomObj = rooms.find(rm => rm.roomId === r.roomId);
                    const pLevel = r.priorityLevel || 'Trung bình';
                    return (
                      <tr key={r.registrationId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-blue-900">
                          {r.registrationId}
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-mono font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                            {r.roomId}
                          </span>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {roomObj?.roomName || ''}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-700 font-semibold">
                          {r.usageDate}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-700 whitespace-nowrap">
                          {r.startTime} - {r.endTime}
                        </td>
                        <td className="py-3 px-3 text-slate-800 font-medium">{r.purpose}</td>
                        <td className="py-3 px-3 text-center font-mono font-semibold text-slate-700">
                          {r.participantCount}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              pLevel === 'Cao'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : pLevel === 'Trung bình'
                                ? 'bg-sky-50 text-sky-700 border border-sky-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {pLevel}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {r.status === 'Chờ duyệt' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                              Chờ duyệt
                            </span>
                          )}
                          {r.status === 'Đã duyệt' && (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                                Đã duyệt
                              </span>
                              {r.reviewedBy && (
                                <div className="text-[10px] text-emerald-700 mt-0.5">
                                  Duyệt bởi: {r.reviewedBy}
                                </div>
                              )}
                            </div>
                          )}
                          {r.status === 'Từ chối' && (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                <XCircle className="w-3 h-3 text-rose-600 shrink-0" />
                                Từ chối
                              </span>
                              {r.rejectReason && (
                                <div
                                  className="text-[10px] text-rose-600 mt-0.5 max-w-[180px] truncate"
                                  title={r.rejectReason}
                                >
                                  Lý do: {r.rejectReason}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          {r.status === 'Chờ duyệt' ? (
                            <button
                              type="button"
                              onClick={() => handleCancelRegistration(r.registrationId)}
                              className="px-2.5 py-1 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 rounded-lg text-[11px] font-medium transition-colors cursor-pointer"
                            >
                              Hủy đơn
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400">&mdash;</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
