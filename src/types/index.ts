export interface Role {
  roleId: number;
  roleName: string;
  priorityWeight?: number; // Trọng số ưu tiên theo vai trò (Giáo viên > Sinh viên)
}

export interface User {
  userId: string;       // e.g. nvadmin, ttb, lvc, ptd, hte
  fullName: string;
  email: string;
  phoneNumber?: string;
  password?: string;
  roleId: number;       // 1: Quản trị viên, 2: Quản lý, 3: Giảng viên, 4: Sinh viên
  status: 'Hoạt động' | 'Ngừng hoạt động';
}

export interface Room {
  roomId: string;       // e.g. P.101, P.102
  roomName: string;     // e.g. Phòng 101
  roomType: string;     // e.g. Phòng học, Phòng máy, Hội trường, Phòng họp, Phòng thực hành
  capacity: number;     // e.g. 50
  location: string;     // e.g. Tầng 1 - Tòa A
  floor?: string;       // e.g. Tầng 1, Tầng 2, Tầng 3
  building?: string;    // e.g. Tòa A, Tòa B, Tòa C
  status: 'Trống' | 'Đang sử dụng' | 'Bảo trì' | 'Ngừng hoạt động';
  isFixed?: boolean;    // Phòng học cố định (gắn cố định cho lớp/khoa theo TKB)
  fixedClass?: string;  // Tên lớp / đơn vị sử dụng cố định (vd: Lớp KTPM-K21)
  fixedNote?: string;   // Ghi chú lịch cố định
  image?: string;
  facilities?: string[];
}

export interface FixedSchedule {
  fixedId: string;      // PK - Mã lịch cố định (e.g. CD001)
  roomId: string;       // FK -> Room
  className: string;    // Lớp / Đơn vị sử dụng cố định
  subject: string;      // Môn học / Hoạt động cố định
  teacherId: string;    // FK -> User (Giảng viên phụ trách)
  dayOfWeek: number;    // 1 = Thứ 2, 2 = Thứ 3, ..., 6 = Thứ 7, 7 = Chủ Nhật
  startTime: string;    // HH:mm (e.g. 07:30)
  endTime: string;      // HH:mm (e.g. 11:30)
  startDate: string;    // YYYY-MM-DD (Ngày bắt đầu áp dụng)
  endDate: string;      // YYYY-MM-DD (Ngày kết thúc áp dụng)
  status: 'Đang áp dụng' | 'Tạm ngưng';
}

export type PriorityLevel = 'Cao' | 'Trung bình' | 'Thấp';

export interface Registration {
  registrationId: string;   // Mã đơn đăng ký (e.g. DK001)
  userId: string;           // Mã tài khoản đăng ký (e.g. nvadmin)
  roomId: string;           // Mã phòng đăng ký (e.g. P.101)
  registrationDate: string; // Ngày tạo đơn đăng ký (YYYY-MM-DD)
  createdTimestamp?: string;// Thời điểm tạo đơn chi tiết (YYYY-MM-DDTHH:mm:ss) để sắp xếp theo thời gian
  usageDate: string;        // Ngày sử dụng phòng (YYYY-MM-DD)
  startTime: string;        // Thời gian bắt đầu (HH:mm) - 07:00 đến 21:00
  endTime: string;          // Thời gian kết thúc (HH:mm) - 07:00 đến 21:00
  purpose: string;          // Mục đích sử dụng phòng
  participantCount: number; // Số lượng người tham gia
  priorityLevel?: PriorityLevel; // Mức độ ưu tiên (Cao | Trung bình | Thấp)
  isFixedBooking?: boolean; // Đăng ký dạng phòng cố định
  status: 'Chờ duyệt' | 'Đã duyệt' | 'Từ chối';
  notes?: string;
  rejectReason?: string;
  reviewedBy?: string;
  reviewedDate?: string;
  createdAt?: string;       // Alias for registrationDate
  participants?: number;    // Alias for participantCount
}

export interface Schedule {
  scheduleId: string;       // e.g. LICH001
  roomId: string;
  registrationId: string;
  date: string;             // YYYY-MM-DD
  startTime: string;        // HH:mm
  endTime: string;          // HH:mm
}

export interface TimeSlotUsage {
  id: string;
  roomId: string;
  date: string;
  startTime: string;
  endTime: string;
  source: 'fixed' | 'approved' | 'pending';
  title: string;
  actorName: string;
  actorId: string;
  actorRoleId: number;
  priorityLevel?: PriorityLevel;
  className?: string;
  registrationId?: string;
  fixedId?: string;
}

export interface FreeTimeSlot {
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

export interface ReportItem {
  reportId: string;       // Varchar(12), PK - Mã báo cáo (e.g. BC001)
  reportType: string;     // Varchar(30) - Loại báo cáo
  createdDate: string;    // Date - Ngày tạo báo cáo (YYYY-MM-DD)
  createdBy: string;      // Varchar(12), FK - Mã tài khoản tạo báo cáo (e.g. nvadmin)
  summary?: string;
  dataSnapshot?: {
    fromDate?: string;
    toDate?: string;
    roomId?: string;
    totalCount: number;
    approvedCount: number;
    rejectedCount: number;
    pendingCount: number;
    approvedRate: number;
  };
}

export interface NotificationItem {
  notificationId: string;
  userId: string;
  title: string;
  content: string;
  createdDate: string;
  status: 'Chưa đọc' | 'Đã đọc';
  relatedRegistrationId?: string;
}

export interface OperationLog {
  logId: string;
  targetType: 'Phòng học' | 'Tài khoản' | 'Đơn đăng ký';
  action: 'Thêm mới' | 'Cập nhật' | 'Đổi trạng thái' | 'Phê duyệt' | 'Từ chối' | 'Xóa';
  targetId: string;
  description: string;
  performedBy: string;
  performedDate: string;
}
