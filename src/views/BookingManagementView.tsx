import React, { useState, useMemo } from 'react';
import { Registration, User } from '../types';
import { StorageService } from '../services/storage';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Eye,
  ArrowUpDown,
  ShieldCheck,
  GraduationCap,
  Clock,
} from 'lucide-react';

interface BookingManagementViewProps {
  currentUser: User | null;
  onRefresh: () => void;
}

export const BookingManagementView: React.FC<BookingManagementViewProps> = ({
  currentUser,
  onRefresh,
}) => {
  const [registrations, setRegistrations] = useState<Registration[]>(
    StorageService.getRegistrations()
  );
  const users = StorageService.getUsers();
  const rooms = StorageService.getRooms();

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('Chờ duyệt');
  const [sortMode, setSortMode] = useState<'priority' | 'newest' | 'usage_date'>('priority');

  const [rejectingReg, setRejectingReg] = useState<Registration | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [viewingReg, setViewingReg] = useState<Registration | null>(null);
  const [actionMessage, setActionMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const refreshList = () => {
    setRegistrations(StorageService.getRegistrations());
    onRefresh();
  };

  const processedRegistrations = useMemo(() => {
    const filtered = registrations.filter(reg => {
      if (fromDate && reg.usageDate < fromDate) return false;
      if (toDate && reg.usageDate > toDate) return false;
      if (statusFilter !== 'all' && reg.status !== statusFilter) return false;
      return true;
    });

    if (sortMode === 'priority') {
      return StorageService.sortRegistrationsByPriority(filtered, users);
    }
    if (sortMode === 'newest') {
      return [...filtered].sort((a, b) =>
        StorageService.getRegistrationTimestamp(b).localeCompare(
          StorageService.getRegistrationTimestamp(a)
        )
      );
    }
    return [...filtered].sort((a, b) =>
      `${a.usageDate}T${a.startTime}`.localeCompare(`${b.usageDate}T${b.startTime}`)
    );
  }, [registrations, fromDate, toDate, statusFilter, sortMode, users]);

  // Identify pending requests that compete for the same room + date + overlapping time
  const competingPendingIds = useMemo(() => {
    const pending = registrations.filter(r => r.status === 'Chờ duyệt');
    const ids = new Set<string>();
    for (let i = 0; i < pending.length; i++) {
      for (let j = i + 1; j < pending.length; j++) {
        const a = pending[i];
        const b = pending[j];
        if (
          a.roomId === b.roomId &&
          a.usageDate === b.usageDate &&
          StorageService.isTimeOverlap(a.startTime, a.endTime, b.startTime, b.endTime)
        ) {
          ids.add(a.registrationId);
          ids.add(b.registrationId);
        }
      }
    }
    return ids;
  }, [registrations]);

  const handleApprove = (regId: string) => {
    setActionMessage(null);
    const reviewerId = currentUser?.userId || 'admin';
    const res = StorageService.approveRegistration(regId, reviewerId);
    if (!res.success) {
      setActionMessage({ type: 'error', text: res.message });
      return;
    }
    setActionMessage({ type: 'success', text: res.message });
    refreshList();
    setTimeout(() => setActionMessage(null), 3500);
  };

  const handleOpenReject = (reg: Registration) => {
    setRejectingReg(reg);
    setRejectReason('');
    setActionMessage(null);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingReg) return;
    const reviewerId = currentUser?.userId || 'admin';
    const res = StorageService.rejectRegistration(
      rejectingReg.registrationId,
      rejectReason.trim() || 'Không đáp ứng yêu cầu sử dụng phòng',
      reviewerId
    );
    if (!res.success) {
      setActionMessage({ type: 'error', text: res.message });
      return;
    }
    setActionMessage({ type: 'success', text: res.message });
    setRejectingReg(null);
    refreshList();
    setTimeout(() => setActionMessage(null), 3500);
  };

  const formatShortTimestamp = (iso: string) => {
    // '2026-11-13T09:10:00' -> '13/11 09:10'
    if (!iso || iso.length < 16) return iso;
    const datePart = iso.slice(0, 10).split('-');
    const timePart = iso.slice(11, 16);
    if (datePart.length === 3) {
      return `${datePart[2]}/${datePart[1]} ${timePart}`;
    }
    return iso;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-800">
            Quản lý đăng ký &amp; Hàng đợi ưu tiên
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Xét duyệt đơn đăng ký sử dụng phòng học theo mức độ ưu tiên vai trò và thời gian gửi đơn.
          </p>
        </div>

        {/* Quick Status Filter Chips */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs self-start sm:self-auto">
          {(['Chờ duyệt', 'all', 'Đã duyệt', 'Từ chối'] as const).map(st => {
            const count =
              st === 'all'
                ? registrations.length
                : registrations.filter(r => r.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-blue-800 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st === 'all' ? 'Tất cả' : st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Priority Rule Info Banner */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-blue-950">
        <div className="flex items-start gap-2">
          <ArrowUpDown className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <strong>Quy tắc sắp xếp độ ưu tiên:</strong>{' '}
            <span className="font-semibold text-blue-800">
              1. Giáo viên &amp; Cán bộ
            </span>{' '}
            luôn được xếp hiển thị lên trước (theo mức Cao &rarr; Trung bình &rarr; Thấp) &rarr;{' '}
            <span className="font-semibold text-amber-800">
              2. Học sinh / Sinh viên
            </span>{' '}
            hiển thị sau và sắp xếp chặt chẽ theo <strong>thời gian tạo đơn</strong> (gửi sớm hơn xếp trước).
          </div>
        </div>
        <span className="font-mono text-[11px] font-bold text-blue-700 bg-white px-2.5 py-1 rounded border border-blue-200 shrink-0">
          {sortMode === 'priority' ? 'Đang xếp theo Ưu tiên' : sortMode === 'newest' ? 'Mới nhất trước' : 'Theo ngày SD'}
        </span>
      </div>

      {actionMessage && (
        <div
          className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
            actionMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {actionMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Filter & Sort Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end text-xs">
          <div>
            <label className="block text-slate-600 mb-1">Từ ngày sử dụng</label>
            <input
              type="date"
              value={fromDate}
              onChange={e => setFromDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg shadow-2xs font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-slate-600 mb-1">Đến ngày sử dụng</label>
            <input
              type="date"
              value={toDate}
              onChange={e => setToDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg shadow-2xs font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-slate-600 mb-1">Trạng thái</label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white shadow-2xs text-xs text-slate-700"
            >
              <option value="all">Tất cả</option>
              <option value="Chờ duyệt">Chờ duyệt</option>
              <option value="Đã duyệt">Đã duyệt</option>
              <option value="Từ chối">Từ chối</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 mb-1 font-semibold text-blue-800">
              Chế độ sắp xếp
            </label>
            <select
              value={sortMode}
              onChange={e =>
                setSortMode(e.target.value as 'priority' | 'newest' | 'usage_date')
              }
              className="w-full px-3 py-2 border border-blue-200 rounded-lg bg-blue-50/40 shadow-2xs text-xs font-medium text-blue-900"
            >
              <option value="priority">Ưu tiên: Giáo viên &rarr; Học sinh theo thời gian</option>
              <option value="newest">Thời gian gửi đơn mới nhất</option>
              <option value="usage_date">Theo ngày sử dụng phòng</option>
            </select>
          </div>

          <div>
            <button
              type="button"
              onClick={() => {
                setFromDate('');
                setToDate('');
                setStatusFilter('all');
                setSortMode('priority');
              }}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
            >
              Hiển thị tất cả
            </button>
          </div>
        </div>
      </div>

      {/* Registrations Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F1F6FD] text-slate-700 font-bold border-b border-sky-100">
                <th className="py-2.5 px-3 text-center w-14">Thứ tự</th>
                <th className="py-2.5 px-3">Mã đơn</th>
                <th className="py-2.5 px-3">Người đăng ký &amp; Vai trò</th>
                <th className="py-2.5 px-3">Độ ưu tiên &amp; Thời điểm gửi</th>
                <th className="py-2.5 px-3">Phòng &amp; Lịch sử dụng</th>
                <th className="py-2.5 px-3">Mục đích &amp; Số người</th>
                <th className="py-2.5 px-3 text-center">Trạng thái</th>
                <th className="py-2.5 px-3 text-center w-40">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedRegistrations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Không có đơn đăng ký nào phù hợp.
                  </td>
                </tr>
              ) : (
                processedRegistrations.map((reg, idx) => {
                  const applicant = users.find(
                    u => u.userId.toLowerCase() === reg.userId.toLowerCase()
                  );
                  const room = rooms.find(r => r.roomId === reg.roomId);
                  const priorityInfo = StorageService.getPriorityInfo(reg, users);
                  const isPending = reg.status === 'Chờ duyệt';
                  const isCompeting = isPending && competingPendingIds.has(reg.registrationId);

                  return (
                    <tr
                      key={reg.registrationId}
                      className={`transition-colors ${
                        isCompeting ? 'bg-amber-50/30 hover:bg-amber-50/60' : 'hover:bg-sky-50/30'
                      }`}
                    >
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-mono text-[11px] font-bold ${
                            priorityInfo.roleTier === 1
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-blue-700">
                          {reg.registrationId}
                        </div>
                        {isCompeting && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 text-[9px] font-bold">
                            Cạnh tranh khung giờ
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">
                          {applicant?.fullName || reg.userId}{' '}
                          <span className="font-mono text-[11px] text-slate-500">
                            ({reg.userId})
                          </span>
                        </div>
                        <div className="mt-1">
                          {priorityInfo.roleTier === 1 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold">
                              <ShieldCheck className="w-3 h-3" />
                              {priorityInfo.roleTierLabel}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                              <GraduationCap className="w-3 h-3" />
                              {priorityInfo.roleTierLabel}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              priorityInfo.priorityLevel === 'Cao'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : priorityInfo.priorityLevel === 'Trung bình'
                                ? 'bg-sky-50 text-sky-700 border border-sky-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            Mức: {priorityInfo.priorityLevel}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Gửi: {formatShortTimestamp(priorityInfo.timestamp)}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-slate-800">
                          {reg.roomId}{' '}
                          <span className="font-sans font-normal text-slate-500 text-[11px]">
                            ({room?.roomName || ''})
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-700 mt-0.5">
                          {reg.usageDate} &bull;{' '}
                          <strong className="text-blue-700">
                            {reg.startTime} - {reg.endTime}
                          </strong>
                        </div>
                      </td>

                      <td className="py-3 px-3 max-w-[200px]">
                        <div className="font-medium text-slate-800 truncate" title={reg.purpose}>
                          {reg.purpose} ({reg.participantCount ?? reg.participants ?? '—'} người)
                        </div>
                        {reg.notes && (
                          <div className="text-[11px] text-slate-500 truncate" title={reg.notes}>
                            {reg.notes}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {reg.status === 'Chờ duyệt' ? (
                          <span className="inline-block bg-[#FFF4E8] text-[#D97706] font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                            Chờ duyệt
                          </span>
                        ) : reg.status === 'Đã duyệt' ? (
                          <span className="inline-block bg-[#D1F7DE] text-[#059669] font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                            Đã duyệt
                          </span>
                        ) : (
                          <span className="inline-block bg-[#FFEAEA] text-[#EF4444] font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                            Từ chối
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setViewingReg(reg)}
                            title="Xem chi tiết đơn đăng ký"
                            className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {isPending && (
                            <>
                              <button
                                onClick={() => handleApprove(reg.registrationId)}
                                className="px-2 py-0.5 bg-[#10B981] hover:bg-[#059669] text-white rounded font-bold text-xs shadow-2xs transition-colors cursor-pointer"
                                title="Phê duyệt đơn"
                              >
                                Duyệt
                              </button>
                              <button
                                onClick={() => handleOpenReject(reg)}
                                className="px-2 py-0.5 border border-[#E84A7F] text-[#E84A7F] hover:bg-rose-50 rounded font-bold text-xs transition-colors cursor-pointer"
                                title="Từ chối đơn"
                              >
                                Từ chối
                              </button>
                            </>
                          )}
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
          <span>Hiển thị {processedRegistrations.length} đơn đăng ký</span>
          <span className="text-[11px]">
            Thứ tự mặc định: Giáo viên lên trước &rarr; Học sinh sắp xếp theo thời gian gửi đơn
          </span>
        </div>
      </div>

      {/* MODAL: View Registration Details */}
      {viewingReg &&
        (() => {
          const applicant = users.find(
            u => u.userId.toLowerCase() === viewingReg.userId.toLowerCase()
          );
          const room = rooms.find(r => r.roomId === viewingReg.roomId);
          const pInfo = StorageService.getPriorityInfo(viewingReg, users);
          return (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-5 text-xs border border-sky-200 animate-in fade-in duration-150">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-mono font-bold text-xs">
                      {viewingReg.registrationId}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900">
                      Chi tiết đơn đăng ký sử dụng phòng
                    </h3>
                  </div>
                  <button
                    onClick={() => setViewingReg(null)}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Người đăng ký:</span>
                      <strong className="text-slate-800 text-xs">
                        {applicant?.fullName} ({viewingReg.userId})
                      </strong>
                      <span className="block text-[11px] text-blue-700 font-semibold mt-0.5">
                        {pInfo.roleTierLabel}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">
                        Mức độ ưu tiên &amp; Thời điểm gửi:
                      </span>
                      <strong className="text-slate-800 text-xs">{pInfo.priorityLevel}</strong>
                      <span className="block font-mono text-[11px] text-slate-500 mt-0.5">
                        {pInfo.timestamp}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">Phòng đăng ký:</span>
                      <strong className="font-mono text-slate-800 text-xs">{viewingReg.roomId}</strong>
                      <span className="block text-[11px] text-slate-500">
                        {room?.roomName} · {room?.location}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">
                        Ngày &amp; Giờ sử dụng:
                      </span>
                      <strong className="font-mono text-blue-700 text-xs">
                        {viewingReg.usageDate} ({viewingReg.startTime} - {viewingReg.endTime})
                      </strong>
                      <span className="block text-[11px] text-slate-500">
                        Số người: {viewingReg.participantCount ?? '—'}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[11px] text-slate-500 block mb-1">Mục đích &amp; Ghi chú:</span>
                    <p className="text-xs text-slate-800 bg-white p-2.5 rounded-lg border border-slate-200">
                      <strong>{viewingReg.purpose}</strong>
                      {viewingReg.notes ? ` — ${viewingReg.notes}` : ''}
                    </p>
                  </div>

                  {viewingReg.rejectReason && (
                    <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-rose-800">
                      <span className="text-[11px] font-bold block mb-1">Lý do từ chối:</span>
                      <p className="text-xs">{viewingReg.rejectReason}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    {viewingReg.status === 'Chờ duyệt' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            handleApprove(viewingReg.registrationId);
                            setViewingReg(null);
                          }}
                          className="px-3 py-1.5 bg-[#10B981] hover:bg-[#059669] text-white font-bold rounded-lg shadow-2xs cursor-pointer"
                        >
                          Duyệt đơn
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const r = viewingReg;
                            setViewingReg(null);
                            handleOpenReject(r);
                          }}
                          className="px-3 py-1.5 border border-[#E84A7F] text-[#E84A7F] hover:bg-rose-50 font-bold rounded-lg cursor-pointer"
                        >
                          Từ chối
                        </button>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewingReg(null)}
                    className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* MODAL: Reject Reason */}
      {rejectingReg && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 text-xs animate-in fade-in duration-150 border border-sky-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">
                Từ chối đơn đăng ký {rejectingReg.registrationId}
              </h3>
              <button
                onClick={() => setRejectingReg(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="mt-4 space-y-3">
              <p className="text-slate-600">Nhập lý do từ chối:</p>

              <textarea
                required
                rows={3}
                placeholder="Nhập lý do từ chối..."
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg shadow-2xs text-xs"
              />

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectingReg(null)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#E84A7F] hover:bg-[#D93D72] text-white font-bold rounded-lg shadow-xs cursor-pointer"
                >
                  Xác nhận từ chối
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
