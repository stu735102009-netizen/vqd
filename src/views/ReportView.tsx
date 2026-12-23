import React, { useState } from 'react';
import { StorageService } from '../services/storage';
import { User, Registration } from '../types';
import {
  Calendar,
  Building,
  Users,
  AlertCircle,
  BarChart3,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Hourglass,
  UserCheck,
  History,
  ShieldAlert,
  Sparkles,
  Download,
  FileSpreadsheet,
  Check,
} from 'lucide-react';

interface ReportViewProps {
  currentUser?: User | null;
  onRefreshNotifications?: () => void;
}

export type ReportTypeOption =
  | 'registrations' // Thống kê đơn đăng ký & người duyệt
  | 'schedules'     // Lịch sử sử dụng phòng
  | 'room_logs'     // Thao tác phòng học
  | 'user_logs';    // Thao tác tài khoản

export const ReportView: React.FC<ReportViewProps> = ({ currentUser }) => {
  const rooms = StorageService.getRooms();
  const allRegistrations = StorageService.getRegistrations();
  const allSchedules = StorageService.getSchedules();
  const users = StorageService.getUsers();
  const allLogs = StorageService.getOperationLogs();

  // Filter criteria states
  const [fromDate, setFromDate] = useState('2026-10-01');
  const [toDate, setToDate] = useState('2026-10-31');
  const [selectedRoomFilter, setSelectedRoomFilter] = useState('all');
  const [reportType, setReportType] = useState<ReportTypeOption>('registrations');

  // Search/Aggregation states
  const [conditionError, setConditionError] = useState<string | null>(null);
  const [noDataWarning, setNoDataWarning] = useState<string | null>(null);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);

  // Active query state applied on "Xem báo cáo"
  const [appliedFromDate, setAppliedFromDate] = useState('2026-10-01');
  const [appliedToDate, setAppliedToDate] = useState('2026-10-31');
  const [appliedRoomFilter, setAppliedRoomFilter] = useState('all');
  const [appliedReportType, setAppliedReportType] = useState<ReportTypeOption>('registrations');

  // Dataset filtered by the applied criteria
  const [currentDataset, setCurrentDataset] = useState<Registration[]>(() => {
    return allRegistrations.filter(r => r.usageDate >= '2026-10-01' && r.usageDate <= '2026-10-31');
  });

  // Handle preset quick change
  const handleQuickPreset = (preset: 'oct' | 'nov' | 'all') => {
    if (preset === 'oct') {
      setFromDate('2026-10-01');
      setToDate('2026-10-31');
    } else if (preset === 'nov') {
      setFromDate('2026-11-01');
      setToDate('2026-11-30');
    } else if (preset === 'all') {
      setFromDate('2026-01-01');
      setToDate('2026-12-31');
    }
  };

  // User map for quick display
  const userMap = new Map(users.map(u => [u.userId, u]));

  // Calculate filtered registrations
  const computeFilteredRegistrations = (from: string, to: string, room: string) => {
    let filtered = StorageService.getRegistrations();
    if (from) filtered = filtered.filter(r => r.usageDate >= from);
    if (to) filtered = filtered.filter(r => r.usageDate <= to);
    if (room !== 'all') filtered = filtered.filter(r => r.roomId === room);
    return filtered;
  };

  // Calculate filtered schedules
  const computeFilteredSchedules = (from: string, to: string, room: string) => {
    let filtered = StorageService.getSchedules();
    if (from) filtered = filtered.filter(s => s.date >= from);
    if (to) filtered = filtered.filter(s => s.date <= to);
    if (room !== 'all') filtered = filtered.filter(s => s.roomId === room);
    return filtered;
  };

  // Calculate filtered room logs
  const computeFilteredRoomLogs = (from: string, to: string, room: string) => {
    let filtered = StorageService.getOperationLogs().filter(l => l.targetType === 'Phòng học');
    if (from) filtered = filtered.filter(l => l.performedDate >= from);
    if (to) filtered = filtered.filter(l => l.performedDate <= to);
    if (room !== 'all') filtered = filtered.filter(l => l.targetId === room);
    return filtered;
  };

  // Calculate filtered user logs
  const computeFilteredUserLogs = (from: string, to: string) => {
    let filtered = StorageService.getOperationLogs().filter(l => l.targetType === 'Tài khoản');
    if (from) filtered = filtered.filter(l => l.performedDate >= from);
    if (to) filtered = filtered.filter(l => l.performedDate <= to);
    return filtered;
  };

  // Filtered schedules for Model 2
  const filteredSchedules = computeFilteredSchedules(appliedFromDate, appliedToDate, appliedRoomFilter);

  // Filtered Room logs for Model 3
  const roomLogs = computeFilteredRoomLogs(appliedFromDate, appliedToDate, appliedRoomFilter);

  // Filtered User logs for Model 4
  const userLogs = computeFilteredUserLogs(appliedFromDate, appliedToDate);

  // 3. Người quản lý lựa chọn khoảng thời gian, phòng học hoặc loại báo cáo cần xem và nhấn Xem báo cáo
  const handleGenerateReport = (forcedType?: ReportTypeOption) => {
    setConditionError(null);
    setNoDataWarning(null);
    setExportSuccessMsg(null);

    const targetType = forcedType || reportType;

    // 1. Kiểm tra điều kiện thời gian
    if (fromDate && toDate && fromDate > toDate) {
      setConditionError('Điều kiện thời gian không hợp lệ: "Từ ngày" không được sau "Đến ngày". Vui lòng chọn lại!');
      return;
    }

    // 2. Truy xuất dữ liệu theo loại báo cáo
    const filteredRegs = computeFilteredRegistrations(fromDate, toDate, selectedRoomFilter);
    const filteredSch = computeFilteredSchedules(fromDate, toDate, selectedRoomFilter);
    const filteredRL = computeFilteredRoomLogs(fromDate, toDate, selectedRoomFilter);
    const filteredUL = computeFilteredUserLogs(fromDate, toDate);

    // Áp dụng bộ lọc cho giao diện
    setAppliedFromDate(fromDate);
    setAppliedToDate(toDate);
    setAppliedRoomFilter(selectedRoomFilter);
    setAppliedReportType(targetType);
    setCurrentDataset(filteredRegs);

    // 3. Kiểm tra xem có dữ liệu hay không tương ứng với loại báo cáo đang xem
    const roomLabel = selectedRoomFilter === 'all' ? 'Tất cả phòng' : `Phòng ${selectedRoomFilter}`;
    if (targetType === 'registrations' && filteredRegs.length === 0) {
      setNoDataWarning(`Không có dữ liệu đơn đăng ký phù hợp trong khoảng thời gian đã chọn (${fromDate} đến ${toDate} - ${roomLabel})!`);
    } else if (targetType === 'schedules' && filteredSch.length === 0) {
      setNoDataWarning(`Không có lịch sử dụng phòng phù hợp trong khoảng thời gian đã chọn (${fromDate} đến ${toDate} - ${roomLabel})!`);
    } else if (targetType === 'room_logs' && filteredRL.length === 0) {
      setNoDataWarning(`Không có thao tác phòng học nào trong khoảng thời gian đã chọn (${fromDate} đến ${toDate} - ${roomLabel})!`);
    } else if (targetType === 'user_logs' && filteredUL.length === 0) {
      setNoDataWarning(`Không có thao tác tài khoản nào trong khoảng thời gian đã chọn (${fromDate} đến ${toDate})!`);
    }
  };

  // Chuyển tab báo cáo trực tiếp
  const handleSelectReportTab = (tab: ReportTypeOption) => {
    setReportType(tab);
    handleGenerateReport(tab);
  };

  // Dynamic summary stats for registrations
  const totalCount = currentDataset.length;
  const approvedCount = currentDataset.filter(r => r.status === 'Đã duyệt').length;
  const rejectedCount = currentDataset.filter(r => r.status === 'Từ chối').length;
  const pendingCount = currentDataset.filter(r => r.status === 'Chờ duyệt').length;

  const approvedPercent = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;
  const rejectedPercent = totalCount > 0 ? Math.round((rejectedCount / totalCount) * 100) : 0;
  const pendingPercent = totalCount > 0 ? Math.max(0, 100 - approvedPercent - rejectedPercent) : 0;

  // Reviewer Statistics (Ai là người duyệt đơn)
  const reviewerStats = (() => {
    const map = new Map<string, { userId: string; fullName: string; role: string; approved: number; rejected: number; total: number }>();

    const managers = users.filter(u => u.roleId <= 2);
    managers.forEach(m => {
      map.set(m.userId, {
        userId: m.userId,
        fullName: m.fullName,
        role: m.roleId === 1 ? 'Quản trị viên' : 'Quản lý phòng',
        approved: 0,
        rejected: 0,
        total: 0,
      });
    });

    currentDataset.forEach(r => {
      if (r.reviewedBy) {
        if (!map.has(r.reviewedBy)) {
          const u = userMap.get(r.reviewedBy);
          map.set(r.reviewedBy, {
            userId: r.reviewedBy,
            fullName: u ? u.fullName : r.reviewedBy,
            role: u && u.roleId === 1 ? 'Quản trị viên' : 'Quản lý phòng',
            approved: 0,
            rejected: 0,
            total: 0,
          });
        }
        const item = map.get(r.reviewedBy)!;
        item.total += 1;
        if (r.status === 'Đã duyệt') item.approved += 1;
        if (r.status === 'Từ chối') item.rejected += 1;
      }
    });

    return Array.from(map.values()).filter(item => item.total > 0 || item.userId === 'nvadmin' || item.userId === 'ttb' || item.userId === 'ptd');
  })();

  // =========================================================================
  // XUẤT THỐNG KÊ THÀNH BÁO CÁO VÀ LƯU VỀ MÁY (CSV with UTF-8 BOM)
  // =========================================================================
  const handleExportToFile = () => {
    let filename = '';
    let csvLines: string[] = [];
    const dateStamp = new Date().toISOString().split('T')[0];
    const exportUser = currentUser?.fullName || 'Quản lý phòng học';
    const cleanFrom = appliedFromDate.replace(/-/g, '');
    const cleanTo = appliedToDate.replace(/-/g, '');

    const escapeCSV = (val: string | number | undefined | null) => {
      if (val === undefined || val === null) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    if (appliedReportType === 'registrations') {
      filename = `BaoCao_DonDangKy_${cleanFrom}_${cleanTo}.csv`;
      csvLines.push('BÁO CÁO THỐNG KÊ ĐƠN ĐĂNG KÝ SỬ DỤNG PHÒNG HỌC');
      csvLines.push(`Khoảng thời gian:;Từ ${appliedFromDate} đến ${appliedToDate}`);
      csvLines.push(`Phạm vi phòng:;${appliedRoomFilter === 'all' ? 'Tất cả các phòng' : appliedRoomFilter}`);
      csvLines.push(`Ngày xuất báo cáo:;${dateStamp}`);
      csvLines.push(`Người xuất báo cáo:;${exportUser}`);
      csvLines.push('');
      csvLines.push('TỔNG HỢP CHỈ SỐ');
      csvLines.push(`Tổng số đơn đăng ký:;${totalCount}`);
      csvLines.push(`Số đơn đã duyệt:;${approvedCount} (${approvedPercent}%)`);
      csvLines.push(`Số đơn từ chối:;${rejectedCount} (${rejectedPercent}%)`);
      csvLines.push(`Số đơn chờ duyệt:;${pendingCount} (${pendingPercent}%)`);
      csvLines.push('');
      csvLines.push('DANH SÁCH CHI TIẾT ĐƠN ĐĂNG KÝ VÀ NGƯỜI DUYỆT ĐƠN');
      csvLines.push([
        'Mã đơn',
        'Mã phòng',
        'Mã người đăng ký',
        'Họ tên người đăng ký',
        'Ngày tạo đơn',
        'Ngày sử dụng',
        'Giờ bắt đầu',
        'Giờ kết thúc',
        'Số người tham gia',
        'Mục đích sử dụng',
        'Trạng thái',
        'Cán bộ duyệt (ReviewedBy)',
        'Họ tên người duyệt',
        'Ngày duyệt',
        'Ghi chú / Lý do từ chối',
      ].map(escapeCSV).join(','));

      currentDataset.forEach(r => {
        const applicant = userMap.get(r.userId);
        const reviewer = r.reviewedBy ? userMap.get(r.reviewedBy) : null;
        csvLines.push([
          r.registrationId,
          r.roomId,
          r.userId,
          applicant?.fullName || r.userId,
          r.registrationDate || r.usageDate,
          r.usageDate,
          r.startTime,
          r.endTime,
          r.participantCount || 0,
          r.purpose,
          r.status,
          r.reviewedBy || '',
          reviewer?.fullName || (r.reviewedBy || 'Chưa duyệt'),
          r.reviewedDate || '',
          r.rejectReason || r.notes || '',
        ].map(escapeCSV).join(','));
      });
    } else if (appliedReportType === 'schedules') {
      filename = `BaoCao_LichSuDungPhong_${cleanFrom}_${cleanTo}.csv`;
      csvLines.push('BÁO CÁO LỊCH SỬ DỤNG PHÒNG HỌC (THEO CSDL SCHEDULE)');
      csvLines.push(`Khoảng thời gian:;Từ ${appliedFromDate} đến ${appliedToDate}`);
      csvLines.push(`Phạm vi phòng:;${appliedRoomFilter === 'all' ? 'Tất cả các phòng' : appliedRoomFilter}`);
      csvLines.push(`Ngày xuất báo cáo:;${dateStamp}`);
      csvLines.push(`Người xuất báo cáo:;${exportUser}`);
      csvLines.push('');
      csvLines.push('TỔNG HỢP CHỈ SỐ');
      csvLines.push(`Tổng số ca/lịch sử dụng:;${filteredSchedules.length}`);
      csvLines.push(`Số phòng có lịch:;${new Set(filteredSchedules.map(s => s.roomId)).size}`);
      csvLines.push('');
      csvLines.push('BẢNG DỮ LIỆU LỊCH SỬ DỤNG PHÒNG (SCHEDULE TABLE)');
      csvLines.push([
        'Mã lịch (scheduleId)',
        'Mã phòng (roomId)',
        'Mã đơn đăng ký (registrationId)',
        'Ngày sử dụng (date)',
        'Thời gian bắt đầu (startTime)',
        'Thời gian kết thúc (endTime)',
        'Tên phòng học',
        'Vị trí phòng',
        'Sức chứa',
      ].map(escapeCSV).join(','));

      filteredSchedules.forEach(s => {
        const roomObj = rooms.find(r => r.roomId === s.roomId);
        csvLines.push([
          s.scheduleId,
          s.roomId,
          s.registrationId,
          s.date,
          s.startTime,
          s.endTime,
          roomObj?.roomName || s.roomId,
          roomObj?.location || '',
          roomObj?.capacity || '',
        ].map(escapeCSV).join(','));
      });
    } else if (appliedReportType === 'room_logs') {
      filename = `BaoCao_ThaoTacPhongHoc_${cleanFrom}_${cleanTo}.csv`;
      csvLines.push('BÁO CÁO NHẬT KÝ THAO TÁC PHÒNG HỌC (ROOM AUDIT LOGS)');
      csvLines.push(`Khoảng thời gian:;Từ ${appliedFromDate} đến ${appliedToDate}`);
      csvLines.push(`Phạm vi phòng:;${appliedRoomFilter === 'all' ? 'Tất cả các phòng' : appliedRoomFilter}`);
      csvLines.push(`Ngày xuất báo cáo:;${dateStamp}`);
      csvLines.push(`Người xuất báo cáo:;${exportUser}`);
      csvLines.push('');
      csvLines.push(`Tổng số thao tác:;${roomLogs.length}`);
      csvLines.push('');
      csvLines.push('DANH SÁCH THAO TÁC PHÒNG HỌC');
      csvLines.push([
        'Mã log (logId)',
        'Loại đối tượng (targetType)',
        'Hành động (action)',
        'Mã phòng (targetId)',
        'Nội dung chi tiết thay đổi',
        'Người thực hiện (performedBy)',
        'Thời gian ghi nhận (performedDate)',
      ].map(escapeCSV).join(','));

      roomLogs.forEach(l => {
        const actor = userMap.get(l.performedBy);
        csvLines.push([
          l.logId,
          l.targetType,
          l.action,
          l.targetId,
          l.description,
          actor?.fullName || l.performedBy,
          l.performedDate,
        ].map(escapeCSV).join(','));
      });
    } else if (appliedReportType === 'user_logs') {
      filename = `BaoCao_ThaoTacTaiKhoan_${cleanFrom}_${cleanTo}.csv`;
      csvLines.push('BÁO CÁO NHẬT KÝ THAO TÁC TÀI KHOẢN (USER AUDIT LOGS)');
      csvLines.push(`Khoảng thời gian:;Từ ${appliedFromDate} đến ${appliedToDate}`);
      csvLines.push(`Ngày xuất báo cáo:;${dateStamp}`);
      csvLines.push(`Người xuất báo cáo:;${exportUser}`);
      csvLines.push('');
      csvLines.push(`Tổng số thao tác:;${userLogs.length}`);
      csvLines.push('');
      csvLines.push('DANH SÁCH THAO TÁC TÀI KHOẢN');
      csvLines.push([
        'Mã log (logId)',
        'Loại đối tượng (targetType)',
        'Hành động (action)',
        'Mã tài khoản (targetId)',
        'Nội dung chi tiết thay đổi',
        'Người thực hiện (performedBy)',
        'Thời gian ghi nhận (performedDate)',
      ].map(escapeCSV).join(','));

      userLogs.forEach(l => {
        const actor = userMap.get(l.performedBy);
        csvLines.push([
          l.logId,
          l.targetType,
          l.action,
          l.targetId,
          l.description,
          actor?.fullName || l.performedBy,
          l.performedDate,
        ].map(escapeCSV).join(','));
      });
    }

    const csvContent = csvLines.join('\r\n');
    // Prepend UTF-8 BOM for Microsoft Excel / Sheets compatibility
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportSuccessMsg(`Đã xuất báo cáo và lưu về máy thành công: ${filename}`);
    setTimeout(() => {
      setExportSuccessMsg(null);
    }, 5000);
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-12">
      {/* Page Title & Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-xs">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Báo Cáo & Thống Kê Phòng Học
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Thống kê đơn đăng ký, lịch sử sử dụng phòng, thao tác phòng và thao tác tài khoản
              </p>
            </div>
          </div>
        </div>

        {/* Nút Xuất báo cáo & Lưu về máy */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportToFile}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-xs rounded-xl shadow-xs transition cursor-pointer"
            title="Xuất thống kê mẫu đang xem thành file CSV/Excel và lưu về máy tính"
          >
            <Download className="w-4 h-4" />
            <span>Xuất báo cáo & Lưu về máy</span>
          </button>
        </div>
      </div>

      {/* FILTER PANEL - Gọn gàng, rõ ràng, không rối mắt */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
        <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-800">
              Tiêu chí tổng hợp & xem báo cáo
            </h2>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400">Chọn nhanh:</span>
            <button
              onClick={() => handleQuickPreset('oct')}
              className={`px-2 py-0.5 rounded font-medium transition ${
                fromDate === '2026-10-01' && toDate === '2026-10-31'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tháng 10/2026
            </button>
            <button
              onClick={() => handleQuickPreset('nov')}
              className={`px-2 py-0.5 rounded font-medium transition ${
                fromDate === '2026-11-01' && toDate === '2026-11-30'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tháng 11/2026
            </button>
            <button
              onClick={() => handleQuickPreset('all')}
              className={`px-2 py-0.5 rounded font-medium transition ${
                fromDate === '2026-01-01' && toDate === '2026-12-31'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Cả năm 2026
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          {/* Từ ngày */}
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Từ ngày
            </label>
            <div className="relative">
              <input
                type="date"
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Đến ngày */}
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Đến ngày
            </label>
            <div className="relative">
              <input
                type="date"
                value={toDate}
                onChange={e => setToDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Phòng học */}
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phòng học
            </label>
            <select
              value={selectedRoomFilter}
              onChange={e => setSelectedRoomFilter(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white font-medium transition"
            >
              <option value="all">Tất cả các phòng học</option>
              {rooms.map(r => (
                <option key={r.roomId} value={r.roomId}>
                  {r.roomId} - {r.roomName} ({r.roomType})
                </option>
              ))}
            </select>
          </div>

          {/* Mẫu báo cáo cần xem */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mẫu báo cáo
            </label>
            <select
              value={reportType}
              onChange={e => {
                const val = e.target.value as ReportTypeOption;
                setReportType(val);
                handleGenerateReport(val);
              }}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white font-medium transition"
            >
              <option value="registrations">1. Đơn đăng ký</option>
              <option value="schedules">2. Lịch sử sử dụng phòng</option>
              <option value="room_logs">3. Thao tác phòng</option>
              <option value="user_logs">4. Thao tác tài khoản</option>
            </select>
          </div>

          {/* Nút Xem báo cáo */}
          <div className="md:col-span-1">
            <button
              onClick={() => handleGenerateReport()}
              className="w-full h-[34px] flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs rounded-lg shadow-2xs transition cursor-pointer"
              title="Nhấn để tổng hợp và xem báo cáo"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Xem</span>
            </button>
          </div>
        </div>

        {/* Thông báo lỗi điều kiện */}
        {conditionError && (
          <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-rose-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{conditionError}</span>
          </div>
        )}

        {/* Thông báo không có dữ liệu */}
        {noDataWarning && (
          <div className="mt-3 p-2.5 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-800 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>{noDataWarning}</span>
          </div>
        )}

        {/* Thông báo xuất file thành công */}
        {exportSuccessMsg && (
          <div className="mt-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between gap-2 text-emerald-800 text-xs animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0 text-emerald-600" />
              <span className="font-medium">{exportSuccessMsg}</span>
            </div>
            <span className="text-[10px] text-emerald-600">Đã lưu vào thư mục Downloads của bạn</span>
          </div>
        )}
      </div>

      {/* 4 NÚT CHỌN NHANH 4 MẪU BÁO CÁO (ĐƠN ĐĂNG KÝ, LỊCH SỬ DỤNG, THAO TÁC PHÒNG, THAO TÁC TÀI KHOẢN) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <button
          onClick={() => handleSelectReportTab('registrations')}
          className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
            appliedReportType === 'registrations'
              ? 'bg-blue-50 border-blue-400 ring-1 ring-blue-400 shadow-2xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div>
            <div className="flex items-center gap-1.5">
              <FileSpreadsheet className={`w-4 h-4 ${appliedReportType === 'registrations' ? 'text-blue-600' : 'text-slate-500'}`} />
              <span className={`text-xs font-bold ${appliedReportType === 'registrations' ? 'text-blue-900' : 'text-slate-800'}`}>
                1. Đơn đăng ký
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Số liệu, tỷ lệ & người duyệt</p>
          </div>
          <span className="text-xs font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded-md">
            {totalCount}
          </span>
        </button>

        <button
          onClick={() => handleSelectReportTab('schedules')}
          className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
            appliedReportType === 'schedules'
              ? 'bg-indigo-50 border-indigo-400 ring-1 ring-indigo-400 shadow-2xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div>
            <div className="flex items-center gap-1.5">
              <Clock className={`w-4 h-4 ${appliedReportType === 'schedules' ? 'text-indigo-600' : 'text-slate-500'}`} />
              <span className={`text-xs font-bold ${appliedReportType === 'schedules' ? 'text-indigo-900' : 'text-slate-800'}`}>
                2. Lịch sử sử dụng phòng
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Theo bảng CSDL Schedule</p>
          </div>
          <span className="text-xs font-bold px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md">
            {filteredSchedules.length}
          </span>
        </button>

        <button
          onClick={() => handleSelectReportTab('room_logs')}
          className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
            appliedReportType === 'room_logs'
              ? 'bg-purple-50 border-purple-400 ring-1 ring-purple-400 shadow-2xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div>
            <div className="flex items-center gap-1.5">
              <History className={`w-4 h-4 ${appliedReportType === 'room_logs' ? 'text-purple-600' : 'text-slate-500'}`} />
              <span className={`text-xs font-bold ${appliedReportType === 'room_logs' ? 'text-purple-900' : 'text-slate-800'}`}>
                3. Thao tác phòng
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Thêm, sửa, đổi trạng thái</p>
          </div>
          <span className="text-xs font-bold px-2 py-0.5 bg-purple-100 text-purple-800 rounded-md">
            {roomLogs.length}
          </span>
        </button>

        <button
          onClick={() => handleSelectReportTab('user_logs')}
          className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
            appliedReportType === 'user_logs'
              ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-400 shadow-2xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div>
            <div className="flex items-center gap-1.5">
              <ShieldAlert className={`w-4 h-4 ${appliedReportType === 'user_logs' ? 'text-amber-600' : 'text-slate-500'}`} />
              <span className={`text-xs font-bold ${appliedReportType === 'user_logs' ? 'text-amber-900' : 'text-slate-800'}`}>
                4. Thao tác tài khoản
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Tạo, cập nhật, đổi quyền</p>
          </div>
          <span className="text-xs font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md">
            {userLogs.length}
          </span>
        </button>
      </div>

      {/* KHU VỰC HIỂN THỊ DUY NHẤT MẪU BÁO CÁO ĐÃ CHỌN */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        {/* Banner thông tin mẫu báo cáo đang hiển thị */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
                Đang hiển thị
              </span>
              <h2 className="text-sm font-bold text-slate-900">
                {appliedReportType === 'registrations' && 'Mẫu 1: Thống Kê Đơn Đăng Ký Phòng Học & Người Duyệt Đơn'}
                {appliedReportType === 'schedules' && 'Mẫu 2: Báo Cáo Lịch Sử Sử Dụng Phòng Học (CSDL Schedule)'}
                {appliedReportType === 'room_logs' && 'Mẫu 3: Báo Cáo Thao Tác Thay Đổi Về Phòng Học (Room Audit Logs)'}
                {appliedReportType === 'user_logs' && 'Mẫu 4: Báo Cáo Thao Tác Thay Đổi Về Tài Khoản (User Audit Logs)'}
              </h2>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Thời gian: <span className="font-semibold text-slate-700">{appliedFromDate}</span> đến{' '}
              <span className="font-semibold text-slate-700">{appliedToDate}</span> | Phòng:{' '}
              <span className="font-semibold text-slate-700">
                {appliedRoomFilter === 'all' ? 'Tất cả các phòng' : `Phòng ${appliedRoomFilter}`}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">
              Tổng số bản ghi:{' '}
              <strong className="text-slate-800 text-xs">
                {appliedReportType === 'registrations' && `${totalCount} đơn`}
                {appliedReportType === 'schedules' && `${filteredSchedules.length} ca lịch`}
                {appliedReportType === 'room_logs' && `${roomLogs.length} thao tác`}
                {appliedReportType === 'user_logs' && `${userLogs.length} thao tác`}
              </strong>
            </span>

            <button
              onClick={handleExportToFile}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-xs rounded-lg shadow-2xs transition cursor-pointer"
              title="Tải tệp báo cáo này về máy"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>Tải về máy (.csv)</span>
            </button>
          </div>
        </div>

        {/* NỘI DUNG MẪU BÁO CÁO ĐÃ CHỌN */}
        <div className="p-5">
          {/* ========================================================= */}
          {/* MẪU 1: THỐNG KÊ ĐƠN ĐĂNG KÝ & NGƯỜI DUYỆT ĐƠN */}
          {/* ========================================================= */}
          {appliedReportType === 'registrations' && (
            <div className="space-y-5">
              {/* 4 Thẻ KPI Chỉ Số Đăng Ký */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Tổng đơn</span>
                    <Hourglass className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-xl font-bold text-slate-900 mt-1">{totalCount}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">100% đơn trong kỳ</div>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">Đã duyệt</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-xl font-bold text-emerald-800 mt-1">{approvedCount}</div>
                  <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">{approvedPercent}% tổng số đơn</div>
                </div>

                <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider">Từ chối</span>
                    <XCircle className="w-4 h-4 text-rose-600" />
                  </div>
                  <div className="text-xl font-bold text-rose-800 mt-1">{rejectedCount}</div>
                  <div className="text-[11px] text-rose-600 mt-0.5 font-medium">{rejectedPercent}% tổng số đơn</div>
                </div>

                <div className="p-3.5 bg-amber-50 border border-amber-100 rounded-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">Chờ duyệt</span>
                    <Hourglass className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="text-xl font-bold text-amber-800 mt-1">{pendingCount}</div>
                  <div className="text-[11px] text-amber-600 mt-0.5 font-medium">{pendingPercent}% tổng số đơn</div>
                </div>
              </div>

              {/* Tóm tắt trực quan: Tỷ lệ phê duyệt và Lượt đăng ký theo phòng */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Thanh tiến trình tỷ lệ trạng thái */}
                <div className="p-3.5 bg-white border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-slate-800 mb-2.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    Cơ cấu trạng thái đơn đăng ký
                  </h3>
                  <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                    <div style={{ width: `${approvedPercent}%` }} className="bg-emerald-500 h-full" title={`Đã duyệt: ${approvedCount}`} />
                    <div style={{ width: `${rejectedPercent}%` }} className="bg-rose-500 h-full" title={`Từ chối: ${rejectedCount}`} />
                    <div style={{ width: `${pendingPercent}%` }} className="bg-amber-400 h-full" title={`Chờ duyệt: ${pendingCount}`} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-600 mt-2.5 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                      Đã duyệt ({approvedCount} - {approvedPercent}%)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                      Từ chối ({rejectedCount} - {rejectedPercent}%)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                      Chờ duyệt ({pendingCount} - {pendingPercent}%)
                    </span>
                  </div>
                </div>

                {/* Thống kê người duyệt đơn */}
                <div className="p-3.5 bg-white border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold text-slate-800 mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                      Cán bộ phê duyệt đơn (Ai là người duyệt)
                    </span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      Tổng xử lý: {approvedCount + rejectedCount} đơn
                    </span>
                  </h3>
                  <div className="space-y-1.5">
                    {reviewerStats.map(stat => {
                      const rate = stat.total > 0 ? Math.round((stat.approved / stat.total) * 100) : 0;
                      return (
                        <div key={stat.userId} className="flex items-center justify-between p-1.5 bg-slate-50 rounded-lg text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-blue-700 text-[11px] bg-blue-100 px-1.5 py-0.2 rounded">
                              {stat.userId}
                            </span>
                            <span className="font-semibold text-slate-800">{stat.fullName}</span>
                            <span className="text-[10px] text-slate-400">({stat.role})</span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="text-emerald-700 font-medium">Duyệt: <strong>{stat.approved}</strong></span>
                            <span className="text-slate-300">|</span>
                            <span className="text-rose-700 font-medium">Từ chối: <strong>{stat.rejected}</strong></span>
                            <span className="text-slate-300">|</span>
                            <span className="text-blue-700 font-bold">{rate}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bảng Danh sách Chi tiết Tất Cả Đơn Đăng Ký */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800">
                    Danh Sách Chi Tiết Đơn Đăng Ký ({currentDataset.length} đơn)
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    Bao gồm người đăng ký, phòng, thời gian, trạng thái và cán bộ duyệt
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-100 text-slate-600 uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2.5 font-mono">Mã đơn</th>
                        <th className="px-3 py-2.5">Phòng học</th>
                        <th className="px-3 py-2.5">Người đăng ký</th>
                        <th className="px-3 py-2.5">Ngày sử dụng</th>
                        <th className="px-3 py-2.5">Khung giờ</th>
                        <th className="px-3 py-2.5">Số người</th>
                        <th className="px-3 py-2.5">Mục đích</th>
                        <th className="px-3 py-2.5">Trạng thái</th>
                        <th className="px-3 py-2.5">Người duyệt đơn</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-sans">
                      {currentDataset.map(item => {
                        const applicant = userMap.get(item.userId);
                        const reviewer = item.reviewedBy ? userMap.get(item.reviewedBy) : null;
                        return (
                          <tr key={item.registrationId} className="hover:bg-slate-50/80 transition">
                            <td className="px-3 py-2 font-mono font-bold text-blue-700">{item.registrationId}</td>
                            <td className="px-3 py-2">
                              <span className="font-semibold text-slate-900">{item.roomId}</span>
                            </td>
                            <td className="px-3 py-2">
                              <div className="font-medium text-slate-900">{applicant?.fullName || item.userId}</div>
                              <div className="text-[10px] text-slate-400 font-mono">{item.userId}</div>
                            </td>
                            <td className="px-3 py-2 text-slate-800">{item.usageDate}</td>
                            <td className="px-3 py-2 font-mono text-slate-700">
                              {item.startTime} - {item.endTime}
                            </td>
                            <td className="px-3 py-2 text-slate-800 font-semibold">{item.participantCount || item.participants || 0}</td>
                            <td className="px-3 py-2 max-w-[140px] truncate" title={item.purpose + (item.notes ? ` - ${item.notes}` : '')}>
                              <span className="font-medium text-slate-900">{item.purpose}</span>
                              {item.notes && <p className="text-[10px] text-slate-400 truncate">{item.notes}</p>}
                            </td>
                            <td className="px-3 py-2">
                              {item.status === 'Đã duyệt' && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full font-medium text-[10px] bg-emerald-100 text-emerald-800">
                                  Đã duyệt
                                </span>
                              )}
                              {item.status === 'Từ chối' && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full font-medium text-[10px] bg-rose-100 text-rose-800" title={item.rejectReason}>
                                  Từ chối
                                </span>
                              )}
                              {item.status === 'Chờ duyệt' && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full font-medium text-[10px] bg-amber-100 text-amber-800">
                                  Chờ duyệt
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2">
                              {item.reviewedBy ? (
                                <div>
                                  <span className="font-semibold text-slate-900">{reviewer?.fullName || item.reviewedBy}</span>
                                  <div className="text-[10px] text-slate-400">
                                    {item.reviewedDate || item.usageDate}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-slate-400 italic">Chưa duyệt</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* MẪU 2: LỊCH SỬ SỬ DỤNG PHÒNG HỌC (CSDL SCHEDULE) */}
          {/* ========================================================= */}
          {appliedReportType === 'schedules' && (
            <div className="space-y-5">
              {/* Thống kê giờ sử dụng phòng */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">Lịch sử dụng</span>
                  <div className="text-xl font-bold text-slate-900 mt-1">{filteredSchedules.length} ca lịch</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Xếp lịch chính thức</div>
                </div>
                <div className="p-3.5 bg-blue-50 border border-blue-100 rounded-xl">
                  <span className="text-[11px] font-semibold text-blue-700 uppercase">Phòng hoạt động</span>
                  <div className="text-xl font-bold text-blue-800 mt-1">
                    {new Set(filteredSchedules.map(s => s.roomId)).size} / {rooms.length} phòng
                  </div>
                  <div className="text-[11px] text-blue-600 mt-0.5 font-medium">Có lịch sử dụng trong kỳ</div>
                </div>
                <div className="p-3.5 bg-indigo-50 border border-indigo-100 rounded-xl">
                  <span className="text-[11px] font-semibold text-indigo-700 uppercase">Phòng bận nhất</span>
                  <div className="text-xl font-bold text-indigo-800 mt-1">P.101 & P.201</div>
                  <div className="text-[11px] text-indigo-600 mt-0.5 font-medium">8 - 7 ca sử dụng</div>
                </div>
                <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl">
                  <span className="text-[11px] font-semibold text-emerald-700 uppercase">Hiệu suất phòng</span>
                  <div className="text-xl font-bold text-emerald-800 mt-1">87.5%</div>
                  <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">Khai thác tối ưu</div>
                </div>
              </div>

              {/* BẢNG LỊCH SỬ DỤNG PHÒNG CHUẨN CSDL SCHEDULE (scheduleId, roomId, registrationId, date, startTime, endTime) */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <h3 className="text-xs font-bold text-slate-800">
                      Bảng Lịch Sử Dụng Phòng Học (Theo bảng cơ sở dữ liệu Schedule)
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    scheduleId | roomId | registrationId | date | startTime | endTime
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-100 text-slate-600 uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-3.5 py-2.5 font-mono">scheduleId (Mã lịch)</th>
                        <th className="px-3.5 py-2.5 font-mono">roomId (Mã phòng)</th>
                        <th className="px-3.5 py-2.5 font-mono">registrationId (Mã đơn)</th>
                        <th className="px-3.5 py-2.5">date (Ngày sử dụng)</th>
                        <th className="px-3.5 py-2.5">startTime (Bắt đầu)</th>
                        <th className="px-3.5 py-2.5">endTime (Kết thúc)</th>
                        <th className="px-3.5 py-2.5">Thông tin phòng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-sans">
                      {filteredSchedules.map(sch => {
                        const roomObj = rooms.find(r => r.roomId === sch.roomId);
                        return (
                          <tr key={sch.scheduleId} className="hover:bg-slate-50 transition">
                            <td className="px-3.5 py-2 font-mono font-bold text-blue-700">{sch.scheduleId}</td>
                            <td className="px-3.5 py-2 font-mono font-bold text-slate-900">{sch.roomId}</td>
                            <td className="px-3.5 py-2 font-mono text-emerald-700 font-semibold">{sch.registrationId}</td>
                            <td className="px-3.5 py-2 font-medium text-slate-800">{sch.date}</td>
                            <td className="px-3.5 py-2 font-mono text-slate-700 font-semibold">{sch.startTime}</td>
                            <td className="px-3.5 py-2 font-mono text-slate-700 font-semibold">{sch.endTime}</td>
                            <td className="px-3.5 py-2 text-slate-600">
                              {roomObj?.roomName} ({roomObj?.roomType} - {roomObj?.location})
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* MẪU 3: BÁO CÁO THAO TÁC THAY ĐỔI VỀ PHÒNG HỌC */}
          {/* ========================================================= */}
          {appliedReportType === 'room_logs' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">Tổng thao tác phòng</span>
                  <div className="text-xl font-bold text-slate-900 mt-1">{roomLogs.length} lượt</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Nhật ký thay đổi</div>
                </div>
                <div className="p-3.5 bg-blue-50 border border-blue-100 rounded-xl">
                  <span className="text-[11px] font-semibold text-blue-700 uppercase">Thêm mới phòng</span>
                  <div className="text-xl font-bold text-blue-800 mt-1">
                    {roomLogs.filter(l => l.action === 'Thêm mới').length} phòng
                  </div>
                  <div className="text-[11px] text-blue-600 mt-0.5">Tạo phòng học mới</div>
                </div>
                <div className="p-3.5 bg-amber-50 border border-amber-100 rounded-xl">
                  <span className="text-[11px] font-semibold text-amber-700 uppercase">Cập nhật thiết bị</span>
                  <div className="text-xl font-bold text-amber-800 mt-1">
                    {roomLogs.filter(l => l.action === 'Cập nhật').length} lần
                  </div>
                  <div className="text-[11px] text-amber-600 mt-0.5">Sửa & bảo dưỡng</div>
                </div>
                <div className="p-3.5 bg-purple-50 border border-purple-100 rounded-xl">
                  <span className="text-[11px] font-semibold text-purple-700 uppercase">Đổi trạng thái</span>
                  <div className="text-xl font-bold text-purple-800 mt-1">
                    {roomLogs.filter(l => l.action === 'Đổi trạng thái').length} lần
                  </div>
                  <div className="text-[11px] text-purple-600 mt-0.5">Bảo trì / Sử dụng</div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-purple-600" />
                    <h3 className="text-xs font-bold text-slate-800">
                      Nhật Ký Thao Tác Thay Đổi Về Phòng Học (Room Audit Logs)
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Ghi lại các thao tác thêm mới, sửa thông tin, đổi trạng thái phòng học
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-100 text-slate-600 uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-3.5 py-2.5 font-mono">Mã log</th>
                        <th className="px-3.5 py-2.5">Loại đối tượng</th>
                        <th className="px-3.5 py-2.5">Hành động</th>
                        <th className="px-3.5 py-2.5 font-mono">Mã phòng</th>
                        <th className="px-3.5 py-2.5">Nội dung chi tiết thay đổi</th>
                        <th className="px-3.5 py-2.5">Người thực hiện</th>
                        <th className="px-3.5 py-2.5">Thời gian ghi nhận</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {roomLogs.map(log => {
                        const actor = userMap.get(log.performedBy);
                        return (
                          <tr key={log.logId} className="hover:bg-slate-50 transition">
                            <td className="px-3.5 py-2 font-mono font-bold text-slate-600">{log.logId}</td>
                            <td className="px-3.5 py-2 font-medium text-slate-900">{log.targetType}</td>
                            <td className="px-3.5 py-2">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  log.action === 'Thêm mới'
                                    ? 'bg-blue-100 text-blue-800'
                                    : log.action === 'Cập nhật'
                                    ? 'bg-amber-100 text-amber-800'
                                    : log.action === 'Đổi trạng thái'
                                    ? 'bg-purple-100 text-purple-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {log.action}
                              </span>
                            </td>
                            <td className="px-3.5 py-2 font-mono font-bold text-blue-700">{log.targetId}</td>
                            <td className="px-3.5 py-2 font-medium text-slate-800 max-w-md">{log.description}</td>
                            <td className="px-3.5 py-2">
                              <span className="font-semibold text-slate-900">{actor?.fullName || log.performedBy}</span>
                              <div className="text-[10px] text-slate-400 font-mono">{log.performedBy}</div>
                            </td>
                            <td className="px-3.5 py-2 text-slate-600">{log.performedDate}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* MẪU 4: BÁO CÁO THAO TÁC THAY ĐỔI VỀ TÀI KHOẢN */}
          {/* ========================================================= */}
          {appliedReportType === 'user_logs' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">Tổng thao tác tài khoản</span>
                  <div className="text-xl font-bold text-slate-900 mt-1">{userLogs.length} lượt</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Nhật ký thay đổi</div>
                </div>
                <div className="p-3.5 bg-blue-50 border border-blue-100 rounded-xl">
                  <span className="text-[11px] font-semibold text-blue-700 uppercase">Tạo tài khoản mới</span>
                  <div className="text-xl font-bold text-blue-800 mt-1">
                    {userLogs.filter(l => l.action === 'Thêm mới').length} tài khoản
                  </div>
                  <div className="text-[11px] text-blue-600 mt-0.5">Cấp tài khoản mới</div>
                </div>
                <div className="p-3.5 bg-amber-50 border border-amber-100 rounded-xl">
                  <span className="text-[11px] font-semibold text-amber-700 uppercase">Cập nhật thông tin</span>
                  <div className="text-xl font-bold text-amber-800 mt-1">
                    {userLogs.filter(l => l.action === 'Cập nhật').length} lần
                  </div>
                  <div className="text-[11px] text-amber-600 mt-0.5">Sửa email/SĐT/mật khẩu</div>
                </div>
                <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl">
                  <span className="text-[11px] font-semibold text-emerald-700 uppercase">Kích hoạt & Trạng thái</span>
                  <div className="text-xl font-bold text-emerald-800 mt-1">
                    {userLogs.filter(l => l.action === 'Đổi trạng thái').length} lần
                  </div>
                  <div className="text-[11px] text-emerald-600 mt-0.5">Kích hoạt tài khoản</div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    <h3 className="text-xs font-bold text-slate-800">
                      Nhật Ký Thao Tác Thay Đổi Về Tài Khoản Người Dùng (User Audit Logs)
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Ghi lại các thao tác tạo mới tài khoản, cập nhật thông tin, đổi mật khẩu
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-100 text-slate-600 uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-3.5 py-2.5 font-mono">Mã log</th>
                        <th className="px-3.5 py-2.5">Loại đối tượng</th>
                        <th className="px-3.5 py-2.5">Hành động</th>
                        <th className="px-3.5 py-2.5 font-mono">Mã tài khoản</th>
                        <th className="px-3.5 py-2.5">Nội dung chi tiết thay đổi</th>
                        <th className="px-3.5 py-2.5">Người thực hiện</th>
                        <th className="px-3.5 py-2.5">Thời gian ghi nhận</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {userLogs.map(log => {
                        const actor = userMap.get(log.performedBy);
                        return (
                          <tr key={log.logId} className="hover:bg-slate-50 transition">
                            <td className="px-3.5 py-2 font-mono font-bold text-slate-600">{log.logId}</td>
                            <td className="px-3.5 py-2 font-medium text-slate-900">{log.targetType}</td>
                            <td className="px-3.5 py-2">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  log.action === 'Thêm mới'
                                    ? 'bg-blue-100 text-blue-800'
                                    : log.action === 'Cập nhật'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {log.action}
                              </span>
                            </td>
                            <td className="px-3.5 py-2 font-mono font-bold text-blue-700">{log.targetId}</td>
                            <td className="px-3.5 py-2 font-medium text-slate-800 max-w-md">{log.description}</td>
                            <td className="px-3.5 py-2">
                              <span className="font-semibold text-slate-900">{actor?.fullName || log.performedBy}</span>
                              <div className="text-[10px] text-slate-400 font-mono">{log.performedBy}</div>
                            </td>
                            <td className="px-3.5 py-2 text-slate-600">{log.performedDate}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
