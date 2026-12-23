import React, { useState, useRef } from 'react';
import {
  Database,
  GitMerge,
  Download,
  CheckCircle2,
  Pin,
  ArrowUpDown,
  Clock,
} from 'lucide-react';

type DesignTab = 'erd' | 'seq_room' | 'seq_priority';

export const SystemDesignView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DesignTab>('erd');
  const svgContainerRef = useRef<HTMLDivElement>(null);

  const handleDownloadSVG = (filename: string) => {
    const svgEl = svgContainerRef.current?.querySelector('svg');
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgEl);
    if (!source.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)) {
      source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <GitMerge className="w-4 h-4 text-blue-600" />
            Thiết kế Hệ thống: Cơ sở dữ liệu & Sơ đồ Tuần tự (Cập nhật mới)
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Mô hình CSDL quan hệ (ERD + Đặc tả bảng) và Sơ đồ Tuần tự cho Quản lý phòng học cố định, Kiểm tra khung giờ trống khác & Độ ưu tiên theo vai trò.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            handleDownloadSVG(
              activeTab === 'erd'
                ? 'SoDo_CSDL_QuanLyPhong.svg'
                : activeTab === 'seq_room'
                ? 'SoDoTuanTu_QuanLyPhong_KhungGioKhac.svg'
                : 'SoDoTuanTu_DoUuTien_VaiTro.svg'
            )
          }
          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-2xs flex items-center gap-1.5 self-start cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Tải sơ đồ hiện tại (.svg)
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('erd')}
          className={`px-3.5 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'erd' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          1. Cơ sở dữ liệu (ERD & Bảng)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('seq_room')}
          className={`px-3.5 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'seq_room' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          2. Sơ đồ tuần tự: Quản lý phòng & Giờ khác
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('seq_priority')}
          className={`px-3.5 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'seq_priority' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          3. Sơ đồ tuần tự: Độ ưu tiên (GV → HS)
        </button>
      </div>

      {/* CONTENT AREA */}
      <div ref={svgContainerRef} className="space-y-5">
        {/* ============================================================ */}
        {/* TAB 1: CƠ SỞ DỮ LIỆU (ERD + BẢNG ĐẶC TẢ)                      */}
        {/* ============================================================ */}
        {activeTab === 'erd' && (
          <>
            {/* SVG ERD Diagram */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs overflow-x-auto">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                <h3 className="text-xs font-bold text-slate-800">
                  Sơ đồ Thực thể Kết hợp (ERD) — Hệ thống Quản lý Phòng học Cố định & Đăng ký theo Độ ưu tiên
                </h3>
                <span className="text-[11px] text-slate-500 font-mono">
                  8 Bảng thực thể · PK: Khóa chính · FK: Khóa ngoại
                </span>
              </div>

              <svg viewBox="0 0 1120 640" className="w-full min-w-[920px] h-auto select-none font-sans">
                <defs>
                  <marker id="arrow-fk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                  </marker>
                </defs>

                {/* Background grid subtle */}
                <rect x="0" y="0" width="1120" height="640" fill="#FAFCFF" rx="8" />

                {/* Relationship Lines */}
                {/* Role -> User (1 - N) */}
                <path d="M 220 95 L 290 95" stroke="#475569" strokeWidth="1.8" markerEnd="url(#arrow-fk)" />
                <text x="232" y="88" fontSize="10" fontWeight="700" fill="#1E3A8A">1</text>
                <text x="272" y="88" fontSize="10" fontWeight="700" fill="#1E3A8A">N</text>

                {/* User -> Registration (1 - N) */}
                <path d="M 480 120 L 560 120" stroke="#475569" strokeWidth="1.8" markerEnd="url(#arrow-fk)" />
                <text x="490" y="113" fontSize="10" fontWeight="700" fill="#1E3A8A">1</text>
                <text x="542" y="113" fontSize="10" fontWeight="700" fill="#1E3A8A">N</text>

                {/* User -> FixedSchedule (1 - N) */}
                <path d="M 385 210 L 385 330 L 560 330" stroke="#475569" strokeWidth="1.8" fill="none" markerEnd="url(#arrow-fk)" />
                <text x="392" y="232" fontSize="10" fontWeight="700" fill="#1E3A8A">1</text>
                <text x="540" y="323" fontSize="10" fontWeight="700" fill="#1E3A8A">N</text>

                {/* Room -> FixedSchedule (1 - N) */}
                <path d="M 850 385 L 785 385" stroke="#475569" strokeWidth="1.8" markerEnd="url(#arrow-fk)" />
                <text x="835" y="378" fontSize="10" fontWeight="700" fill="#1E3A8A">1</text>
                <text x="795" y="378" fontSize="10" fontWeight="700" fill="#1E3A8A">N</text>

                {/* Room -> Registration (1 - N) */}
                <path d="M 960 280 L 960 140 L 790 140" stroke="#475569" strokeWidth="1.8" fill="none" markerEnd="url(#arrow-fk)" />
                <text x="968" y="268" fontSize="10" fontWeight="700" fill="#1E3A8A">1</text>
                <text x="802" y="133" fontSize="10" fontWeight="700" fill="#1E3A8A">N</text>

                {/* Registration -> Schedule (1 - 1) */}
                <path d="M 675 268 L 675 490 L 850 490" stroke="#059669" strokeWidth="1.8" fill="none" markerEnd="url(#arrow-fk)" />
                <text x="683" y="286" fontSize="10" fontWeight="700" fill="#059669">1</text>
                <text x="832" y="483" fontSize="10" fontWeight="700" fill="#059669">1</text>

                {/* Room -> Schedule (1 - N) */}
                <path d="M 970 460 L 970 490" stroke="#475569" strokeWidth="1.8" markerEnd="url(#arrow-fk)" />
                <text x="978" y="472" fontSize="10" fontWeight="700" fill="#1E3A8A">1</text>
                <text x="978" y="486" fontSize="10" fontWeight="700" fill="#1E3A8A">N</text>

                {/* User -> Notification (1 - N) */}
                <path d="M 330 210 L 330 340 L 220 340" stroke="#475569" strokeWidth="1.8" fill="none" markerEnd="url(#arrow-fk)" />
                <text x="336" y="232" fontSize="10" fontWeight="700" fill="#1E3A8A">1</text>
                <text x="230" y="333" fontSize="10" fontWeight="700" fill="#1E3A8A">N</text>

                {/* User -> OperationLog (1 - N) */}
                <path d="M 300 210 L 300 500 L 220 500" stroke="#475569" strokeWidth="1.8" fill="none" markerEnd="url(#arrow-fk)" />
                <text x="284" y="232" fontSize="10" fontWeight="700" fill="#1E3A8A">1</text>
                <text x="230" y="493" fontSize="10" fontWeight="700" fill="#1E3A8A">N</text>

                {/* TABLE 1: Role */}
                <g transform="translate(20, 35)">
                  <rect width="200" height="115" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
                  <rect width="200" height="28" rx="6" fill="#1D4ED8" />
                  <rect y="20" width="200" height="8" fill="#1D4ED8" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#FFFFFF">Role (Vai trò &amp; Ưu tiên)</text>
                  <text x="12" y="48" fontSize="11" fontWeight="700" fill="#1E3A8A">PK  roleId : Int</text>
                  <text x="12" y="68" fontSize="11" fill="#334155">roleName : Varchar(50)</text>
                  <text x="12" y="88" fontSize="11" fontWeight="600" fill="#B45309">priorityWeight : Int (GV=100, SV=10)</text>
                </g>

                {/* TABLE 2: User */}
                <g transform="translate(290, 35)">
                  <rect width="190" height="175" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
                  <rect width="190" height="28" rx="6" fill="#1D4ED8" />
                  <rect y="20" width="190" height="8" fill="#1D4ED8" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#FFFFFF">User (Tài khoản)</text>
                  <text x="12" y="48" fontSize="11" fontWeight="700" fill="#1E3A8A">PK  userId : Varchar(12)</text>
                  <text x="12" y="67" fontSize="11" fontWeight="600" fill="#0369A1">FK  roleId : Int</text>
                  <text x="12" y="86" fontSize="11" fill="#334155">fullName : Varchar(100)</text>
                  <text x="12" y="105" fontSize="11" fill="#334155">email : Varchar(100)</text>
                  <text x="12" y="124" fontSize="11" fill="#334155">phoneNumber : Varchar(15)</text>
                  <text x="12" y="143" fontSize="11" fill="#334155">password : Varchar(100)</text>
                  <text x="12" y="162" fontSize="11" fill="#334155">status : Varchar(20)</text>
                </g>

                {/* TABLE 3: Registration (with Priority & Timestamp) */}
                <g transform="translate(560, 28)">
                  <rect width="230" height="240" rx="6" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.8" />
                  <rect width="230" height="28" rx="6" fill="#D97706" />
                  <rect y="20" width="230" height="8" fill="#D97706" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#FFFFFF">Registration (Đơn đăng ký)</text>
                  <text x="12" y="48" fontSize="11" fontWeight="700" fill="#92400E">PK  registrationId : Varchar(12)</text>
                  <text x="12" y="66" fontSize="11" fontWeight="600" fill="#0369A1">FK  userId : Varchar(12)</text>
                  <text x="12" y="84" fontSize="11" fontWeight="600" fill="#0369A1">FK  roomId : Varchar(12)</text>
                  <text x="12" y="102" fontSize="11" fill="#334155">usageDate, startTime, endTime</text>
                  <text x="12" y="120" fontSize="11" fill="#334155">purpose : Varchar(100)</text>
                  <text x="12" y="138" fontSize="11" fill="#334155">participantCount : Int</text>
                  <text x="12" y="158" fontSize="11" fontWeight="700" fill="#B45309">+ priorityLevel : Varchar(20)</text>
                  <text x="12" y="176" fontSize="11" fontWeight="700" fill="#B45309">+ createdTimestamp : DateTime</text>
                  <text x="12" y="194" fontSize="11" fontWeight="700" fill="#B45309">+ isFixedBooking : Boolean</text>
                  <text x="12" y="212" fontSize="11" fill="#334155">status : Varchar(20)</text>
                  <text x="12" y="230" fontSize="11" fill="#334155">reviewedBy, reviewedDate</text>
                </g>

                {/* TABLE 4: FixedSchedule (NEW) */}
                <g transform="translate(560, 295)">
                  <rect width="225" height="175" rx="6" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="1.8" />
                  <rect width="225" height="28" rx="6" fill="#4F46E5" />
                  <rect y="20" width="225" height="8" fill="#4F46E5" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#FFFFFF">FixedSchedule (Lịch cố định)</text>
                  <text x="12" y="48" fontSize="11" fontWeight="700" fill="#3730A3">PK  fixedId : Varchar(12)</text>
                  <text x="12" y="66" fontSize="11" fontWeight="600" fill="#0369A1">FK  roomId : Varchar(12)</text>
                  <text x="12" y="84" fontSize="11" fontWeight="600" fill="#0369A1">FK  teacherId : Varchar(12)</text>
                  <text x="12" y="102" fontSize="11" fill="#334155">className, subject : Varchar</text>
                  <text x="12" y="120" fontSize="11" fill="#334155">dayOfWeek : Int (1..7)</text>
                  <text x="12" y="138" fontSize="11" fill="#334155">startTime, endTime : Time</text>
                  <text x="12" y="156" fontSize="11" fill="#334155">startDate, endDate, status</text>
                </g>

                {/* TABLE 5: Room (with Fixed Room columns) */}
                <g transform="translate(850, 275)">
                  <rect width="245" height="185" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
                  <rect width="245" height="28" rx="6" fill="#1D4ED8" />
                  <rect y="20" width="245" height="8" fill="#1D4ED8" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#FFFFFF">Room (Phòng học)</text>
                  <text x="12" y="48" fontSize="11" fontWeight="700" fill="#1E3A8A">PK  roomId : Varchar(12)</text>
                  <text x="12" y="66" fontSize="11" fill="#334155">roomName, roomType : Varchar</text>
                  <text x="12" y="84" fontSize="11" fill="#334155">capacity : Int</text>
                  <text x="12" y="102" fontSize="11" fill="#334155">floor, building, location</text>
                  <text x="12" y="120" fontSize="11" fill="#334155">status : Varchar(20)</text>
                  <text x="12" y="140" fontSize="11" fontWeight="700" fill="#4338CA">+ isFixed : Boolean</text>
                  <text x="12" y="158" fontSize="11" fontWeight="700" fill="#4338CA">+ fixedClass : Varchar(100)</text>
                  <text x="12" y="176" fontSize="11" fontWeight="700" fill="#4338CA">+ fixedNote : Varchar(255)</text>
                </g>

                {/* TABLE 6: Schedule */}
                <g transform="translate(850, 488)">
                  <rect width="245" height="132" rx="6" fill="#FFFFFF" stroke="#059669" strokeWidth="1.8" />
                  <rect width="245" height="28" rx="6" fill="#059669" />
                  <rect y="20" width="245" height="8" fill="#059669" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#FFFFFF">Schedule (Lịch sử dụng)</text>
                  <text x="12" y="48" fontSize="11" fontWeight="700" fill="#065F46">PK  scheduleId : Varchar(12)</text>
                  <text x="12" y="66" fontSize="11" fontWeight="600" fill="#0369A1">FK  roomId : Varchar(12)</text>
                  <text x="12" y="84" fontSize="11" fontWeight="600" fill="#0369A1">FK, UQ  registrationId : Varchar</text>
                  <text x="12" y="102" fontSize="11" fill="#334155">date : Date</text>
                  <text x="12" y="120" fontSize="11" fill="#334155">startTime, endTime : Time</text>
                </g>

                {/* TABLE 7: Notification */}
                <g transform="translate(20, 290)">
                  <rect width="200" height="120" rx="6" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
                  <rect width="200" height="28" rx="6" fill="#475569" />
                  <rect y="20" width="200" height="8" fill="#475569" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#FFFFFF">Notification (Thông báo)</text>
                  <text x="12" y="48" fontSize="11" fontWeight="700" fill="#1E293B">PK  notificationId</text>
                  <text x="12" y="66" fontSize="11" fontWeight="600" fill="#0369A1">FK  userId</text>
                  <text x="12" y="84" fontSize="11" fill="#334155">title, content, createdDate</text>
                  <text x="12" y="102" fontSize="11" fill="#334155">status (Chưa đọc / Đã đọc)</text>
                </g>

                {/* TABLE 8: OperationLog */}
                <g transform="translate(20, 450)">
                  <rect width="200" height="120" rx="6" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
                  <rect width="200" height="28" rx="6" fill="#475569" />
                  <rect y="20" width="200" height="8" fill="#475569" />
                  <text x="12" y="19" fontSize="12" fontWeight="700" fill="#FFFFFF">OperationLog (Nhật ký)</text>
                  <text x="12" y="48" fontSize="11" fontWeight="700" fill="#1E293B">PK  logId : Varchar(12)</text>
                  <text x="12" y="66" fontSize="11" fill="#334155">targetType, action, targetId</text>
                  <text x="12" y="84" fontSize="11" fill="#334155">description : Varchar(255)</text>
                  <text x="12" y="102" fontSize="11" fill="#334155">performedBy, performedDate</text>
                </g>
              </svg>
            </div>

            {/* Detailed Schema Tables matching academic report style */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Bảng Room */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="px-4 py-2.5 bg-[#3B71B8] text-white font-bold text-xs flex items-center justify-between">
                  <span>1. Bảng Room (Phòng học — bổ sung Phòng học cố định)</span>
                  <Pin className="w-3.5 h-3.5" />
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Thuộc tính</th>
                      <th className="py-2 px-3">Kiểu</th>
                      <th className="py-2 px-3">Null</th>
                      <th className="py-2 px-3">Ràng buộc</th>
                      <th className="py-2 px-3">Mô tả</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="py-1.5 px-3 font-mono font-bold">roomId</td><td className="px-3">Varchar(12)</td><td className="px-3">No</td><td className="px-3">PK</td><td className="px-3">Mã phòng học</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">roomName</td><td className="px-3">Varchar(50)</td><td className="px-3">No</td><td className="px-3">UNIQUE</td><td className="px-3">Tên phòng học</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">roomType</td><td className="px-3">Varchar(30)</td><td className="px-3">No</td><td className="px-3"></td><td className="px-3">Phòng học, Phòng máy, Hội trường...</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">capacity</td><td className="px-3">Int</td><td className="px-3">No</td><td className="px-3">CHECK &gt; 0</td><td className="px-3">Sức chứa chuẩn</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">status</td><td className="px-3">Varchar(20)</td><td className="px-3">No</td><td className="px-3"></td><td className="px-3">Trống / Đang sử dụng / Bảo trì / Ngừng</td></tr>
                    <tr className="bg-indigo-50/60"><td className="py-1.5 px-3 font-mono font-bold text-indigo-800">isFixed</td><td className="px-3">Boolean</td><td className="px-3">No</td><td className="px-3">DEFAULT false</td><td className="px-3 font-medium text-indigo-900">Đánh dấu phòng học cố định</td></tr>
                    <tr className="bg-indigo-50/60"><td className="py-1.5 px-3 font-mono font-bold text-indigo-800">fixedClass</td><td className="px-3">Varchar(100)</td><td className="px-3">Yes</td><td className="px-3"></td><td className="px-3 font-medium text-indigo-900">Lớp / Khoa sử dụng cố định</td></tr>
                  </tbody>
                </table>
              </div>

              {/* Bảng FixedSchedule */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="px-4 py-2.5 bg-indigo-700 text-white font-bold text-xs flex items-center justify-between">
                  <span>2. Bảng FixedSchedule (Lịch phòng học cố định theo tuần)</span>
                  <Pin className="w-3.5 h-3.5" />
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Thuộc tính</th>
                      <th className="py-2 px-3">Kiểu</th>
                      <th className="py-2 px-3">Null</th>
                      <th className="py-2 px-3">Ràng buộc</th>
                      <th className="py-2 px-3">Mô tả</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="py-1.5 px-3 font-mono font-bold">fixedId</td><td className="px-3">Varchar(12)</td><td className="px-3">No</td><td className="px-3">PK</td><td className="px-3">Mã lịch cố định (CD001...)</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">roomId</td><td className="px-3">Varchar(12)</td><td className="px-3">No</td><td className="px-3">FK</td><td className="px-3">Mã phòng học cố định</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">teacherId</td><td className="px-3">Varchar(12)</td><td className="px-3">No</td><td className="px-3">FK</td><td className="px-3">Mã giảng viên phụ trách</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">className</td><td className="px-3">Varchar(100)</td><td className="px-3">No</td><td className="px-3"></td><td className="px-3">Lớp / Đơn vị cố định</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">dayOfWeek</td><td className="px-3">Int</td><td className="px-3">No</td><td className="px-3">1..7</td><td className="px-3">Thứ trong tuần (T2=1..CN=7)</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">startTime, endTime</td><td className="px-3">Time</td><td className="px-3">No</td><td className="px-3">CHECK 07:00-21:00</td><td className="px-3">Khung giờ cố định hàng tuần</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">startDate, endDate</td><td className="px-3">Date</td><td className="px-3">No</td><td className="px-3"></td><td className="px-3">Khoảng thời gian hiệu lực học kỳ</td></tr>
                  </tbody>
                </table>
              </div>

              {/* Bảng Registration */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="px-4 py-2.5 bg-amber-600 text-white font-bold text-xs flex items-center justify-between">
                  <span>3. Bảng Registration (Đơn đăng ký — bổ sung Độ ưu tiên & Thời gian tạo)</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Thuộc tính</th>
                      <th className="py-2 px-3">Kiểu</th>
                      <th className="py-2 px-3">Null</th>
                      <th className="py-2 px-3">Ràng buộc</th>
                      <th className="py-2 px-3">Mô tả</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="py-1.5 px-3 font-mono font-bold">registrationId</td><td className="px-3">Varchar(12)</td><td className="px-3">No</td><td className="px-3">PK</td><td className="px-3">Mã đơn đăng ký</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">userId</td><td className="px-3">Varchar(12)</td><td className="px-3">No</td><td className="px-3">FK</td><td className="px-3">Người mượn (GV/SV -&gt; xác định roleId)</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">roomId</td><td className="px-3">Varchar(12)</td><td className="px-3">No</td><td className="px-3">FK</td><td className="px-3">Phòng học đăng ký</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">usageDate, startTime, endTime</td><td className="px-3">Date/Time</td><td className="px-3">No</td><td className="px-3">07:00-21:00</td><td className="px-3">Thời điểm sử dụng phòng</td></tr>
                    <tr className="bg-amber-50/70"><td className="py-1.5 px-3 font-mono font-bold text-amber-900">priorityLevel</td><td className="px-3">Varchar(20)</td><td className="px-3">No</td><td className="px-3">Cao/TB/Thấp</td><td className="px-3 font-medium text-amber-900">Mức độ ưu tiên của yêu cầu</td></tr>
                    <tr className="bg-amber-50/70"><td className="py-1.5 px-3 font-mono font-bold text-amber-900">createdTimestamp</td><td className="px-3">DateTime</td><td className="px-3">No</td><td className="px-3">INDEX ASC</td><td className="px-3 font-medium text-amber-900">Mốc thời gian gửi đơn (xếp thứ tự SV)</td></tr>
                    <tr><td className="py-1.5 px-3 font-mono font-bold">status, reviewedBy</td><td className="px-3">Varchar</td><td className="px-3">Yes</td><td className="px-3"></td><td className="px-3">Trạng thái duyệt &amp; Cán bộ duyệt</td></tr>
                  </tbody>
                </table>
              </div>

              {/* Bảng Role & Thuật toán ưu tiên */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="px-4 py-2.5 bg-emerald-700 text-white font-bold text-xs flex items-center justify-between">
                  <span>4. Bảng Role &amp; Quy tắc Xếp hàng Độ ưu tiên (Priority Queue)</span>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div className="p-4 space-y-2.5 text-xs text-slate-700">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="font-bold text-slate-900 mb-1">Bảng Role (Vai trò người mượn):</div>
                    <div className="font-mono text-[11px] space-y-0.5 text-slate-700">
                      <div>· roleId = 3 (Giảng viên / Giáo viên) → <strong>Nhóm ưu tiên 1 (Hiển thị trước)</strong></div>
                      <div>· roleId = 1, 2 (Quản trị / Quản lý) → <strong>Nhóm ưu tiên 1 (Hiển thị trước)</strong></div>
                      <div>· roleId = 4 (Học sinh / Sinh viên) → <strong>Nhóm ưu tiên 2 (Hiển thị sau Giáo viên)</strong></div>
                    </div>
                  </div>
                  <div className="p-2.5 bg-blue-50/70 rounded-lg border border-blue-200">
                    <div className="font-bold text-blue-950 mb-1">Hàm sắp xếp ưu tiên <code className="font-mono">sortRegistrationsByPriority()</code>:</div>
                    <ol className="list-decimal list-inside space-y-1 text-[11px] text-blue-900">
                      <li><strong>Bước 1 (Theo Vai trò):</strong> Nếu 1 bên là Giáo viên (<code className="font-mono">roleId &le; 3</code>) và 1 bên là Học sinh (<code className="font-mono">roleId = 4</code>) &rarr; <strong>Giáo viên luôn đứng trước</strong>.</li>
                      <li><strong>Bước 2 (Giáo viên với nhau):</strong> Sắp xếp theo <code className="font-mono">priorityLevel</code> (Cao &gt; Trung bình &gt; Thấp), sau đó theo <code className="font-mono">createdTimestamp ASC</code>.</li>
                      <li><strong>Bước 3 (Học sinh với nhau):</strong> Sắp xếp tăng dần theo thời gian (<code className="font-mono">createdTimestamp ASC</code>) — ai đăng ký sớm hơn được xếp trước.</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ============================================================ */}
        {/* TAB 2: SƠ ĐỒ TUẦN TỰ - QUẢN LÝ PHÒNG & KHUNG GIỜ KHÁC        */}
        {/* ============================================================ */}
        {activeTab === 'seq_room' && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs overflow-x-auto">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <h3 className="text-xs font-bold text-slate-800">
                Sơ đồ Tuần tự (UML Sequence Diagram): Quản lý Phòng học Cố định, Xem Thời gian đang sử dụng &amp; Đặt Khung giờ khác
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">
                Tác nhân: Quản lý / Người mượn · Hỗ trợ phòng cố định &amp; chọn giờ trống khác
              </span>
            </div>

            <svg viewBox="0 0 1100 720" className="w-full min-w-[900px] h-auto select-none font-sans">
              <defs>
                <marker id="seq-arrow-solid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#1E293B" />
                </marker>
                <marker id="seq-arrow-return" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9" fill="none" stroke="#475569" strokeWidth="1.5" />
                </marker>
              </defs>

              <rect x="0" y="0" width="1100" height="720" fill="#FAFCFF" rx="8" />

              {/* Lifelines Boxes (Top) */}
              {[
                { x: 90, title: 'Quản lý /', sub: 'Người mượn', color: '#E84A7F' },
                { x: 280, title: ':RoomManagementUI', sub: '(Giao diện)', color: '#1D4ED8' },
                { x: 480, title: ':RoomController', sub: '(StorageService)', color: '#1D4ED8' },
                { x: 675, title: ':RoomDB', sub: '(Phòng & Cố định)', color: '#4F46E5' },
                { x: 865, title: ':ScheduleDB', sub: '(Lịch sử dụng)', color: '#059669' },
                { x: 1020, title: ':BookingUI', sub: '(Đăng ký)', color: '#D97706' },
              ].map((lf, idx) => (
                <g key={idx}>
                  <rect x={lf.x - 70} y="20" width="140" height="44" rx="6" fill="#FFFFFF" stroke={lf.color} strokeWidth="1.8" />
                  <text x={lf.x} y="39" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">{lf.title}</text>
                  <text x={lf.x} y="54" textAnchor="middle" fontSize="10" fill="#475569">{lf.sub}</text>
                  <line x1={lf.x} y1="64" x2={lf.x} y2="695" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="5,5" />
                </g>
              ))}

              {/* Activation Bars */}
              <rect x="84" y="88" width="12" height="580" fill="#FCE7F3" stroke="#E84A7F" strokeWidth="1.2" />
              <rect x="274" y="100" width="12" height="550" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.2" />
              <rect x="474" y="120" width="12" height="320" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.2" />
              <rect x="669" y="140" width="12" height="90" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="1.2" />
              <rect x="859" y="240" width="12" height="100" fill="#D1FAE5" stroke="#059669" strokeWidth="1.2" />
              <rect x="474" y="480" width="12" height="150" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.2" />
              <rect x="1014" y="470" width="12" height="170" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />

              {/* Step 1: Chọn ngày kiểm tra phòng */}
              <line x1="96" y1="105" x2="272" y2="105" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq-arrow-solid)" />
              <text x="106" y="99" fontSize="10.5" fontWeight="600" fill="#0F172A">1. Chọn ngày &amp; phòng cần xem lịch</text>

              {/* Step 2: Gọi Controller lấy chi tiết phòng */}
              <line x1="286" y1="125" x2="472" y2="125" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq-arrow-solid)" />
              <text x="296" y="119" fontSize="10.5" fontWeight="600" fill="#0F172A">2. getRoomBusySlotsOnDate(roomId, date)</text>

              {/* Step 3: Query RoomDB & FixedSchedule */}
              <line x1="486" y1="150" x2="667" y2="150" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq-arrow-solid)" />
              <text x="494" y="143" fontSize="10" fontWeight="600" fill="#3730A3">3. Lấy phòng (isFixed) &amp; FixedSchedule</text>
              <line x1="667" y1="215" x2="486" y2="215" stroke="#475569" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#seq-arrow-return)" />
              <text x="494" y="209" fontSize="10" fill="#475569">4. Trả về khung giờ cố định theo thứ</text>

              {/* Step 5: Query ScheduleDB */}
              <line x1="486" y1="255" x2="857" y2="255" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq-arrow-solid)" />
              <text x="500" y="248" fontSize="10" fontWeight="600" fill="#065F46">5. Truy vấn các đơn đã duyệt trong Schedule ngày date</text>
              <line x1="857" y1="325" x2="486" y2="325" stroke="#475569" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#seq-arrow-return)" />
              <text x="500" y="318" fontSize="10" fill="#475569">6. Trả về các khung giờ đã có người đặt</text>

              {/* Step 7: Self-call tính khung giờ trống khác */}
              <path d="M 486 350 L 535 350 L 535 385 L 488 385" fill="none" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#seq-arrow-solid)" />
              <text x="542" y="365" fontSize="10" fontWeight="700" fill="#1E40AF">7. getRoomFreeSlotsOnDate()</text>
              <text x="542" y="379" fontSize="9.5" fill="#475569">(Lấy 07:00-21:00 trừ các ca bận =&gt; giờ trống khác)</text>

              {/* Step 8: Return to UI */}
              <line x1="472" y1="415" x2="286" y2="415" stroke="#475569" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#seq-arrow-return)" />
              <text x="294" y="408" fontSize="10" fontWeight="600" fill="#0F172A">8. Hiển thị giờ đang dùng &amp; giờ trống khác</text>

              {/* ALT FRAGMENT: Đặt phòng đó nhưng thời gian khác */}
              <rect x="45" y="445" width="1020" height="235" rx="6" fill="none" stroke="#0F172A" strokeWidth="1.5" />
              <path d="M 45 445 L 105 445 L 115 462 L 105 470 L 45 470 Z" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.2" />
              <text x="56" y="461" fontSize="10.5" fontWeight="800" fill="#0F172A">alt</text>
              <text x="125" y="461" fontSize="10.5" fontWeight="700" fill="#059669">[Muốn đặt phòng học này nhưng vào THỜI GIAN KHÁC không trùng ca bận]</text>

              {/* Step 9: Chọn khung giờ trống khác */}
              <line x1="96" y1="490" x2="1012" y2="490" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq-arrow-solid)" />
              <text x="112" y="484" fontSize="10.5" fontWeight="600" fill="#0F172A">9. Nhấn "Đặt khung giờ này" (chuyển sang BookingUI với giờ trống mới)</text>

              {/* Step 10: CheckRoomConflict & Save */}
              <line x1="1012" y1="525" x2="488" y2="525" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq-arrow-solid)" />
              <text x="515" y="519" fontSize="10" fontWeight="600" fill="#0F172A">10. checkRoomConflict(roomId, date, newStart, newEnd) &rarr; createRegistration()</text>

              <line x1="488" y1="555" x2="1012" y2="555" stroke="#475569" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#seq-arrow-return)" />
              <text x="520" y="549" fontSize="10" fontWeight="600" fill="#059669">11. Hợp lệ (Không trùng) &rarr; Cho phép đăng ký phòng ở thời gian khác!</text>

              {/* Else Divider */}
              <line x1="45" y1="585" x2="1065" y2="585" stroke="#64748B" strokeWidth="1.2" strokeDasharray="6,4" />
              <text x="60" y="603" fontSize="10.5" fontWeight="700" fill="#DC2626">[Trùng giờ cố định / giờ đã duyệt hoặc Phòng đang Bảo trì / Ngừng hoạt động]</text>

              <line x1="472" y1="630" x2="286" y2="630" stroke="#DC2626" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#seq-arrow-return)" />
              <text x="294" y="624" fontSize="10" fontWeight="600" fill="#DC2626">12. Từ chối trùng lịch &amp; gợi ý chọn khung giờ trống còn lại</text>
            </svg>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: SƠ ĐỒ TUẦN TỰ - ĐỘ ƯU TIÊN THEO VAI TRÒ & THỜI GIAN    */}
        {/* ============================================================ */}
        {activeTab === 'seq_priority' && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs overflow-x-auto">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <h3 className="text-xs font-bold text-slate-800">
                Sơ đồ Tuần tự (UML Sequence Diagram): Đăng ký Phòng &amp; Sắp xếp Độ ưu tiên (Giáo viên trước &rarr; Học sinh theo thời gian)
              </h3>
              <span className="text-[11px] text-slate-500 font-mono">
                Priority Rule: Role (Giáo viên &gt; Học sinh) + Timestamp ASC
              </span>
            </div>

            <svg viewBox="0 0 1100 730" className="w-full min-w-[900px] h-auto select-none font-sans">
              <defs>
                <marker id="seq2-arrow-solid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#1E293B" />
                </marker>
                <marker id="seq2-arrow-return" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9" fill="none" stroke="#475569" strokeWidth="1.5" />
                </marker>
              </defs>

              <rect x="0" y="0" width="1100" height="730" fill="#FAFCFF" rx="8" />

              {/* Lifelines */}
              {[
                { x: 85, title: 'Giáo viên /', sub: 'Học sinh', color: '#E84A7F' },
                { x: 265, title: ':BookingUI', sub: '(Đăng ký phòng)', color: '#1D4ED8' },
                { x: 465, title: ':RegistrationCtrl', sub: '(StorageService)', color: '#1D4ED8' },
                { x: 665, title: ':PriorityScheduler', sub: '(Bộ xếp ưu tiên)', color: '#D97706' },
                { x: 855, title: ':UserRoleDB &', sub: 'RegistrationDB', color: '#059669' },
                { x: 1020, title: 'Quản lý', sub: '(Duyệt đơn)', color: '#7C3AED' },
              ].map((lf, idx) => (
                <g key={idx}>
                  <rect x={lf.x - 70} y="20" width="140" height="44" rx="6" fill="#FFFFFF" stroke={lf.color} strokeWidth="1.8" />
                  <text x={lf.x} y="39" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">{lf.title}</text>
                  <text x={lf.x} y="54" textAnchor="middle" fontSize="10" fill="#475569">{lf.sub}</text>
                  <line x1={lf.x} y1="64" x2={lf.x} y2="705" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="5,5" />
                </g>
              ))}

              {/* Activation Bars */}
              <rect x="79" y="88" width="12" height="190" fill="#FCE7F3" stroke="#E84A7F" strokeWidth="1.2" />
              <rect x="259" y="100" width="12" height="170" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.2" />
              <rect x="459" y="115" width="12" height="145" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.2" />
              <rect x="849" y="130" width="12" height="110" fill="#D1FAE5" stroke="#059669" strokeWidth="1.2" />

              <rect x="1014" y="305" width="12" height="385" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.2" />
              <rect x="459" y="320" width="12" height="350" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.2" />
              <rect x="659" y="385" width="12" height="230" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
              <rect x="849" y="335" width="12" height="45" fill="#D1FAE5" stroke="#059669" strokeWidth="1.2" />

              {/* Phase 1: Gửi đơn đăng ký */}
              <line x1="91" y1="105" x2="257" y2="105" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq2-arrow-solid)" />
              <text x="100" y="99" fontSize="10.5" fontWeight="600" fill="#0F172A">1. Nhập thông tin đơn + Chọn mức ưu tiên</text>

              <line x1="271" y1="125" x2="457" y2="125" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq2-arrow-solid)" />
              <text x="280" y="119" fontSize="10.5" fontWeight="600" fill="#0F172A">2. createRegistration(req, userId)</text>

              <line x1="471" y1="145" x2="847" y2="145" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq2-arrow-solid)" />
              <text x="485" y="139" fontSize="10" fontWeight="600" fill="#065F46">3. Kiểm tra trùng lịch cố định &amp; Gắn createdTimestamp = now()</text>

              <line x1="471" y1="180" x2="847" y2="180" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq2-arrow-solid)" />
              <text x="485" y="174" fontSize="10" fontWeight="600" fill="#0F172A">4. Lưu đơn (userId, priorityLevel, createdTimestamp, "Chờ duyệt")</text>

              <line x1="847" y1="220" x2="471" y2="220" stroke="#475569" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#seq2-arrow-return)" />
              <text x="485" y="214" fontSize="10" fill="#475569">5. Xác nhận lưu thành công (registrationId)</text>

              <line x1="257" y1="255" x2="91" y2="255" stroke="#475569" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#seq2-arrow-return)" />
              <text x="102" y="249" fontSize="10" fontWeight="600" fill="#059669">6. Thông báo đã gửi đơn chờ xét duyệt</text>

              {/* Phase 2: Quản lý mở danh sách & Xếp hạng độ ưu tiên */}
              <line x1="1012" y1="322" x2="473" y2="322" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq2-arrow-solid)" />
              <text x="535" y="316" fontSize="10.5" fontWeight="700" fill="#5B21B6">7. Mở trang Quản lý đăng ký: getPriorityQueue()</text>

              <line x1="471" y1="348" x2="847" y2="348" stroke="#1E293B" strokeWidth="1.5" markerEnd="url(#seq2-arrow-solid)" />
              <text x="485" y="342" fontSize="10" fill="#0F172A">8. Lấy danh sách Registration + Role (roleId) của từng User</text>

              <line x1="847" y1="375" x2="471" y2="375" stroke="#475569" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#seq2-arrow-return)" />
              <text x="485" y="369" fontSize="10" fill="#475569">9. Trả về danh sách đơn &amp; thông tin vai trò người mượn</text>

              <line x1="471" y1="400" x2="657" y2="400" stroke="#D97706" strokeWidth="1.6" markerEnd="url(#seq2-arrow-solid)" />
              <text x="480" y="394" fontSize="10.5" fontWeight="700" fill="#B45309">10. sortRegistrationsByPriority()</text>

              {/* ALT Fragment inside PriorityScheduler */}
              <rect x="490" y="420" width="560" height="190" rx="6" fill="#FFFBEB" fillOpacity="0.45" stroke="#B45309" strokeWidth="1.5" />
              <path d="M 490 420 L 555 420 L 565 436 L 555 444 L 490 444 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="1.2" />
              <text x="502" y="436" fontSize="10.5" fontWeight="800" fill="#78350F">loop / alt</text>
              <text x="572" y="436" fontSize="10.5" fontWeight="700" fill="#78350F">[So sánh từng cặp đơn (A, B) theo Vai trò &amp; Thời gian]</text>

              {/* Case 1: Giáo viên vs Học sinh */}
              <text x="508" y="464" fontSize="10.5" fontWeight="700" fill="#1D4ED8">Trường hợp 1 [A là Giáo viên (roleId &le; 3) và B là Học sinh (roleId = 4)]:</text>
              <text x="520" y="480" fontSize="10" fill="#1E293B">&rarr; Xếp Giáo viên (A) HIỆN LÊN TRƯỚC Học sinh (B) bất kể thời gian gửi.</text>

              <line x1="490" y1="494" x2="1050" y2="494" stroke="#D97706" strokeWidth="1" strokeDasharray="4,4" />

              {/* Case 2: Giáo viên vs Giáo viên */}
              <text x="508" y="514" fontSize="10.5" fontWeight="700" fill="#1D4ED8">Trường hợp 2 [Cả A và B đều là Giáo viên]:</text>
              <text x="520" y="530" fontSize="10" fill="#1E293B">&rarr; Xếp theo Mức ưu tiên (Cao &gt; Trung bình &gt; Thấp), nếu bằng xếp theo createdTimestamp ASC.</text>

              <line x1="490" y1="544" x2="1050" y2="544" stroke="#D97706" strokeWidth="1" strokeDasharray="4,4" />

              {/* Case 3: Học sinh vs Học sinh */}
              <text x="508" y="564" fontSize="10.5" fontWeight="700" fill="#059669">Trường hợp 3 [Cả A và B đều là Học sinh / Sinh viên]:</text>
              <text x="520" y="582" fontSize="10.5" fontWeight="600" fill="#065F46">&rarr; Sắp xếp theo THỜI GIAN (createdTimestamp ASC): Học sinh đăng ký sớm hơn đứng trước!</text>

              {/* Return sorted list */}
              <line x1="657" y1="635" x2="473" y2="635" stroke="#475569" strokeWidth="1.4" strokeDasharray="4,3" markerEnd="url(#seq2-arrow-return)" />
              <text x="480" y="629" fontSize="10" fontWeight="600" fill="#0F172A">11. Danh sách đã xếp hạng (#1 GV -&gt; ... -&gt; HS theo thời gian)</text>

              <line x1="473" y1="668" x2="1012" y2="668" stroke="#7C3AED" strokeWidth="1.6" strokeDasharray="4,3" markerEnd="url(#seq2-arrow-return)" />
              <text x="530" y="661" fontSize="10.5" fontWeight="700" fill="#5B21B6">12. Hiển thị hàng đợi ưu tiên &amp; Quản lý nhấn Duyệt đơn ưu tiên cao nhất</text>
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};
