import {
  Role,
  User,
  Room,
  Registration,
  Schedule,
  FixedSchedule,
  NotificationItem,
  ReportItem,
  OperationLog,
  TimeSlotUsage,
  FreeTimeSlot,
  PriorityLevel,
} from '../types';

export const ROLES: Role[] = [
  { roleId: 1, roleName: 'Quản trị viên', priorityWeight: 90 },
  { roleId: 2, roleName: 'Quản lý phòng', priorityWeight: 90 },
  { roleId: 3, roleName: 'Giảng viên', priorityWeight: 100 },
  { roleId: 4, roleName: 'Sinh viên', priorityWeight: 10 },
];

export const INITIAL_USERS: User[] = [
  {
    userId: 'nvadmin',
    fullName: 'Nguyễn Văn A',
    email: 'nvadmin@school.edu.vn',
    phoneNumber: '0912345678',
    password: 'password123',
    roleId: 1,
    status: 'Hoạt động',
  },
  {
    userId: 'ttb',
    fullName: 'Trần Thị B',
    email: 'ttb@school.edu.vn',
    phoneNumber: '0923456789',
    password: 'password123',
    roleId: 2,
    status: 'Hoạt động',
  },
  {
    userId: 'lvc',
    fullName: 'Lê Văn C',
    email: 'lvc@school.edu.vn',
    phoneNumber: '0934567890',
    password: 'password123',
    roleId: 3,
    status: 'Hoạt động',
  },
  {
    userId: 'ptd',
    fullName: 'Phạm Thị D',
    email: 'ptd@school.edu.vn',
    phoneNumber: '0945678901',
    password: 'password123',
    roleId: 2,
    status: 'Hoạt động',
  },
  {
    userId: 'hte',
    fullName: 'Hoàng Thị E',
    email: 'hte@school.edu.vn',
    phoneNumber: '0956789012',
    password: 'password123',
    roleId: 3,
    status: 'Hoạt động',
  },
  {
    userId: 'sv01',
    fullName: 'Trần Văn Nam',
    email: 'svnam@school.edu.vn',
    phoneNumber: '0967890123',
    password: 'password123',
    roleId: 4,
    status: 'Hoạt động',
  },
  {
    userId: 'sv02',
    fullName: 'Nguyễn Minh Tuấn',
    email: 'svtuan@school.edu.vn',
    phoneNumber: '0978901234',
    password: 'password123',
    roleId: 4,
    status: 'Hoạt động',
  },
];

export const INITIAL_ROOMS: Room[] = [
  {
    roomId: 'P.101',
    roomName: 'Phòng 101',
    roomType: 'Phòng học',
    capacity: 50,
    location: 'Tầng 1 - Tòa A',
    floor: 'Tầng 1',
    building: 'Tòa A',
    status: 'Trống',
    isFixed: false,
    image: '/src/assets/images/modern_classroom_interior_1793116480493.jpg',
    facilities: ['Máy chiếu', 'Điều hòa', 'Âm thanh', 'Bảng trượt'],
  },
  {
    roomId: 'P.102',
    roomName: 'Phòng 102',
    roomType: 'Phòng học',
    capacity: 40,
    location: 'Tầng 1 - Tòa A',
    floor: 'Tầng 1',
    building: 'Tòa A',
    status: 'Đang sử dụng',
    isFixed: true,
    fixedClass: 'Lớp KTPM-K21',
    fixedNote: 'Phòng học cố định sáng Thứ 2, Thứ 4, Thứ 6 (07:30 - 11:30). Các khung giờ khác có thể mượn bình thường.',
    image: '/src/assets/images/modern_classroom_interior_1793116480493.jpg',
    facilities: ['Máy chiếu', 'Điều hòa', 'Wifi tốc độ cao'],
  },
  {
    roomId: 'P.103',
    roomName: 'Phòng 103',
    roomType: 'Phòng máy',
    capacity: 30,
    location: 'Tầng 1 - Tòa A',
    floor: 'Tầng 1',
    building: 'Tòa A',
    status: 'Trống',
    image: '/src/assets/images/computer_lab_interior_1793116481566.jpg',
    facilities: ['30 Máy tính', 'Máy chủ LAN', 'Máy in', 'Điều hòa'],
  },
  {
    roomId: 'P.201',
    roomName: 'Phòng 201',
    roomType: 'Hội trường',
    capacity: 60,
    location: 'Tầng 2 - Tòa B',
    floor: 'Tầng 2',
    building: 'Tòa B',
    status: 'Trống',
    image: '/src/assets/images/modern_classroom_interior_1793116480493.jpg',
    facilities: ['Màn hình LED', 'Hệ thống âm thanh hội thảo', 'Micro không dây'],
  },
  {
    roomId: 'P.202',
    roomName: 'Phòng 202',
    roomType: 'Phòng họp',
    capacity: 45,
    location: 'Tầng 2 - Tòa B',
    floor: 'Tầng 2',
    building: 'Tòa B',
    status: 'Đang sử dụng',
    image: '/src/assets/images/modern_classroom_interior_1793116480493.jpg',
    facilities: ['Bàn tròn thảo luận', 'Smart TV 75 inch', 'Điều hòa'],
  },
  {
    roomId: 'P.203',
    roomName: 'Phòng 203',
    roomType: 'Phòng thực hành',
    capacity: 35,
    location: 'Tầng 2 - Tòa B',
    floor: 'Tầng 2',
    building: 'Tòa B',
    status: 'Trống',
    isFixed: true,
    fixedClass: 'Lớp HTTT-K22',
    fixedNote: 'Phòng thực hành cố định chiều Thứ 3, Thứ 5 (13:30 - 16:30). Ngoài giờ trên có thể đăng ký sử dụng.',
    image: '/src/assets/images/computer_lab_interior_1793116481566.jpg',
    facilities: ['35 Máy tính Core i7', 'Phần mềm lập trình', 'Điều hòa kép'],
  },
  {
    roomId: 'P.301',
    roomName: 'Phòng 301',
    roomType: 'Phòng học',
    capacity: 80,
    location: 'Tầng 3 - Tòa C',
    floor: 'Tầng 3',
    building: 'Tòa C',
    status: 'Trống',
    image: '/src/assets/images/modern_classroom_interior_1793116480493.jpg',
    facilities: ['2 Máy chiếu', 'Micro cài áo', 'Bục giảng điện tử'],
  },
  {
    roomId: 'P.302',
    roomName: 'Phòng 302',
    roomType: 'Hội trường',
    capacity: 120,
    location: 'Tầng 3 - Tòa C',
    floor: 'Tầng 3',
    building: 'Tòa C',
    status: 'Trống',
    image: '/src/assets/images/modern_classroom_interior_1793116480493.jpg',
    facilities: ['Sân khấu mini', 'Âm thanh vòm', 'Máy chiếu công suất lớn'],
  },
];

// Helper for formatted today date
const todayStr = new Date().toISOString().split('T')[0];

export const INITIAL_REGISTRATIONS: Registration[] = [
  // --- Phòng 101: 10 đơn (8 đã duyệt, 1 từ chối, 1 chờ duyệt) ---
  {
    registrationId: 'DK001',
    userId: 'lvc',
    roomId: 'P.101',
    registrationDate: '2026-10-01',
    usageDate: '2026-10-02',
    startTime: '08:00',
    endTime: '10:00',
    purpose: 'Giảng dạy',
    participantCount: 45,
    status: 'Đã duyệt',
    notes: 'Tiết học Công nghệ Phần mềm',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-01',
  },
  {
    registrationId: 'DK002',
    userId: 'hte',
    roomId: 'P.101',
    registrationDate: '2026-10-04',
    usageDate: '2026-10-05',
    startTime: '08:00',
    endTime: '11:00',
    purpose: 'Giảng dạy',
    participantCount: 48,
    status: 'Đã duyệt',
    notes: 'Lớp Lập trình Web căn bản',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-04',
  },
  {
    registrationId: 'DK003',
    userId: 'sv01',
    roomId: 'P.101',
    registrationDate: '2026-10-07',
    usageDate: '2026-10-08',
    startTime: '13:00',
    endTime: '15:00',
    purpose: 'Học nhóm',
    participantCount: 40,
    status: 'Đã duyệt',
    notes: 'Học nhóm ôn thi học kỳ',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-07',
  },
  {
    registrationId: 'DK004',
    userId: 'lvc',
    roomId: 'P.101',
    registrationDate: '2026-10-10',
    usageDate: '2026-10-12',
    startTime: '09:00',
    endTime: '11:30',
    purpose: 'Giảng dạy',
    participantCount: 45,
    status: 'Đã duyệt',
    notes: 'Lớp Hệ cơ sở dữ liệu',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-10',
  },
  {
    registrationId: 'DK005',
    userId: 'hte',
    roomId: 'P.101',
    registrationDate: '2026-10-13',
    usageDate: '2026-10-15',
    startTime: '14:00',
    endTime: '16:30',
    purpose: 'Giảng dạy',
    participantCount: 42,
    status: 'Đã duyệt',
    notes: 'Lớp Cấu trúc dữ liệu',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-14',
  },
  {
    registrationId: 'DK006',
    userId: 'lvc',
    roomId: 'P.101',
    registrationDate: '2026-10-17',
    usageDate: '2026-10-19',
    startTime: '08:00',
    endTime: '10:00',
    purpose: 'Giảng dạy',
    participantCount: 45,
    status: 'Đã duyệt',
    notes: 'Lớp Nhập môn Trí tuệ nhân tạo',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-18',
  },
  {
    registrationId: 'DK007',
    userId: 'sv01',
    roomId: 'P.101',
    registrationDate: '2026-10-20',
    usageDate: '2026-10-22',
    startTime: '15:00',
    endTime: '17:00',
    purpose: 'Học nhóm',
    participantCount: 35,
    status: 'Đã duyệt',
    notes: 'Sinh hoạt câu lạc bộ Tin học',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-21',
  },
  {
    registrationId: 'DK008',
    userId: 'hte',
    roomId: 'P.101',
    registrationDate: '2026-10-24',
    usageDate: '2026-10-26',
    startTime: '08:00',
    endTime: '10:30',
    purpose: 'Giảng dạy',
    participantCount: 44,
    status: 'Đã duyệt',
    notes: 'Lớp Thiết kế đồ họa',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-25',
  },
  {
    registrationId: 'DK009',
    userId: 'sv01',
    roomId: 'P.101',
    registrationDate: '2026-10-26',
    usageDate: '2026-10-28',
    startTime: '10:00',
    endTime: '12:00',
    purpose: 'Học nhóm',
    participantCount: 50,
    status: 'Từ chối',
    notes: 'Buổi giao lưu sinh viên khóa mới',
    rejectReason: 'Phòng đã có lịch bảo dưỡng hệ thống âm thanh và điều hòa',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-27',
  },
  {
    registrationId: 'DK010',
    userId: 'lvc',
    roomId: 'P.101',
    registrationDate: '2026-10-28',
    usageDate: '2026-10-30',
    startTime: '14:00',
    endTime: '16:00',
    purpose: 'Giảng dạy',
    participantCount: 46,
    status: 'Chờ duyệt',
    notes: 'Lớp Bù môn Kiến trúc máy tính',
  },

  // --- Phòng 102: 7 đơn (5 đã duyệt, 1 từ chối, 1 chờ duyệt) ---
  {
    registrationId: 'DK011',
    userId: 'hte',
    roomId: 'P.102',
    registrationDate: '2026-10-01',
    usageDate: '2026-10-03',
    startTime: '08:00',
    endTime: '11:30',
    purpose: 'Giảng dạy',
    participantCount: 38,
    status: 'Đã duyệt',
    notes: 'Lớp Lập trình Web nâng cao',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-02',
  },
  {
    registrationId: 'DK012',
    userId: 'lvc',
    roomId: 'P.102',
    registrationDate: '2026-10-04',
    usageDate: '2026-10-06',
    startTime: '13:30',
    endTime: '16:00',
    purpose: 'Giảng dạy',
    participantCount: 35,
    status: 'Đã duyệt',
    notes: 'Lớp An toàn thông tin',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-05',
  },
  {
    registrationId: 'DK013',
    userId: 'sv01',
    roomId: 'P.102',
    registrationDate: '2026-10-08',
    usageDate: '2026-10-10',
    startTime: '08:30',
    endTime: '10:30',
    purpose: 'Học nhóm',
    participantCount: 30,
    status: 'Đã duyệt',
    notes: 'Thảo luận bài tập lớn nhóm 3',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-09',
  },
  {
    registrationId: 'DK014',
    userId: 'hte',
    roomId: 'P.102',
    registrationDate: '2026-10-14',
    usageDate: '2026-10-16',
    startTime: '09:00',
    endTime: '11:30',
    purpose: 'Giảng dạy',
    participantCount: 36,
    status: 'Đã duyệt',
    notes: 'Lớp Phân tích thiết kế hệ thống',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-15',
  },
  {
    registrationId: 'DK015',
    userId: 'lvc',
    roomId: 'P.102',
    registrationDate: '2026-10-18',
    usageDate: '2026-10-20',
    startTime: '14:00',
    endTime: '16:30',
    purpose: 'Giảng dạy',
    participantCount: 38,
    status: 'Đã duyệt',
    notes: 'Lớp Lập trình Di động',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-19',
  },
  {
    registrationId: 'DK016',
    userId: 'sv01',
    roomId: 'P.102',
    registrationDate: '2026-10-22',
    usageDate: '2026-10-24',
    startTime: '10:00',
    endTime: '12:00',
    purpose: 'Học nhóm',
    participantCount: 40,
    status: 'Từ chối',
    notes: 'Tập thuyết trình cuối kỳ',
    rejectReason: 'Trùng lịch kiểm tra định kỳ của Phòng Quản lý Đào tạo',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-23',
  },
  {
    registrationId: 'DK017',
    userId: 'hte',
    roomId: 'P.102',
    registrationDate: '2026-10-27',
    usageDate: '2026-10-29',
    startTime: '08:00',
    endTime: '11:00',
    purpose: 'Giảng dạy',
    participantCount: 35,
    status: 'Chờ duyệt',
    notes: 'Lớp Ôn tập cuối khóa',
  },

  // --- Phòng 103: 6 đơn (4 đã duyệt, 1 từ chối, 1 chờ duyệt) ---
  {
    registrationId: 'DK018',
    userId: 'lvc',
    roomId: 'P.103',
    registrationDate: '2026-10-02',
    usageDate: '2026-10-04',
    startTime: '13:00',
    endTime: '16:00',
    purpose: 'Tập huấn',
    participantCount: 28,
    status: 'Đã duyệt',
    notes: 'Tập huấn giáo viên về hệ thống số',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-03',
  },
  {
    registrationId: 'DK019',
    userId: 'hte',
    roomId: 'P.103',
    registrationDate: '2026-10-07',
    usageDate: '2026-10-09',
    startTime: '08:00',
    endTime: '11:00',
    purpose: 'Thực hành',
    participantCount: 30,
    status: 'Đã duyệt',
    notes: 'Thực hành Lập trình C++',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-08',
  },
  {
    registrationId: 'DK020',
    userId: 'sv01',
    roomId: 'P.103',
    registrationDate: '2026-10-12',
    usageDate: '2026-10-14',
    startTime: '14:00',
    endTime: '17:00',
    purpose: 'Học nhóm',
    participantCount: 25,
    status: 'Đã duyệt',
    notes: 'Thực hành mô phỏng mạng máy tính',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-13',
  },
  {
    registrationId: 'DK021',
    userId: 'lvc',
    roomId: 'P.103',
    registrationDate: '2026-10-19',
    usageDate: '2026-10-21',
    startTime: '08:30',
    endTime: '11:30',
    purpose: 'Tập huấn',
    participantCount: 29,
    status: 'Đã duyệt',
    notes: 'Tập huấn triển khai ứng dụng đám mây',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-20',
  },
  {
    registrationId: 'DK022',
    userId: 'sv01',
    roomId: 'P.103',
    registrationDate: '2026-10-23',
    usageDate: '2026-10-25',
    startTime: '18:00',
    endTime: '20:00',
    purpose: 'Học nhóm',
    participantCount: 26,
    status: 'Từ chối',
    notes: 'Học nhóm thực hành buổi tối',
    rejectReason: 'Phòng máy khóa bảo dưỡng mạng nội bộ và quét virus',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-24',
  },
  {
    registrationId: 'DK023',
    userId: 'hte',
    roomId: 'P.103',
    registrationDate: '2026-10-29',
    usageDate: '2026-10-31',
    startTime: '09:00',
    endTime: '11:30',
    purpose: 'Thực hành',
    participantCount: 28,
    status: 'Chờ duyệt',
    notes: 'Thực hành Cơ sở dữ liệu phân tán',
  },

  // --- Phòng 201: 10 đơn (7 đã duyệt, 1 từ chối, 2 chờ duyệt) ---
  {
    registrationId: 'DK024',
    userId: 'ptd',
    roomId: 'P.201',
    registrationDate: '2026-09-29',
    usageDate: '2026-10-01',
    startTime: '08:00',
    endTime: '11:00',
    purpose: 'Hội thảo',
    participantCount: 55,
    status: 'Đã duyệt',
    notes: 'Hội thảo Nghiên cứu khoa học sinh viên',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-09-30',
  },
  {
    registrationId: 'DK025',
    userId: 'ttb',
    roomId: 'P.201',
    registrationDate: '2026-10-03',
    usageDate: '2026-10-05',
    startTime: '13:30',
    endTime: '16:30',
    purpose: 'Hội thảo',
    participantCount: 58,
    status: 'Đã duyệt',
    notes: 'Tọa đàm Gặp gỡ doanh nghiệp công nghệ',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-04',
  },
  {
    registrationId: 'DK026',
    userId: 'lvc',
    roomId: 'P.201',
    registrationDate: '2026-10-06',
    usageDate: '2026-10-08',
    startTime: '08:00',
    endTime: '11:30',
    purpose: 'Tập huấn',
    participantCount: 60,
    status: 'Đã duyệt',
    notes: 'Tập huấn Đổi mới phương pháp giảng dạy',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-07',
  },
  {
    registrationId: 'DK027',
    userId: 'hte',
    roomId: 'P.201',
    registrationDate: '2026-10-10',
    usageDate: '2026-10-12',
    startTime: '13:00',
    endTime: '16:00',
    purpose: 'Hội thảo',
    participantCount: 50,
    status: 'Đã duyệt',
    notes: 'Hội thảo Khởi nghiệp đổi mới sáng tạo',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-11',
  },
  {
    registrationId: 'DK028',
    userId: 'ptd',
    roomId: 'P.201',
    registrationDate: '2026-10-13',
    usageDate: '2026-10-15',
    startTime: '08:30',
    endTime: '11:30',
    purpose: 'Hội thảo',
    participantCount: 55,
    status: 'Đã duyệt',
    notes: 'Hội thảo Chuyển đổi số trong giáo dục đại học',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-14',
  },
  {
    registrationId: 'DK029',
    userId: 'lvc',
    roomId: 'P.201',
    registrationDate: '2026-10-16',
    usageDate: '2026-10-18',
    startTime: '14:00',
    endTime: '17:00',
    purpose: 'Tập huấn',
    participantCount: 52,
    status: 'Đã duyệt',
    notes: 'Tập huấn Cán bộ Đoàn Hội trường',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-17',
  },
  {
    registrationId: 'DK030',
    userId: 'ttb',
    roomId: 'P.201',
    registrationDate: '2026-10-20',
    usageDate: '2026-10-22',
    startTime: '08:00',
    endTime: '11:00',
    purpose: 'Hội thảo',
    participantCount: 57,
    status: 'Đã duyệt',
    notes: 'Hội thảo Định hướng nghề nghiệp IT',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-21',
  },
  {
    registrationId: 'DK031',
    userId: 'sv01',
    roomId: 'P.201',
    registrationDate: '2026-10-24',
    usageDate: '2026-10-26',
    startTime: '18:00',
    endTime: '21:00',
    purpose: 'Hội nghị SV',
    participantCount: 50,
    status: 'Từ chối',
    notes: 'Liên hoan văn nghệ khoa tự phát',
    rejectReason: 'Hội trường không mở cửa sau 18:00 cho hoạt động tự phát',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-25',
  },
  {
    registrationId: 'DK032',
    userId: 'hte',
    roomId: 'P.201',
    registrationDate: '2026-10-27',
    usageDate: '2026-10-29',
    startTime: '13:30',
    endTime: '16:00',
    purpose: 'Hội thảo',
    participantCount: 54,
    status: 'Chờ duyệt',
    notes: 'Hội thảo Kỹ năng phỏng vấn tuyển dụng',
  },
  {
    registrationId: 'DK033',
    userId: 'lvc',
    roomId: 'P.201',
    registrationDate: '2026-10-29',
    usageDate: '2026-10-31',
    startTime: '08:30',
    endTime: '11:30',
    purpose: 'Tập huấn',
    participantCount: 50,
    status: 'Chờ duyệt',
    notes: 'Tập huấn Kỹ năng nghiên cứu khoa học',
  },

  // --- Phòng 202: 8 đơn (6 đã duyệt, 1 từ chối, 1 chờ duyệt) ---
  {
    registrationId: 'DK034',
    userId: 'ttb',
    roomId: 'P.202',
    registrationDate: '2026-10-01',
    usageDate: '2026-10-02',
    startTime: '12:00',
    endTime: '15:00',
    purpose: 'Họp nhóm',
    participantCount: 30,
    status: 'Đã duyệt',
    notes: 'Họp chuẩn bị hội thao trường',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-01',
  },
  {
    registrationId: 'DK035',
    userId: 'ptd',
    roomId: 'P.202',
    registrationDate: '2026-10-04',
    usageDate: '2026-10-06',
    startTime: '09:00',
    endTime: '11:30',
    purpose: 'Họp khoa',
    participantCount: 35,
    status: 'Đã duyệt',
    notes: 'Họp giao ban định kỳ tháng 10',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-05',
  },
  {
    registrationId: 'DK036',
    userId: 'lvc',
    roomId: 'P.202',
    registrationDate: '2026-10-09',
    usageDate: '2026-10-11',
    startTime: '14:00',
    endTime: '16:30',
    purpose: 'Họp chuyên môn',
    participantCount: 28,
    status: 'Đã duyệt',
    notes: 'Họp thẩm định đề tài NCKH',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-10',
  },
  {
    registrationId: 'DK037',
    userId: 'hte',
    roomId: 'P.202',
    registrationDate: '2026-10-14',
    usageDate: '2026-10-16',
    startTime: '09:00',
    endTime: '11:30',
    purpose: 'Họp nhóm',
    participantCount: 32,
    status: 'Đã duyệt',
    notes: 'Họp ban chủ nhiệm bộ môn',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-15',
  },
  {
    registrationId: 'DK038',
    userId: 'ttb',
    roomId: 'P.202',
    registrationDate: '2026-10-18',
    usageDate: '2026-10-20',
    startTime: '13:30',
    endTime: '15:30',
    purpose: 'Họp khoa',
    participantCount: 40,
    status: 'Đã duyệt',
    notes: 'Họp phân công coi thi học kỳ I',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-19',
  },
  {
    registrationId: 'DK039',
    userId: 'ptd',
    roomId: 'P.202',
    registrationDate: '2026-10-21',
    usageDate: '2026-10-23',
    startTime: '08:30',
    endTime: '10:30',
    purpose: 'Họp chuyên môn',
    participantCount: 35,
    status: 'Đã duyệt',
    notes: 'Họp rà soát chương trình đào tạo',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-22',
  },
  {
    registrationId: 'DK040',
    userId: 'sv01',
    roomId: 'P.202',
    registrationDate: '2026-10-25',
    usageDate: '2026-10-27',
    startTime: '14:00',
    endTime: '16:00',
    purpose: 'Học nhóm',
    participantCount: 42,
    status: 'Từ chối',
    notes: 'Học nhóm ôn thi',
    rejectReason: 'Phòng họp ưu tiên các cuộc họp hội đồng khoa và ban giám hiệu',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-26',
  },
  {
    registrationId: 'DK041',
    userId: 'lvc',
    roomId: 'P.202',
    registrationDate: '2026-10-28',
    usageDate: '2026-10-30',
    startTime: '09:00',
    endTime: '11:00',
    purpose: 'Họp nhóm',
    participantCount: 30,
    status: 'Chờ duyệt',
    notes: 'Họp tổng kết tuần cuối tháng 10',
  },

  // --- Phòng 203: 6 đơn (5 đã duyệt, 1 từ chối, 0 chờ duyệt) ---
  {
    registrationId: 'DK042',
    userId: 'sv01',
    roomId: 'P.203',
    registrationDate: '2026-10-02',
    usageDate: '2026-10-04',
    startTime: '13:30',
    endTime: '16:30',
    purpose: 'Học nhóm',
    participantCount: 15,
    status: 'Đã duyệt',
    notes: 'Ôn tập đồ án tốt nghiệp',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-03',
  },
  {
    registrationId: 'DK043',
    userId: 'hte',
    roomId: 'P.203',
    registrationDate: '2026-10-07',
    usageDate: '2026-10-09',
    startTime: '08:00',
    endTime: '11:00',
    purpose: 'Thực hành',
    participantCount: 30,
    status: 'Đã duyệt',
    notes: 'Thực hành Vi điều khiển',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-08',
  },
  {
    registrationId: 'DK044',
    userId: 'lvc',
    roomId: 'P.203',
    registrationDate: '2026-10-11',
    usageDate: '2026-10-13',
    startTime: '14:00',
    endTime: '17:00',
    purpose: 'Thực hành',
    participantCount: 25,
    status: 'Đã duyệt',
    notes: 'Thực hành Lập trình Hệ thống',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-10-12',
  },
  {
    registrationId: 'DK045',
    userId: 'sv01',
    roomId: 'P.203',
    registrationDate: '2026-10-15',
    usageDate: '2026-10-17',
    startTime: '09:00',
    endTime: '11:30',
    purpose: 'Học nhóm',
    participantCount: 20,
    status: 'Đã duyệt',
    notes: 'Lắp ráp mô hình đồ án IoT',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-16',
  },
  {
    registrationId: 'DK046',
    userId: 'hte',
    roomId: 'P.203',
    registrationDate: '2026-10-22',
    usageDate: '2026-10-24',
    startTime: '13:30',
    endTime: '16:00',
    purpose: 'Thực hành',
    participantCount: 28,
    status: 'Đã duyệt',
    notes: 'Thực hành Lập trình Nhúng',
    reviewedBy: 'ttb',
    reviewedDate: '2026-10-23',
  },
  {
    registrationId: 'DK047',
    userId: 'sv01',
    roomId: 'P.203',
    registrationDate: '2026-10-26',
    usageDate: '2026-10-28',
    startTime: '15:00',
    endTime: '17:00',
    purpose: 'Học nhóm',
    participantCount: 22,
    status: 'Từ chối',
    notes: 'Ôn tập kiểm tra giữa kỳ',
    rejectReason: 'Trùng lịch thực hành đột xuất của Bộ môn Mạng máy tính',
    reviewedBy: 'ptd',
    reviewedDate: '2026-10-27',
  },

  // --- Phòng 301: 1 đơn (0 đã duyệt, 0 từ chối, 1 chờ duyệt) ---
  {
    registrationId: 'DK048',
    userId: 'lvc',
    roomId: 'P.301',
    registrationDate: '2026-10-12',
    usageDate: '2026-10-14',
    startTime: '13:00',
    endTime: '15:00',
    purpose: 'Tập huấn',
    participantCount: 60,
    status: 'Chờ duyệt',
    notes: 'Chuyên đề Công nghệ mới và Trí tuệ nhân tạo',
    priorityLevel: 'Trung bình',
    createdTimestamp: '2026-10-28T09:30:00',
  },

  // --- Tuần hiện tại Tháng 11/2026 (Phục vụ demo TKB tuần & Độ ưu tiên Giáo viên > Học sinh theo thời gian) ---
  {
    registrationId: 'DK049',
    userId: 'lvc',
    roomId: 'P.101',
    registrationDate: '2026-11-10',
    createdTimestamp: '2026-11-10T08:00:00',
    usageDate: '2026-11-16',
    startTime: '08:00',
    endTime: '10:30',
    purpose: 'Giảng dạy',
    participantCount: 45,
    priorityLevel: 'Cao',
    status: 'Đã duyệt',
    notes: 'Lớp Kiến trúc Phần mềm - Tuần 11',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-11-10',
  },
  {
    registrationId: 'DK050',
    userId: 'hte',
    roomId: 'P.201',
    registrationDate: '2026-11-11',
    createdTimestamp: '2026-11-11T09:15:00',
    usageDate: '2026-11-17',
    startTime: '09:00',
    endTime: '11:30',
    purpose: 'Hội thảo',
    participantCount: 55,
    priorityLevel: 'Cao',
    status: 'Đã duyệt',
    notes: 'Seminar Khoa học Dữ liệu',
    reviewedBy: 'ttb',
    reviewedDate: '2026-11-11',
  },
  {
    registrationId: 'DK051',
    userId: 'sv01',
    roomId: 'P.101',
    registrationDate: '2026-11-12',
    createdTimestamp: '2026-11-12T14:20:00',
    usageDate: '2026-11-18',
    startTime: '14:00',
    endTime: '16:30',
    purpose: 'Học nhóm',
    participantCount: 20,
    priorityLevel: 'Trung bình',
    status: 'Đã duyệt',
    notes: 'Ôn tập đồ án giữa kỳ',
    reviewedBy: 'ptd',
    reviewedDate: '2026-11-12',
  },
  {
    registrationId: 'DK052',
    userId: 'lvc',
    roomId: 'P.103',
    registrationDate: '2026-11-13',
    createdTimestamp: '2026-11-13T10:00:00',
    usageDate: '2026-11-19',
    startTime: '08:00',
    endTime: '11:00',
    purpose: 'Giảng dạy',
    participantCount: 30,
    priorityLevel: 'Cao',
    status: 'Đã duyệt',
    notes: 'Thực hành Mạng máy tính',
    reviewedBy: 'nvadmin',
    reviewedDate: '2026-11-13',
  },
  // Các đơn CHỜ DUYỆT để kiểm chứng độ ưu tiên: Học sinh gửi trước nhưng Giáo viên gửi sau vẫn xếp TRƯỚC; 2 Học sinh thì xếp theo thời gian!
  {
    registrationId: 'DK053',
    userId: 'sv02',
    roomId: 'P.101',
    registrationDate: '2026-11-13',
    createdTimestamp: '2026-11-13T15:40:00',
    usageDate: '2026-11-20',
    startTime: '13:30',
    endTime: '15:30',
    purpose: 'Sinh hoạt CLB',
    participantCount: 25,
    priorityLevel: 'Thấp',
    status: 'Chờ duyệt',
    notes: 'Sinh hoạt CLB Lập trình (SV gửi lúc 15:40 ngày 13/11)',
  },
  {
    registrationId: 'DK054',
    userId: 'sv01',
    roomId: 'P.101',
    registrationDate: '2026-11-13',
    createdTimestamp: '2026-11-13T09:10:00',
    usageDate: '2026-11-20',
    startTime: '13:30',
    endTime: '15:30',
    purpose: 'Học nhóm',
    participantCount: 18,
    priorityLevel: 'Trung bình',
    status: 'Chờ duyệt',
    notes: 'Nhóm SV làm đồ án môn học (SV gửi sớm hơn lúc 09:10 ngày 13/11)',
  },
  {
    registrationId: 'DK055',
    userId: 'hte',
    roomId: 'P.101',
    registrationDate: '2026-11-14',
    createdTimestamp: '2026-11-14T07:45:00',
    usageDate: '2026-11-20',
    startTime: '13:30',
    endTime: '15:30',
    purpose: 'Giảng dạy',
    participantCount: 45,
    priorityLevel: 'Cao',
    status: 'Chờ duyệt',
    notes: 'Lớp bù Trí tuệ nhân tạo (Giáo viên - ưu tiên lên đầu)',
  },
  {
    registrationId: 'DK056',
    userId: 'lvc',
    roomId: 'P.301',
    registrationDate: '2026-11-14',
    createdTimestamp: '2026-11-14T08:30:00',
    usageDate: '2026-11-21',
    startTime: '08:30',
    endTime: '11:00',
    purpose: 'Tập huấn',
    participantCount: 50,
    priorityLevel: 'Trung bình',
    status: 'Chờ duyệt',
    notes: 'Tập huấn thi Olympic Tin học (Giáo viên)',
  },
];

// Lịch sử dụng chính thức (Schedule schema: scheduleId, roomId, registrationId, date, startTime, endTime)
export const INITIAL_SCHEDULES: Schedule[] = [
  // P.101 (8 schedules)
  { scheduleId: 'LICH001', roomId: 'P.101', registrationId: 'DK001', date: '2026-10-02', startTime: '08:00', endTime: '10:00' },
  { scheduleId: 'LICH002', roomId: 'P.101', registrationId: 'DK002', date: '2026-10-05', startTime: '08:00', endTime: '11:00' },
  { scheduleId: 'LICH003', roomId: 'P.101', registrationId: 'DK003', date: '2026-10-08', startTime: '13:00', endTime: '15:00' },
  { scheduleId: 'LICH004', roomId: 'P.101', registrationId: 'DK004', date: '2026-10-12', startTime: '09:00', endTime: '11:30' },
  { scheduleId: 'LICH005', roomId: 'P.101', registrationId: 'DK005', date: '2026-10-15', startTime: '14:00', endTime: '16:30' },
  { scheduleId: 'LICH006', roomId: 'P.101', registrationId: 'DK006', date: '2026-10-19', startTime: '08:00', endTime: '10:00' },
  { scheduleId: 'LICH007', roomId: 'P.101', registrationId: 'DK007', date: '2026-10-22', startTime: '15:00', endTime: '17:00' },
  { scheduleId: 'LICH008', roomId: 'P.101', registrationId: 'DK008', date: '2026-10-26', startTime: '08:00', endTime: '10:30' },

  // P.102 (5 schedules)
  { scheduleId: 'LICH009', roomId: 'P.102', registrationId: 'DK011', date: '2026-10-03', startTime: '08:00', endTime: '11:30' },
  { scheduleId: 'LICH010', roomId: 'P.102', registrationId: 'DK012', date: '2026-10-06', startTime: '13:30', endTime: '16:00' },
  { scheduleId: 'LICH011', roomId: 'P.102', registrationId: 'DK013', date: '2026-10-10', startTime: '08:30', endTime: '10:30' },
  { scheduleId: 'LICH012', roomId: 'P.102', registrationId: 'DK014', date: '2026-10-16', startTime: '09:00', endTime: '11:30' },
  { scheduleId: 'LICH013', roomId: 'P.102', registrationId: 'DK015', date: '2026-10-20', startTime: '14:00', endTime: '16:30' },

  // P.103 (4 schedules)
  { scheduleId: 'LICH014', roomId: 'P.103', registrationId: 'DK018', date: '2026-10-04', startTime: '13:00', endTime: '16:00' },
  { scheduleId: 'LICH015', roomId: 'P.103', registrationId: 'DK019', date: '2026-10-09', startTime: '08:00', endTime: '11:00' },
  { scheduleId: 'LICH016', roomId: 'P.103', registrationId: 'DK020', date: '2026-10-14', startTime: '14:00', endTime: '17:00' },
  { scheduleId: 'LICH017', roomId: 'P.103', registrationId: 'DK021', date: '2026-10-21', startTime: '08:30', endTime: '11:30' },

  // P.201 (7 schedules)
  { scheduleId: 'LICH018', roomId: 'P.201', registrationId: 'DK024', date: '2026-10-01', startTime: '08:00', endTime: '11:00' },
  { scheduleId: 'LICH019', roomId: 'P.201', registrationId: 'DK025', date: '2026-10-05', startTime: '13:30', endTime: '16:30' },
  { scheduleId: 'LICH020', roomId: 'P.201', registrationId: 'DK026', date: '2026-10-08', startTime: '08:00', endTime: '11:30' },
  { scheduleId: 'LICH021', roomId: 'P.201', registrationId: 'DK027', date: '2026-10-12', startTime: '13:00', endTime: '16:00' },
  { scheduleId: 'LICH022', roomId: 'P.201', registrationId: 'DK028', date: '2026-10-15', startTime: '08:30', endTime: '11:30' },
  { scheduleId: 'LICH023', roomId: 'P.201', registrationId: 'DK029', date: '2026-10-18', startTime: '14:00', endTime: '17:00' },
  { scheduleId: 'LICH024', roomId: 'P.201', registrationId: 'DK030', date: '2026-10-22', startTime: '08:00', endTime: '11:00' },

  // P.202 (6 schedules)
  { scheduleId: 'LICH025', roomId: 'P.202', registrationId: 'DK034', date: '2026-10-02', startTime: '12:00', endTime: '15:00' },
  { scheduleId: 'LICH026', roomId: 'P.202', registrationId: 'DK035', date: '2026-10-06', startTime: '09:00', endTime: '11:30' },
  { scheduleId: 'LICH027', roomId: 'P.202', registrationId: 'DK036', date: '2026-10-11', startTime: '14:00', endTime: '16:30' },
  { scheduleId: 'LICH028', roomId: 'P.202', registrationId: 'DK037', date: '2026-10-16', startTime: '09:00', endTime: '11:30' },
  { scheduleId: 'LICH029', roomId: 'P.202', registrationId: 'DK038', date: '2026-10-20', startTime: '13:30', endTime: '15:30' },
  { scheduleId: 'LICH030', roomId: 'P.202', registrationId: 'DK039', date: '2026-10-23', startTime: '08:30', endTime: '10:30' },

  // P.203 (5 schedules)
  { scheduleId: 'LICH031', roomId: 'P.203', registrationId: 'DK042', date: '2026-10-04', startTime: '13:30', endTime: '16:30' },
  { scheduleId: 'LICH032', roomId: 'P.203', registrationId: 'DK043', date: '2026-10-09', startTime: '08:00', endTime: '11:00' },
  { scheduleId: 'LICH033', roomId: 'P.203', registrationId: 'DK044', date: '2026-10-13', startTime: '14:00', endTime: '17:00' },
  { scheduleId: 'LICH034', roomId: 'P.203', registrationId: 'DK045', date: '2026-10-17', startTime: '09:00', endTime: '11:30' },
  { scheduleId: 'LICH035', roomId: 'P.203', registrationId: 'DK046', date: '2026-10-24', startTime: '13:30', endTime: '16:00' },

  // Tuần hiện tại Tháng 11/2026 (Lịch đã duyệt)
  { scheduleId: 'LICH036', roomId: 'P.101', registrationId: 'DK049', date: '2026-11-16', startTime: '08:00', endTime: '10:30' },
  { scheduleId: 'LICH037', roomId: 'P.201', registrationId: 'DK050', date: '2026-11-17', startTime: '09:00', endTime: '11:30' },
  { scheduleId: 'LICH038', roomId: 'P.101', registrationId: 'DK051', date: '2026-11-18', startTime: '14:00', endTime: '16:30' },
  { scheduleId: 'LICH039', roomId: 'P.103', registrationId: 'DK052', date: '2026-11-19', startTime: '08:00', endTime: '11:00' },
];

export const INITIAL_FIXED_SCHEDULES: FixedSchedule[] = [
  {
    fixedId: 'CD001',
    roomId: 'P.102',
    className: 'Lớp KTPM-K21',
    subject: 'Lập trình hướng đối tượng',
    teacherId: 'lvc',
    dayOfWeek: 1, // Thứ 2
    startTime: '07:30',
    endTime: '11:30',
    startDate: '2026-09-01',
    endDate: '2026-12-31',
    status: 'Đang áp dụng',
  },
  {
    fixedId: 'CD002',
    roomId: 'P.102',
    className: 'Lớp KTPM-K21',
    subject: 'Cơ sở dữ liệu phân tán',
    teacherId: 'hte',
    dayOfWeek: 3, // Thứ 4
    startTime: '07:30',
    endTime: '11:30',
    startDate: '2026-09-01',
    endDate: '2026-12-31',
    status: 'Đang áp dụng',
  },
  {
    fixedId: 'CD003',
    roomId: 'P.102',
    className: 'Lớp KTPM-K21',
    subject: 'Công nghệ phần mềm',
    teacherId: 'lvc',
    dayOfWeek: 5, // Thứ 6
    startTime: '07:30',
    endTime: '11:30',
    startDate: '2026-09-01',
    endDate: '2026-12-31',
    status: 'Đang áp dụng',
  },
  {
    fixedId: 'CD004',
    roomId: 'P.203',
    className: 'Lớp HTTT-K22',
    subject: 'Thực hành Hệ thống thông tin',
    teacherId: 'hte',
    dayOfWeek: 2, // Thứ 3
    startTime: '13:30',
    endTime: '16:30',
    startDate: '2026-09-01',
    endDate: '2026-12-31',
    status: 'Đang áp dụng',
  },
  {
    fixedId: 'CD005',
    roomId: 'P.203',
    className: 'Lớp HTTT-K22',
    subject: 'Phân tích thiết kế hệ thống',
    teacherId: 'lvc',
    dayOfWeek: 4, // Thứ 5
    startTime: '13:30',
    endTime: '16:30',
    startDate: '2026-09-01',
    endDate: '2026-12-31',
    status: 'Đang áp dụng',
  },
  {
    fixedId: 'CD006',
    roomId: 'P.102',
    className: 'Lớp KTPM-K21',
    subject: 'Sinh hoạt cố vấn học tập',
    teacherId: 'hte',
    dayOfWeek: 6, // Thứ 7
    startTime: '08:00',
    endTime: '10:00',
    startDate: '2026-09-01',
    endDate: '2026-12-31',
    status: 'Đang áp dụng',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    notificationId: 'TB001',
    userId: 'ttb',
    title: 'Đơn đăng ký P.202 của bạn đã được duyệt',
    content: 'Yêu cầu sử dụng phòng P.202 vào ngày ' + todayStr + ' từ 12:00 đến 15:00 đã được phê duyệt.',
    createdDate: todayStr,
    status: 'Đã đọc',
    relatedRegistrationId: 'DK002',
  },
  {
    notificationId: 'TB002',
    userId: 'ptd',
    title: 'Đơn đăng ký P.201 của bạn bị từ chối',
    content: 'Lý do: Trùng lịch bảo dưỡng thiết bị điện phòng 201 theo kế hoạch.',
    createdDate: todayStr,
    status: 'Chưa đọc',
    relatedRegistrationId: 'DK004',
  },
  {
    notificationId: 'TB003',
    userId: 'nvadmin',
    title: 'Hệ thống quản lý phòng học đã sẵn sàng',
    content: 'Cấu hình hệ thống và danh mục phòng học đã được cập nhật thành công.',
    createdDate: todayStr,
    status: 'Đã đọc',
  },
  {
    notificationId: 'TB004',
    userId: 'lvc',
    title: 'Đơn đăng ký P.301 của bạn đã được duyệt',
    content: 'Yêu cầu sử dụng phòng P.301 vào ngày ' + todayStr + ' từ 13:00 đến 15:00 (Chuyên đề AI) đã được duyệt.',
    createdDate: todayStr,
    status: 'Đã đọc',
    relatedRegistrationId: 'DK007',
  },
  {
    notificationId: 'TB005',
    userId: 'sv01',
    title: 'Đơn đăng ký P.203 của bạn đã được duyệt',
    content: 'Yêu cầu sử dụng phòng P.203 vào ngày ' + todayStr + ' từ 13:30 đến 16:30 (Ôn tập đồ án) đã được duyệt.',
    createdDate: todayStr,
    status: 'Đã đọc',
    relatedRegistrationId: 'DK006',
  },
];

export const INITIAL_REPORTS: ReportItem[] = [
  {
    reportId: 'BC001',
    reportType: 'Báo cáo tổng hợp tình hình sử dụng phòng',
    createdDate: todayStr,
    createdBy: 'nvadmin',
    summary: 'Báo cáo tổng hợp tình hình sử dụng phòng học toàn trường trong kỳ thống kê. Tổng số 48 lượt đăng ký, 35 đã duyệt (73%).',
    dataSnapshot: {
      fromDate: '2026-10-01',
      toDate: '2026-10-31',
      roomId: 'all',
      totalCount: 48,
      approvedCount: 35,
      rejectedCount: 6,
      pendingCount: 7,
      approvedRate: 73,
    },
  },
  {
    reportId: 'BC002',
    reportType: 'Báo cáo theo phòng học',
    createdDate: todayStr,
    createdBy: 'ttb',
    summary: 'Báo cáo chi tiết lượt đăng ký phòng học P.101 và P.202 phục vụ kỳ thi học phần.',
    dataSnapshot: {
      fromDate: '2026-10-01',
      toDate: '2026-10-31',
      roomId: 'P.101',
      totalCount: 10,
      approvedCount: 8,
      rejectedCount: 1,
      pendingCount: 1,
      approvedRate: 80,
    },
  },
];

export const INITIAL_OPERATION_LOGS: OperationLog[] = [
  // Thao tác phòng học (October 2026)
  {
    logId: 'LOG001',
    targetType: 'Phòng học',
    action: 'Thêm mới',
    targetId: 'P.302',
    description: 'Thêm mới Hội trường P.302 (Sức chứa 120 chỗ, Tầng 3 - Tòa C)',
    performedBy: 'nvadmin',
    performedDate: '2026-10-01',
  },
  {
    logId: 'LOG002',
    targetType: 'Phòng học',
    action: 'Cập nhật',
    targetId: 'P.101',
    description: 'Bảo trì hệ thống điều hòa và thay bóng đèn máy chiếu phòng P.101',
    performedBy: 'ttb',
    performedDate: '2026-10-03',
  },
  {
    logId: 'LOG003',
    targetType: 'Phòng học',
    action: 'Đổi trạng thái',
    targetId: 'P.102',
    description: 'Chuyển trạng thái phòng P.102 sang "Đang sử dụng" cho lớp học phần chuyên sâu',
    performedBy: 'ptd',
    performedDate: '2026-10-05',
  },
  {
    logId: 'LOG004',
    targetType: 'Phòng học',
    action: 'Cập nhật',
    targetId: 'P.103',
    description: 'Nâng cấp mạng LAN và kiểm tra 35 máy tính tại phòng máy P.103',
    performedBy: 'nvadmin',
    performedDate: '2026-10-08',
  },
  {
    logId: 'LOG005',
    targetType: 'Phòng học',
    action: 'Đổi trạng thái',
    targetId: 'P.201',
    description: 'Chuyển trạng thái phòng P.201 sang "Bảo trì" kiểm tra dàn âm thanh hội thảo',
    performedBy: 'ttb',
    performedDate: '2026-10-12',
  },
  {
    logId: 'LOG006',
    targetType: 'Phòng học',
    action: 'Đổi trạng thái',
    targetId: 'P.201',
    description: 'Hoàn tất bảo trì dàn âm thanh, chuyển phòng P.201 về trạng thái "Trống"',
    performedBy: 'ttb',
    performedDate: '2026-10-14',
  },
  {
    logId: 'LOG007',
    targetType: 'Phòng học',
    action: 'Cập nhật',
    targetId: 'P.202',
    description: 'Bổ sung thêm 10 micro không dây và 2 màn hình phụ cho Hội trường P.202',
    performedBy: 'ptd',
    performedDate: '2026-10-18',
  },
  {
    logId: 'LOG008',
    targetType: 'Phòng học',
    action: 'Cập nhật',
    targetId: 'P.301',
    description: 'Kiểm tra thiết bị họp trực tuyến camera 4K và loa đa hướng tại phòng họp P.301',
    performedBy: 'nvadmin',
    performedDate: '2026-10-22',
  },
  {
    logId: 'LOG009',
    targetType: 'Phòng học',
    action: 'Thêm mới',
    targetId: 'P.203',
    description: 'Thêm mới phòng thực hành P.203 (Sức chứa 45 chỗ, Tầng 2 - Tòa B)',
    performedBy: 'nvadmin',
    performedDate: '2026-10-25',
  },
  {
    logId: 'LOG010',
    targetType: 'Phòng học',
    action: 'Cập nhật',
    targetId: 'P.101',
    description: 'Kiểm kê định kỳ tài sản và trang thiết bị phòng P.101',
    performedBy: 'ttb',
    performedDate: '2026-10-30',
  },

  // Thao tác tài khoản (October 2026)
  {
    logId: 'LOG011',
    targetType: 'Tài khoản',
    action: 'Thêm mới',
    targetId: 'sv01',
    description: 'Tạo mới tài khoản sinh viên Nguyễn Văn Sinh (sv01)',
    performedBy: 'nvadmin',
    performedDate: '2026-10-02',
  },
  {
    logId: 'LOG012',
    targetType: 'Tài khoản',
    action: 'Cập nhật',
    targetId: 'lvc',
    description: 'Cập nhật số điện thoại và email giảng viên Lê Văn C (lvc@university.edu.vn)',
    performedBy: 'nvadmin',
    performedDate: '2026-10-06',
  },
  {
    logId: 'LOG013',
    targetType: 'Tài khoản',
    action: 'Cập nhật',
    targetId: 'hte',
    description: 'Cập nhật thông tin khoa chuyên môn và email giảng viên Hoàng Thị E',
    performedBy: 'nvadmin',
    performedDate: '2026-10-09',
  },
  {
    logId: 'LOG014',
    targetType: 'Tài khoản',
    action: 'Đổi trạng thái',
    targetId: 'sv01',
    description: 'Kích hoạt trạng thái "Hoạt động" cho tài khoản sinh viên sv01',
    performedBy: 'ttb',
    performedDate: '2026-10-11',
  },
  {
    logId: 'LOG015',
    targetType: 'Tài khoản',
    action: 'Thêm mới',
    targetId: 'gv02',
    description: 'Tạo tài khoản giảng viên mời Đỗ Quang Huy (gv02)',
    performedBy: 'nvadmin',
    performedDate: '2026-10-15',
  },
  {
    logId: 'LOG016',
    targetType: 'Tài khoản',
    action: 'Cập nhật',
    targetId: 'ptd',
    description: 'Cập nhật vai trò quản lý phụ trách phân khu Tòa B cho cán bộ Phạm Thị D',
    performedBy: 'nvadmin',
    performedDate: '2026-10-20',
  },
  {
    logId: 'LOG017',
    targetType: 'Tài khoản',
    action: 'Cập nhật',
    targetId: 'ttb',
    description: 'Cập nhật số điện thoại liên hệ trực ban quản lý phòng học cho Trần Thị B',
    performedBy: 'nvadmin',
    performedDate: '2026-10-24',
  },
  {
    logId: 'LOG018',
    targetType: 'Tài khoản',
    action: 'Cập nhật',
    targetId: 'nvadmin',
    description: 'Cập nhật thông tin cấu hình tài khoản quản trị viên trưởng hệ thống',
    performedBy: 'nvadmin',
    performedDate: '2026-10-28',
  },
  {
    logId: 'LOG019',
    targetType: 'Tài khoản',
    action: 'Thêm mới',
    targetId: 'sv02',
    description: 'Tạo tài khoản đại diện Ban cán sự lớp sinh viên K21',
    performedBy: 'nvadmin',
    performedDate: '2026-10-29',
  },
  {
    logId: 'LOG020',
    targetType: 'Tài khoản',
    action: 'Cập nhật',
    targetId: 'sv02',
    description: 'Cập nhật mật khẩu khởi tạo lần đầu cho tài khoản sinh viên sv02',
    performedBy: 'ttb',
    performedDate: '2026-10-30',
  },
];

// Storage keys
const STORAGE_KEYS = {
  USERS: 'classroom_sys_users',
  ROOMS: 'classroom_sys_rooms',
  REGISTRATIONS: 'classroom_sys_registrations',
  SCHEDULES: 'classroom_sys_schedules',
  FIXED_SCHEDULES: 'classroom_sys_fixed_schedules',
  NOTIFICATIONS: 'classroom_sys_notifications',
  REPORTS: 'classroom_sys_reports',
  LOGS: 'classroom_sys_operation_logs',
  CURRENT_USER: 'classroom_sys_current_user',
};

// Safe JSON parser
function safeGet<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (err) {
    console.warn(`Error reading ${key} from localStorage`, err);
    return defaultValue;
  }
}

function safeSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Error writing ${key} to localStorage`, err);
  }
}

export const StorageService = {
  initStorage() {
    const currentUsers = safeGet<User[]>(STORAGE_KEYS.USERS, []);
    if (!currentUsers || currentUsers.length === 0) {
      safeSet(STORAGE_KEYS.USERS, INITIAL_USERS);
    } else if (!currentUsers.some(u => u.userId === 'sv02')) {
      const sv02 = INITIAL_USERS.find(u => u.userId === 'sv02');
      if (sv02) safeSet(STORAGE_KEYS.USERS, [...currentUsers, sv02]);
    }

    const currentRooms = safeGet<Room[]>(STORAGE_KEYS.ROOMS, []);
    if (!currentRooms || currentRooms.length === 0) {
      safeSet(STORAGE_KEYS.ROOMS, INITIAL_ROOMS);
    } else {
      // Ensure fixed metadata is synced if missing
      const updatedRooms = currentRooms.map(r => {
        if (r.roomId === 'P.102' && r.isFixed === undefined) {
          const def = INITIAL_ROOMS.find(ir => ir.roomId === 'P.102');
          return { ...r, isFixed: def?.isFixed, fixedClass: def?.fixedClass, fixedNote: def?.fixedNote };
        }
        if (r.roomId === 'P.203' && r.isFixed === undefined) {
          const def = INITIAL_ROOMS.find(ir => ir.roomId === 'P.203');
          return { ...r, isFixed: def?.isFixed, fixedClass: def?.fixedClass, fixedNote: def?.fixedNote };
        }
        return r;
      });
      safeSet(STORAGE_KEYS.ROOMS, updatedRooms);
    }

    const currentRegs = safeGet<Registration[]>(STORAGE_KEYS.REGISTRATIONS, []);
    if (!currentRegs || currentRegs.length < 48) {
      safeSet(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);
      safeSet(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES);
    } else if (!currentRegs.some(r => r.registrationId === 'DK055')) {
      // Append November priority/timetable demo items without overwriting user's existing edits
      const existingIds = new Set(currentRegs.map(r => r.registrationId));
      const newDemoRegs = INITIAL_REGISTRATIONS.filter(r => !existingIds.has(r.registrationId));
      safeSet(STORAGE_KEYS.REGISTRATIONS, [...currentRegs, ...newDemoRegs]);

      const currentSchedules = safeGet<Schedule[]>(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES);
      const existingSchIds = new Set(currentSchedules.map(s => s.scheduleId));
      const newDemoSch = INITIAL_SCHEDULES.filter(s => !existingSchIds.has(s.scheduleId));
      safeSet(STORAGE_KEYS.SCHEDULES, [...currentSchedules, ...newDemoSch]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.FIXED_SCHEDULES)) {
      safeSet(STORAGE_KEYS.FIXED_SCHEDULES, INITIAL_FIXED_SCHEDULES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
      safeSet(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.REPORTS)) {
      safeSet(STORAGE_KEYS.REPORTS, INITIAL_REPORTS);
    }
    const currentLogs = safeGet<OperationLog[]>(STORAGE_KEYS.LOGS, []);
    if (!currentLogs || currentLogs.length < 20) {
      safeSet(STORAGE_KEYS.LOGS, INITIAL_OPERATION_LOGS);
    }
    // Do not set a default current user so user must log in with their account
  },

  resetToDefault() {
    safeSet(STORAGE_KEYS.USERS, INITIAL_USERS);
    safeSet(STORAGE_KEYS.ROOMS, INITIAL_ROOMS);
    safeSet(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);
    safeSet(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES);
    safeSet(STORAGE_KEYS.FIXED_SCHEDULES, INITIAL_FIXED_SCHEDULES);
    safeSet(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    safeSet(STORAGE_KEYS.REPORTS, INITIAL_REPORTS);
    safeSet(STORAGE_KEYS.LOGS, INITIAL_OPERATION_LOGS);
    safeSet(STORAGE_KEYS.CURRENT_USER, null);
  },

  getCurrentUser(): User | null {
    return safeGet<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  },

  setCurrentUser(user: User | null): void {
    safeSet(STORAGE_KEYS.CURRENT_USER, user);
  },

  getUsers(): User[] {
    return safeGet<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  },

  saveUsers(users: User[]): void {
    safeSet(STORAGE_KEYS.USERS, users);
  },

  // Validation Helpers
  isValidEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
  },

  isValidUsername(username: string): boolean {
    // Tên đăng nhập không được có dấu gạch (không '-' hay '_'), chỉ là ký tự chữ và số
    const usernameRegex = /^[a-zA-Z0-9]+$/;
    return usernameRegex.test(username.trim());
  },

  isValidPhone(phone: string): boolean {
    if (!phone.trim()) return true; // Optional, but if provided must be digits
    const phoneRegex = /^(0|\+84)[0-9]{8,11}$/;
    return phoneRegex.test(phone.trim().replace(/[\s.-]/g, ''));
  },

  addUser(user: User): { success: boolean; message: string } {
    const trimmedId = user.userId.trim();
    const trimmedFullName = user.fullName.trim();
    const trimmedEmail = user.email.trim();
    const password = user.password || '';

    // Check required fields
    if (!trimmedId || !trimmedFullName || !trimmedEmail || !password) {
      return { success: false, message: 'Vui lòng nhập đầy đủ các thông tin tài khoản bắt buộc: Mã/Tên đăng nhập, Họ tên, Email, Mật khẩu.' };
    }

    // Constraint: Tên đăng nhập không được có dấu gạch, chỉ là ký tự chữ và số
    if (!this.isValidUsername(trimmedId)) {
      return {
        success: false,
        message: 'Tên đăng nhập (mã tài khoản) không được có dấu gạch hay ký tự đặc biệt, chỉ bao gồm ký tự chữ và số (ví dụ: gvnguyen01).',
      };
    }

    // Constraint: Mật khẩu là tối thiểu 6 ký tự
    if (password.length < 6) {
      return { success: false, message: 'Mật khẩu phải có tối thiểu 6 ký tự.' };
    }

    // Constraint: Email theo đúng định dạng email
    if (!this.isValidEmail(trimmedEmail)) {
      return {
        success: false,
        message: 'Email không đúng định dạng (ví dụ: nguyenvan@school.edu.vn hoặc user@gmail.com). Vui lòng nhập lại!',
      };
    }

    // Optional phone validation
    if (user.phoneNumber && !this.isValidPhone(user.phoneNumber)) {
      return { success: false, message: 'Số điện thoại không hợp lệ (cần từ 9 đến 11 số).' };
    }

    const users = this.getUsers();
    // Constraint: Check duplicate username
    if (users.some(u => u.userId.toLowerCase() === trimmedId.toLowerCase())) {
      return { success: false, message: 'Tên đăng nhập (Mã tài khoản) đã tồn tại trong hệ thống. Vui lòng nhập lại tên khác!' };
    }

    // Constraint: Check duplicate email
    if (users.some(u => u.email.toLowerCase() === trimmedEmail.toLowerCase())) {
      return { success: false, message: 'Địa chỉ email đã được sử dụng bởi tài khoản khác. Vui lòng nhập lại email khác!' };
    }

    const newUser: User = {
      ...user,
      userId: trimmedId.toLowerCase(),
      fullName: trimmedFullName,
      email: trimmedEmail.toLowerCase(),
      phoneNumber: user.phoneNumber?.trim() || '',
      password,
    };

    users.push(newUser);
    this.saveUsers(users);
    this.addOperationLog({
      targetType: 'Tài khoản',
      action: 'Thêm mới',
      targetId: newUser.userId,
      description: `Tạo tài khoản mới: ${newUser.fullName} (${newUser.userId})`,
      performedBy: 'Quản trị viên',
    });
    return { success: true, message: 'Thêm tài khoản mới thành công!' };
  },

  updateUser(userId: string, updatedData: Partial<User>): { success: boolean; message: string } {
    const users = this.getUsers();
    const index = users.findIndex(u => u.userId === userId);
    if (index === -1) {
      return { success: false, message: 'Không tìm thấy tài khoản cần cập nhật trong hệ thống.' };
    }

    // Validate email if provided
    if (updatedData.email !== undefined) {
      const email = updatedData.email.trim();
      if (!email) {
        return { success: false, message: 'Email không được để trống. Vui lòng nhập lại!' };
      }
      if (!this.isValidEmail(email)) {
        return {
          success: false,
          message: 'Địa chỉ email không đúng định dạng (ví dụ: user@school.edu.vn). Vui lòng nhập lại!',
        };
      }
      const emailConflict = users.some(
        u => u.userId !== userId && u.email.toLowerCase() === email.toLowerCase()
      );
      if (emailConflict) {
        return {
          success: false,
          message: 'Địa chỉ email đã bị trùng với tài khoản khác trong hệ thống. Vui lòng nhập lại email khác!',
        };
      }
    }

    // Validate password if provided
    if (updatedData.password !== undefined && updatedData.password.trim() !== '') {
      if (updatedData.password.length < 6) {
        return { success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự. Vui lòng nhập lại!' };
      }
    }

    // Validate phone number if provided
    if (updatedData.phoneNumber && !this.isValidPhone(updatedData.phoneNumber)) {
      return { success: false, message: 'Số điện thoại không hợp lệ (từ 9 đến 11 số).' };
    }

    users[index] = {
      ...users[index],
      ...updatedData,
      email: updatedData.email ? updatedData.email.trim().toLowerCase() : users[index].email,
      fullName: updatedData.fullName ? updatedData.fullName.trim() : users[index].fullName,
      phoneNumber: updatedData.phoneNumber !== undefined ? updatedData.phoneNumber.trim() : users[index].phoneNumber,
    };
    this.saveUsers(users);

    // Keep session in sync if current user is updated
    const current = this.getCurrentUser();
    if (current && current.userId === userId) {
      this.setCurrentUser(users[index]);
    }

    this.addOperationLog({
      targetType: 'Tài khoản',
      action: updatedData.status && updatedData.status !== users[index].status ? 'Đổi trạng thái' : 'Cập nhật',
      targetId: userId,
      description: `Cập nhật thông tin tài khoản ${users[index].fullName} (${userId})`,
      performedBy: 'Quản trị viên',
    });

    return { success: true, message: 'Cập nhật thông tin tài khoản thành công!' };
  },

  deleteUser(userId: string): { success: boolean; message: string; requiresDeactivateOnly?: boolean } {
    const users = this.getUsers();
    const registrations = this.getRegistrations();
    const hasRegistrations = registrations.some(r => r.userId === userId);

    if (hasRegistrations) {
      return {
        success: false,
        message: 'Tài khoản đã có lịch sử đăng ký phòng cần bảo toàn dữ liệu. Bạn nên chuyển tài khoản sang trạng thái "Ngừng hoạt động".',
        requiresDeactivateOnly: true,
      };
    }

    const filtered = users.filter(u => u.userId !== userId);
    this.saveUsers(filtered);
    return { success: true, message: 'Xóa tài khoản thành công.' };
  },

  getRooms(): Room[] {
    return safeGet<Room[]>(STORAGE_KEYS.ROOMS, INITIAL_ROOMS);
  },

  saveRooms(rooms: Room[]): void {
    safeSet(STORAGE_KEYS.ROOMS, rooms);
  },

  addRoom(room: Room): { success: boolean; message: string } {
    const roomId = room.roomId?.trim();
    const roomName = room.roomName?.trim();
    const roomType = room.roomType?.trim();
    const floor = room.floor?.trim() || (room.location?.includes('Tầng') ? room.location.split('-')[0].trim() : '');
    const building = room.building?.trim() || (room.location?.includes('Tòa') || room.location?.includes('Nhà') ? room.location.split('-')[1]?.trim() : '');
    const capacity = Number(room.capacity);

    // Check full required room info: mã phòng, tên phòng, sức chứa, vị trí (tầng, tòa), loại phòng
    if (!roomId || !roomName || !roomType || !floor || !building || !capacity) {
      return {
        success: false,
        message: 'Vui lòng nhập đầy đủ các thông tin phòng học: Mã phòng, Tên phòng, Sức chứa, Vị trí (Tầng, Tòa nhà) và Loại phòng.',
      };
    }

    if (capacity <= 0 || isNaN(capacity)) {
      return { success: false, message: 'Sức chứa phòng học phải là số nguyên dương lớn hơn 0.' };
    }

    const rooms = this.getRooms();
    // Check duplicate room ID
    if (rooms.some(r => r.roomId.toLowerCase() === roomId.toLowerCase())) {
      return { success: false, message: `Mã phòng "${roomId}" đã tồn tại trong hệ thống. Vui lòng nhập lại mã phòng khác!` };
    }

    // Check duplicate room Name
    if (rooms.some(r => r.roomName.toLowerCase() === roomName.toLowerCase())) {
      return { success: false, message: `Tên phòng "${roomName}" đã tồn tại trong hệ thống. Vui lòng nhập lại tên phòng khác!` };
    }

    const fullLocation = `${floor} - ${building}`;
    const newRoom: Room = {
      ...room,
      roomId: roomId.toUpperCase(),
      roomName,
      roomType,
      capacity,
      floor,
      building,
      location: fullLocation,
      status: room.status || 'Trống',
      facilities: room.facilities || ['Máy chiếu', 'Điều hòa', 'Wifi'],
      image: room.image || '/src/assets/images/modern_classroom_interior_1793116480493.jpg',
    };

    rooms.push(newRoom);
    this.saveRooms(rooms);
    this.addOperationLog({
      targetType: 'Phòng học',
      action: 'Thêm mới',
      targetId: newRoom.roomId,
      description: `Thêm mới phòng học ${newRoom.roomName} (${newRoom.roomType}, Sức chứa ${newRoom.capacity}, ${newRoom.location})`,
      performedBy: 'Quản trị viên',
    });
    return { success: true, message: 'Thêm phòng học mới thành công!' };
  },

  updateRoom(roomId: string, updated: Partial<Room>): { success: boolean; message: string; warning?: string } {
    const rooms = this.getRooms();
    const idx = rooms.findIndex(r => r.roomId === roomId);
    if (idx === -1) {
      return { success: false, message: 'Không tìm thấy phòng học cần cập nhật.' };
    }

    const currentRoom = rooms[idx];
    const roomName = updated.roomName !== undefined ? updated.roomName.trim() : currentRoom.roomName;
    const roomType = updated.roomType !== undefined ? updated.roomType.trim() : currentRoom.roomType;
    const floor = updated.floor !== undefined ? updated.floor.trim() : currentRoom.floor;
    const building = updated.building !== undefined ? updated.building.trim() : currentRoom.building;
    const capacity = updated.capacity !== undefined ? Number(updated.capacity) : currentRoom.capacity;
    const status = updated.status || currentRoom.status;

    // Validate required fields
    if (!roomName || !roomType || !floor || !building || !capacity) {
      return {
        success: false,
        message: 'Vui lòng nhập đầy đủ các thông tin phòng học: Tên phòng, Sức chứa, Vị trí (Tầng, Tòa nhà), Loại phòng và Trạng thái.',
      };
    }

    if (capacity <= 0 || isNaN(capacity)) {
      return { success: false, message: 'Sức chứa phòng học phải là số nguyên dương lớn hơn 0.' };
    }

    // Check duplicate room name with other rooms
    const duplicateName = rooms.some(
      r => r.roomId !== roomId && r.roomName.toLowerCase() === roomName.toLowerCase()
    );
    if (duplicateName) {
      return { success: false, message: `Tên phòng "${roomName}" đã tồn tại ở phòng khác. Vui lòng nhập tên khác!` };
    }

    // Check if updating to 'Ngừng hoạt động' or 'Bảo trì' affects active approved schedules
    if (status && status !== 'Trống' && status !== 'Đang sử dụng') {
      const schedules = this.getSchedules();
      const hasActiveSchedule = schedules.some(s => s.roomId === roomId && s.date >= todayStr);
      if (hasActiveSchedule) {
        return {
          success: false,
          message: 'Không thể chuyển trạng thái phòng sang "Bảo trì" hoặc "Ngừng hoạt động" do phòng đang có lịch sử dụng đã được phê duyệt trong tương lai.',
        };
      }
    }

    const fullLocation = `${floor} - ${building}`;
    rooms[idx] = {
      ...currentRoom,
      ...updated,
      roomName,
      roomType,
      floor,
      building,
      location: fullLocation,
      capacity,
      status,
    };

    this.saveRooms(rooms);
    this.addOperationLog({
      targetType: 'Phòng học',
      action: updated.status && updated.status !== currentRoom.status ? 'Đổi trạng thái' : 'Cập nhật',
      targetId: roomId,
      description: `Cập nhật phòng ${roomName}: Trạng thái "${status}", Sức chứa ${capacity}, Vị trí ${fullLocation}`,
      performedBy: 'Quản trị viên',
    });
    return { success: true, message: 'Cập nhật thông tin phòng học thành công!' };
  },

  deleteRoom(roomId: string): { success: boolean; message: string; requiresDeactivateOnly?: boolean } {
    const schedules = this.getSchedules();
    const registrations = this.getRegistrations();

    // Ràng buộc xóa: "Phần xóa phòng học nếu phòng còn lịch đăng ký hoặc lịch sử dụng có hiệu lực, hệ thống thông báo không thể xóa."
    const hasActiveSchedule = schedules.some(s => s.roomId === roomId && s.date >= todayStr);
    const hasActiveRegistration = registrations.some(
      r => r.roomId === roomId && r.status !== 'Từ chối' && r.usageDate >= todayStr
    );

    if (hasActiveSchedule || hasActiveRegistration) {
      return {
        success: false,
        message: 'Không thể xóa phòng học do phòng đang còn lịch đăng ký hoặc lịch sử dụng có hiệu lực! Vui lòng hoàn thành hoặc hủy các đơn/lịch trước khi xóa, hoặc chuyển phòng sang trạng thái "Ngừng hoạt động".',
      };
    }

    // Check history registrations
    const hasHistory = registrations.some(r => r.roomId === roomId);
    if (hasHistory) {
      return {
        success: false,
        message: 'Phòng học có dữ liệu lịch sử đăng ký cần lưu trữ để phục vụ thống kê. Hệ thống đề xuất chuyển phòng sang trạng thái "Ngừng hoạt động".',
        requiresDeactivateOnly: true,
      };
    }

    const rooms = this.getRooms().filter(r => r.roomId !== roomId);
    this.saveRooms(rooms);
    return { success: true, message: 'Xóa phòng học thành công.' };
  },

  getRegistrations(): Registration[] {
    return safeGet<Registration[]>(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);
  },

  saveRegistrations(registrations: Registration[]): void {
    safeSet(STORAGE_KEYS.REGISTRATIONS, registrations);
  },

  getSchedules(): Schedule[] {
    return safeGet<Schedule[]>(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES);
  },

  saveSchedules(schedules: Schedule[]): void {
    safeSet(STORAGE_KEYS.SCHEDULES, schedules);
  },

  // --- PHÒNG HỌC CỐ ĐỊNH (Fixed Schedules) ---
  getFixedSchedules(): FixedSchedule[] {
    return safeGet<FixedSchedule[]>(STORAGE_KEYS.FIXED_SCHEDULES, INITIAL_FIXED_SCHEDULES);
  },

  saveFixedSchedules(fixedSchedules: FixedSchedule[]): void {
    safeSet(STORAGE_KEYS.FIXED_SCHEDULES, fixedSchedules);
  },

  // Trả về thứ trong tuần theo chuẩn ISO: 1 = Thứ 2, ..., 6 = Thứ 7, 7 = Chủ Nhật
  getDayOfWeekISO(dateStr: string): number {
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return 1;
    const dt = new Date(y, m - 1, d);
    const day = dt.getDay(); // 0 = CN, 1 = T2 ... 6 = T7
    return day === 0 ? 7 : day;
  },

  addFixedSchedule(fs: Omit<FixedSchedule, 'fixedId'>): { success: boolean; message: string; fixedSchedule?: FixedSchedule } {
    if (!fs.roomId || !fs.className.trim() || !fs.subject.trim() || !fs.startTime || !fs.endTime || !fs.startDate || !fs.endDate) {
      return { success: false, message: 'Vui lòng nhập đầy đủ thông tin lịch phòng học cố định.' };
    }
    if (fs.startTime < '07:00' || fs.endTime > '21:00' || fs.startTime >= fs.endTime) {
      return { success: false, message: 'Khung giờ cố định phải nằm trong khoảng 07:00 - 21:00 và giờ kết thúc sau giờ bắt đầu.' };
    }
    if (fs.startDate > fs.endDate) {
      return { success: false, message: 'Ngày bắt đầu áp dụng không được sau ngày kết thúc.' };
    }

    const existing = this.getFixedSchedules();
    const overlapFixed = existing.find(item =>
      item.status === 'Đang áp dụng' &&
      item.roomId === fs.roomId &&
      item.dayOfWeek === fs.dayOfWeek &&
      !(item.endDate < fs.startDate || item.startDate > fs.endDate) &&
      this.isTimeOverlap(item.startTime, item.endTime, fs.startTime, fs.endTime)
    );
    if (overlapFixed) {
      return {
        success: false,
        message: `Trùng lịch cố định ${overlapFixed.fixedId} (${overlapFixed.className}, ${overlapFixed.startTime}-${overlapFixed.endTime}).`,
      };
    }

    const newItem: FixedSchedule = {
      ...fs,
      fixedId: `CD${String(existing.length + 1).padStart(3, '0')}`,
    };
    existing.push(newItem);
    this.saveFixedSchedules(existing);

    // Đánh dấu phòng là phòng cố định
    const rooms = this.getRooms();
    const roomIdx = rooms.findIndex(r => r.roomId === fs.roomId);
    if (roomIdx !== -1 && !rooms[roomIdx].isFixed) {
      rooms[roomIdx] = {
        ...rooms[roomIdx],
        isFixed: true,
        fixedClass: rooms[roomIdx].fixedClass || fs.className,
      };
      this.saveRooms(rooms);
    }

    this.addOperationLog({
      targetType: 'Phòng học',
      action: 'Cập nhật',
      targetId: fs.roomId,
      description: `Thiết lập lịch phòng học cố định ${newItem.fixedId} cho ${fs.className} (${fs.startTime}-${fs.endTime})`,
      performedBy: 'Quản trị viên',
    });

    return { success: true, message: 'Thêm lịch phòng học cố định thành công!', fixedSchedule: newItem };
  },

  deleteFixedSchedule(fixedId: string): { success: boolean; message: string } {
    const existing = this.getFixedSchedules();
    const target = existing.find(f => f.fixedId === fixedId);
    if (!target) return { success: false, message: 'Không tìm thấy lịch cố định.' };
    const updated = existing.filter(f => f.fixedId !== fixedId);
    this.saveFixedSchedules(updated);
    this.addOperationLog({
      targetType: 'Phòng học',
      action: 'Xóa',
      targetId: target.roomId,
      description: `Xóa lịch phòng học cố định ${fixedId} (${target.className})`,
      performedBy: 'Quản trị viên',
    });
    return { success: true, message: 'Đã xóa lịch cố định.' };
  },

  // Check time overlap between two intervals on the same date
  isTimeOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
    return start1 < end2 && start2 < end1;
  },

  // Check if a room has conflict with any approved schedule OR active fixed schedule
  checkRoomConflict(roomId: string, usageDate: string, startTime: string, endTime: string, excludeRegistrationId?: string): {
    hasConflict: boolean;
    conflictSchedule?: Schedule;
    conflictFixed?: FixedSchedule;
    conflictSource?: 'approved' | 'fixed';
  } {
    const schedules = this.getSchedules();
    const conflict = schedules.find(s => {
      if (s.roomId !== roomId || s.date !== usageDate) return false;
      if (excludeRegistrationId && s.registrationId === excludeRegistrationId) return false;
      return this.isTimeOverlap(s.startTime, s.endTime, startTime, endTime);
    });

    if (conflict) {
      return { hasConflict: true, conflictSchedule: conflict, conflictSource: 'approved' };
    }

    // Check active fixed classroom schedules for the day of week
    const dow = this.getDayOfWeekISO(usageDate);
    const fixedSchedules = this.getFixedSchedules();
    const fixedConflict = fixedSchedules.find(f =>
      f.status === 'Đang áp dụng' &&
      f.roomId === roomId &&
      f.dayOfWeek === dow &&
      usageDate >= f.startDate &&
      usageDate <= f.endDate &&
      this.isTimeOverlap(f.startTime, f.endTime, startTime, endTime)
    );

    if (fixedConflict) {
      return { hasConflict: true, conflictFixed: fixedConflict, conflictSource: 'fixed' };
    }

    return { hasConflict: false };
  },

  // Lấy tất cả các khung giờ đang sử dụng (cố định + đã duyệt + tùy chọn chờ duyệt) của một phòng vào ngày cụ thể
  getRoomBusySlotsOnDate(roomId: string, dateStr: string, includePending = false): TimeSlotUsage[] {
    const users = this.getUsers();
    const userMap = new Map(users.map(u => [u.userId.toLowerCase(), u]));
    const registrations = this.getRegistrations();
    const regMap = new Map(registrations.map(r => [r.registrationId, r]));
    const schedules = this.getSchedules();
    const fixedSchedules = this.getFixedSchedules();
    const dow = this.getDayOfWeekISO(dateStr);

    const slots: TimeSlotUsage[] = [];

    // 1. Lịch phòng học cố định
    fixedSchedules.forEach(f => {
      if (
        f.status === 'Đang áp dụng' &&
        f.roomId === roomId &&
        f.dayOfWeek === dow &&
        dateStr >= f.startDate &&
        dateStr <= f.endDate
      ) {
        const teacher = userMap.get(f.teacherId.toLowerCase());
        slots.push({
          id: f.fixedId,
          fixedId: f.fixedId,
          roomId: f.roomId,
          date: dateStr,
          startTime: f.startTime,
          endTime: f.endTime,
          source: 'fixed',
          title: `${f.subject} (${f.className})`,
          className: f.className,
          actorName: teacher?.fullName || f.teacherId,
          actorId: f.teacherId,
          actorRoleId: teacher?.roleId || 3,
        });
      }
    });

    // 2. Lịch đã duyệt trong bảng Schedule
    schedules.forEach(s => {
      if (s.roomId === roomId && s.date === dateStr) {
        const reg = regMap.get(s.registrationId);
        const actor = reg ? userMap.get(reg.userId.toLowerCase()) : undefined;
        slots.push({
          id: s.scheduleId,
          registrationId: s.registrationId,
          roomId: s.roomId,
          date: dateStr,
          startTime: s.startTime,
          endTime: s.endTime,
          source: 'approved',
          title: reg ? `${reg.purpose}${reg.notes ? ` - ${reg.notes}` : ''}` : `Đơn ${s.registrationId}`,
          actorName: actor?.fullName || reg?.userId || 'Người dùng',
          actorId: reg?.userId || '',
          actorRoleId: actor?.roleId || 4,
          priorityLevel: reg?.priorityLevel || 'Trung bình',
        });
      }
    });

    // 3. Đơn chờ duyệt (nếu yêu cầu)
    if (includePending) {
      registrations.forEach(r => {
        if (r.roomId === roomId && r.usageDate === dateStr && r.status === 'Chờ duyệt') {
          const actor = userMap.get(r.userId.toLowerCase());
          slots.push({
            id: r.registrationId,
            registrationId: r.registrationId,
            roomId: r.roomId,
            date: dateStr,
            startTime: r.startTime,
            endTime: r.endTime,
            source: 'pending',
            title: `${r.purpose}${r.notes ? ` - ${r.notes}` : ''}`,
            actorName: actor?.fullName || r.userId,
            actorId: r.userId,
            actorRoleId: actor?.roleId || 4,
            priorityLevel: r.priorityLevel || 'Trung bình',
          });
        }
      });
    }

    return slots.sort((a, b) => a.startTime.localeCompare(b.startTime));
  },

  // Tính toán các khung giờ TRỐNG còn lại trong ngày (07:00 - 21:00) để trả lời: "nếu muốn phòng đó nhưng thời gian khác có được không"
  getRoomFreeSlotsOnDate(roomId: string, dateStr: string): FreeTimeSlot[] {
    const rooms = this.getRooms();
    const room = rooms.find(r => r.roomId === roomId);
    if (!room || room.status === 'Bảo trì' || room.status === 'Ngừng hoạt động') {
      return [];
    }

    const toMinutes = (hhmm: string) => {
      const [h, m] = hhmm.split(':').map(Number);
      return h * 60 + m;
    };
    const toHHMM = (mins: number) => {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    const dayStart = toMinutes('07:00');
    const dayEnd = toMinutes('21:00');

    const busy = this.getRoomBusySlotsOnDate(roomId, dateStr, false)
      .map(s => ({ start: Math.max(dayStart, toMinutes(s.startTime)), end: Math.min(dayEnd, toMinutes(s.endTime)) }))
      .filter(s => s.start < s.end)
      .sort((a, b) => a.start - b.start);

    // Merge overlapping busy intervals
    const merged: { start: number; end: number }[] = [];
    for (const interval of busy) {
      if (merged.length === 0 || interval.start > merged[merged.length - 1].end) {
        merged.push({ ...interval });
      } else {
        merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, interval.end);
      }
    }

    const freeSlots: FreeTimeSlot[] = [];
    let cursor = dayStart;

    for (const block of merged) {
      if (block.start - cursor >= 30) {
        freeSlots.push({
          startTime: toHHMM(cursor),
          endTime: toHHMM(block.start),
          durationMinutes: block.start - cursor,
        });
      }
      cursor = Math.max(cursor, block.end);
    }

    if (dayEnd - cursor >= 30) {
      freeSlots.push({
        startTime: toHHMM(cursor),
        endTime: toHHMM(dayEnd),
        durationMinutes: dayEnd - cursor,
      });
    }

    return freeSlots;
  },

  // --- ĐỘ ƯU TIÊN THEO VAI TRÒ & THỜI GIAN ---
  // Quy tắc:
  // 1. Vai trò người mượn: Giáo viên (và Cán bộ, roleId <= 3) HIỆN LÊN TRƯỚC -> Học sinh / Sinh viên (roleId === 4) HIỆN SAU.
  // 2. Trong nhóm Giáo viên: xếp theo mức độ ưu tiên ('Cao' > 'Trung bình' > 'Thấp'), sau đó theo thời gian tạo đơn (sớm trước).
  // 3. Trong nhóm Học sinh / Sinh viên: SẮP XẾP THEO THỜI GIAN (createdTimestamp / registrationDate + startTime tăng dần - đến trước xếp trước).
  getRegistrationTimestamp(reg: Registration): string {
    if (reg.createdTimestamp) return reg.createdTimestamp;
    const regDate = reg.registrationDate || reg.createdAt || '2026-10-01';
    const numMatch = reg.registrationId.match(/\d+/);
    const seq = numMatch ? Number(numMatch[0]) : 999;
    const hour = String(7 + Math.floor(seq / 60) % 12).padStart(2, '0');
    const min = String(seq % 60).padStart(2, '0');
    return `${regDate}T${hour}:${min}:00`;
  },

  getPriorityInfo(reg: Registration, usersList?: User[]): {
    roleTier: 1 | 2;
    roleTierLabel: string;
    priorityLevel: PriorityLevel;
    priorityWeight: number;
    timestamp: string;
  } {
    const users = usersList || this.getUsers();
    const user = users.find(u => u.userId.toLowerCase() === reg.userId.toLowerCase());
    const roleId = user?.roleId ?? 4;
    const isTeacherOrStaff = roleId !== 4; // roleId 1,2,3 (Giảng viên/Quản lý/QTV) xếp trước Học sinh/Sinh viên (roleId 4)
    const pLevel: PriorityLevel = reg.priorityLevel || (roleId <= 3 ? 'Cao' : 'Trung bình');
    const levelScore = pLevel === 'Cao' ? 3 : pLevel === 'Trung bình' ? 2 : 1;

    return {
      roleTier: isTeacherOrStaff ? 1 : 2,
      roleTierLabel: roleId === 3 ? 'Giáo viên (Ưu tiên 1)' : roleId <= 2 ? 'Cán bộ / QL (Ưu tiên 1)' : 'Học sinh / SV (Theo thời gian)',
      priorityLevel: pLevel,
      priorityWeight: (isTeacherOrStaff ? 1000 : 100) + levelScore * 10,
      timestamp: this.getRegistrationTimestamp(reg),
    };
  },

  sortRegistrationsByPriority(regs: Registration[], usersList?: User[]): Registration[] {
    const users = usersList || this.getUsers();
    return [...regs].sort((a, b) => {
      const infoA = this.getPriorityInfo(a, users);
      const infoB = this.getPriorityInfo(b, users);

      // 1. Giáo viên / Cán bộ luôn hiện lên trước Học sinh / Sinh viên
      if (infoA.roleTier !== infoB.roleTier) {
        return infoA.roleTier - infoB.roleTier;
      }

      // 2. Nếu đều là Giáo viên / Cán bộ: ưu tiên theo mức độ ('Cao' > 'Trung bình' > 'Thấp'), sau đó theo thời gian tạo
      if (infoA.roleTier === 1) {
        const levelVal = (p: PriorityLevel) => (p === 'Cao' ? 3 : p === 'Trung bình' ? 2 : 1);
        const diffLevel = levelVal(infoB.priorityLevel) - levelVal(infoA.priorityLevel);
        if (diffLevel !== 0) return diffLevel;
        return infoA.timestamp.localeCompare(infoB.timestamp);
      }

      // 3. Nếu đều là Học sinh / Sinh viên: sắp xếp chặt chẽ theo thời gian (thời gian tạo đơn sớm hơn -> trước, nếu bằng thì theo ngày & giờ sử dụng)
      const cmpTime = infoA.timestamp.localeCompare(infoB.timestamp);
      if (cmpTime !== 0) return cmpTime;
      const cmpUsage = `${a.usageDate}T${a.startTime}`.localeCompare(`${b.usageDate}T${b.startTime}`);
      return cmpUsage;
    });
  },

  // Create booking request (U10)
  createRegistration(req: Omit<Registration, 'registrationId' | 'registrationDate' | 'status'>): {
    success: boolean;
    message: string;
    registration?: Registration;
  } {
    // Check missing mandatory info
    if (
      !req.roomId?.trim() ||
      !req.userId?.trim() ||
      !req.usageDate?.trim() ||
      !req.startTime?.trim() ||
      !req.endTime?.trim() ||
      !req.purpose?.trim() ||
      !req.participantCount
    ) {
      return {
        success: false,
        message: 'Thiếu thông tin bắt buộc! Vui lòng điền đầy đủ: Mã phòng, Người đăng ký, Ngày sử dụng, Thời gian bắt đầu, Thời gian kết thúc, Mục đích sử dụng và Số lượng người tham gia.',
      };
    }

    const rooms = this.getRooms();
    const targetRoom = rooms.find(r => r.roomId === req.roomId);
    if (!targetRoom) {
      return { success: false, message: 'Phòng học không tồn tại trong hệ thống.' };
    }
    if (targetRoom.status === 'Ngừng hoạt động' || targetRoom.status === 'Bảo trì') {
      return { success: false, message: `Phòng học đang ở trạng thái "${targetRoom.status}", không thể đăng ký.` };
    }

    // Time validation: "chỉ đc sử dựng từ 7h sáng đến 9h tối"
    // Allowed range: '07:00' <= startTime < endTime <= '21:00'
    const minTime = '07:00';
    const maxTime = '21:00';

    if (req.startTime < minTime || req.startTime > maxTime || req.endTime < minTime || req.endTime > maxTime) {
      return {
        success: false,
        message: 'Thời gian không hợp lệ! Phòng học chỉ được phép sử dụng từ 7h00 sáng (07:00) đến 9h00 tối (21:00). Vui lòng điều chỉnh lại thời gian bắt đầu và kết thúc.',
      };
    }

    if (req.startTime >= req.endTime) {
      return { success: false, message: 'Thời gian không hợp lệ! Thời gian kết thúc phải sau thời gian bắt đầu.' };
    }

    if (req.participantCount <= 0) {
      return { success: false, message: 'Số lượng người tham gia phải là số nguyên dương lớn hơn 0.' };
    }

    // Check conflict with approved schedules & fixed classroom schedules
    const conflictCheck = this.checkRoomConflict(req.roomId, req.usageDate, req.startTime, req.endTime);
    if (conflictCheck.hasConflict) {
      if (conflictCheck.conflictSource === 'fixed' && conflictCheck.conflictFixed) {
        return {
          success: false,
          message: `Phòng ${targetRoom.roomName} có lịch học cố định (${conflictCheck.conflictFixed.className}) từ ${conflictCheck.conflictFixed.startTime} đến ${conflictCheck.conflictFixed.endTime} vào ngày ${req.usageDate}. Bạn có thể chọn khung giờ trống khác trong ngày!`,
        };
      }
      return {
        success: false,
        message: `Phòng ${targetRoom.roomName} đã có lịch sử dụng được duyệt từ ${conflictCheck.conflictSchedule?.startTime} đến ${conflictCheck.conflictSchedule?.endTime} vào ngày ${req.usageDate}. Vui lòng chọn khung giờ khác.`,
      };
    }

    const registrations = this.getRegistrations();
    const newId = `DK${String(registrations.length + 1).padStart(3, '0')}`;
    const nowIso = new Date().toISOString().slice(0, 19);
    const users = this.getUsers();
    const actor = users.find(u => u.userId.toLowerCase() === req.userId.toLowerCase());
    const defaultPriority: PriorityLevel = actor && actor.roleId <= 3 ? 'Cao' : 'Trung bình';

    const newReg: Registration = {
      ...req,
      registrationId: newId,
      registrationDate: todayStr,
      createdTimestamp: nowIso,
      priorityLevel: req.priorityLevel || defaultPriority,
      status: 'Chờ duyệt',
    };

    registrations.unshift(newReg);
    this.saveRegistrations(registrations);

    // Notify applicant
    this.addNotification({
      notificationId: `TB${Date.now()}_${req.userId}`,
      userId: req.userId,
      title: `Đã gửi đơn đăng ký phòng ${targetRoom.roomName}`,
      content: `Đơn ${newId} (Ưu tiên: ${newReg.priorityLevel}) mượn phòng ${targetRoom.roomName} ngày ${req.usageDate} (${req.startTime} - ${req.endTime}) đã được gửi thành công và đang chờ xét duyệt.`,
      createdDate: todayStr,
      status: 'Chưa đọc',
      relatedRegistrationId: newId,
    });

    return {
      success: true,
      message: 'Gửi yêu cầu đăng ký phòng thành công! Đơn đăng ký đang ở trạng thái "Chờ duyệt".',
      registration: newReg,
    };
  },

  // Approve booking request (U11)
  approveRegistration(registrationId: string, reviewerId: string): { success: boolean; message: string } {
    const registrations = this.getRegistrations();
    const regIndex = registrations.findIndex(r => r.registrationId === registrationId);
    if (regIndex === -1) {
      return { success: false, message: 'Không tìm thấy đơn đăng ký.' };
    }
    const reg = registrations[regIndex];
    if (reg.status !== 'Chờ duyệt') {
      return { success: false, message: `Đơn đã được xử lý với trạng thái: ${reg.status}.` };
    }

    // Re-verify room status and collision check
    const rooms = this.getRooms();
    const room = rooms.find(r => r.roomId === reg.roomId);
    if (!room || room.status === 'Ngừng hoạt động' || room.status === 'Bảo trì') {
      return { success: false, message: 'Phòng học hiện đang bảo trì hoặc ngừng hoạt động, không thể duyệt!' };
    }

    const conflict = this.checkRoomConflict(reg.roomId, reg.usageDate, reg.startTime, reg.endTime, reg.registrationId);
    if (conflict.hasConflict) {
      if (conflict.conflictSource === 'fixed' && conflict.conflictFixed) {
        return {
          success: false,
          message: `Phát sinh trùng lịch phòng học cố định ${conflict.conflictFixed.className} (${conflict.conflictFixed.startTime} - ${conflict.conflictFixed.endTime}). Không thể duyệt!`,
        };
      }
      return {
        success: false,
        message: `Phát sinh trùng lịch với lịch đã duyệt (${conflict.conflictSchedule?.startTime} - ${conflict.conflictSchedule?.endTime}). Không thể duyệt!`,
      };
    }

    // Update registration
    registrations[regIndex] = {
      ...reg,
      status: 'Đã duyệt',
      reviewedBy: reviewerId,
      reviewedDate: todayStr,
    };
    this.saveRegistrations(registrations);

    // Add to schedules table
    const schedules = this.getSchedules();
    const newSchedule: Schedule = {
      scheduleId: `LICH${String(schedules.length + 1).padStart(3, '0')}`,
      roomId: reg.roomId,
      registrationId: reg.registrationId,
      date: reg.usageDate,
      startTime: reg.startTime,
      endTime: reg.endTime,
    };
    schedules.push(newSchedule);
    this.saveSchedules(schedules);

    // Notify user
    this.addNotification({
      notificationId: `TB${Date.now()}`,
      userId: reg.userId,
      title: `Đơn đăng ký ${reg.registrationId} đã được DUYỆT`,
      content: `Yêu cầu sử dụng phòng ${room.roomName} vào ngày ${reg.usageDate} (${reg.startTime} - ${reg.endTime}) đã được duyệt thành công bởi ${reviewerId}.`,
      createdDate: todayStr,
      status: 'Chưa đọc',
      relatedRegistrationId: reg.registrationId,
    });

    // Record audit log
    this.addOperationLog({
      targetType: 'Đơn đăng ký',
      action: 'Phê duyệt',
      targetId: reg.registrationId,
      description: `Phê duyệt đơn đăng ký phòng ${reg.roomId} ngày ${reg.usageDate} (${reg.startTime} - ${reg.endTime})`,
      performedBy: reviewerId,
    });

    return { success: true, message: 'Phê duyệt đơn đăng ký thành công và đã ghi vào lịch sử dụng phòng.' };
  },

  // Reject booking request (U11)
  rejectRegistration(registrationId: string, rejectReason: string, reviewerId: string): { success: boolean; message: string } {
    const registrations = this.getRegistrations();
    const regIndex = registrations.findIndex(r => r.registrationId === registrationId);
    if (regIndex === -1) {
      return { success: false, message: 'Không tìm thấy đơn đăng ký.' };
    }
    const reg = registrations[regIndex];
    if (reg.status !== 'Chờ duyệt') {
      return { success: false, message: `Đơn đã được xử lý trước đó với trạng thái: ${reg.status}.` };
    }

    registrations[regIndex] = {
      ...reg,
      status: 'Từ chối',
      rejectReason: rejectReason || 'Không đáp ứng điều kiện sử dụng',
      reviewedBy: reviewerId,
      reviewedDate: todayStr,
    };
    this.saveRegistrations(registrations);

    // Notify user
    this.addNotification({
      notificationId: `TB${Date.now()}`,
      userId: reg.userId,
      title: `Đơn đăng ký ${reg.registrationId} đã bị TỪ CHỐI`,
      content: `Yêu cầu mượn phòng ${reg.roomId} đã bị từ chối bởi ${reviewerId}. Lý do: ${rejectReason || 'Không đáp ứng điều kiện'}`,
      createdDate: todayStr,
      status: 'Chưa đọc',
      relatedRegistrationId: reg.registrationId,
    });

    // Record audit log
    this.addOperationLog({
      targetType: 'Đơn đăng ký',
      action: 'Từ chối',
      targetId: reg.registrationId,
      description: `Từ chối đơn đăng ký phòng ${reg.roomId} ngày ${reg.usageDate}. Lý do: ${rejectReason || 'Không đáp ứng điều kiện'}`,
      performedBy: reviewerId,
    });

    return { success: true, message: 'Đã từ chối đơn đăng ký thành công.' };
  },

  // Cancel booking request by the applicant (only when Chờ duyệt)
  cancelRegistration(registrationId: string, userId: string): { success: boolean; message: string } {
    const registrations = this.getRegistrations();
    const regIndex = registrations.findIndex(r => r.registrationId === registrationId);
    if (regIndex === -1) {
      return { success: false, message: 'Không tìm thấy đơn đăng ký.' };
    }
    const reg = registrations[regIndex];
    if (reg.userId.toLowerCase() !== userId.toLowerCase()) {
      return { success: false, message: 'Bạn không có quyền thao tác trên đơn đăng ký của người khác.' };
    }
    if (reg.status !== 'Chờ duyệt') {
      return { success: false, message: `Không thể hủy đơn đã ở trạng thái "${reg.status}".` };
    }

    registrations.splice(regIndex, 1);
    this.saveRegistrations(registrations);

    return { success: true, message: `Đã hủy đơn đăng ký ${registrationId} thành công.` };
  },

  getNotifications(userId?: string): NotificationItem[] {
    if (!userId) return [];
    const all = safeGet<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    // Strict isolation: strictly matches the logged-in user's userId
    return all.filter(n => n.userId.toLowerCase() === userId.toLowerCase());
  },

  addNotification(notif: NotificationItem): void {
    const all = safeGet<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    all.unshift(notif);
    safeSet(STORAGE_KEYS.NOTIFICATIONS, all);
  },

  markNotificationAsRead(notificationId: string): void {
    const all = safeGet<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    const updated = all.map(n => n.notificationId === notificationId ? { ...n, status: 'Đã đọc' as const } : n);
    safeSet(STORAGE_KEYS.NOTIFICATIONS, updated);
  },

  markAllNotificationsAsRead(userId?: string): void {
    if (!userId) return;
    const all = safeGet<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    const updated = all.map(n =>
      n.userId.toLowerCase() === userId.toLowerCase()
        ? { ...n, status: 'Đã đọc' as const }
        : n
    );
    safeSet(STORAGE_KEYS.NOTIFICATIONS, updated);
  },

  deleteNotification(notificationId: string, userId?: string): void {
    const all = safeGet<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    const updated = all.filter(n => {
      if (n.notificationId === notificationId) {
        if (userId && n.userId.toLowerCase() !== userId.toLowerCase()) {
          return true; // Not their notification, leave untouched
        }
        return false;
      }
      return true;
    });
    safeSet(STORAGE_KEYS.NOTIFICATIONS, updated);
  },

  clearUserNotifications(userId: string): void {
    if (!userId) return;
    const all = safeGet<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    const updated = all.filter(n => n.userId.toLowerCase() !== userId.toLowerCase());
    safeSet(STORAGE_KEYS.NOTIFICATIONS, updated);
  },

  getReports(): ReportItem[] {
    return safeGet<ReportItem[]>(STORAGE_KEYS.REPORTS, INITIAL_REPORTS);
  },

  addReport(report: ReportItem): void {
    const all = safeGet<ReportItem[]>(STORAGE_KEYS.REPORTS, INITIAL_REPORTS);
    // Avoid duplicate reportId
    const filtered = all.filter(r => r.reportId !== report.reportId);
    filtered.unshift(report);
    safeSet(STORAGE_KEYS.REPORTS, filtered);
  },

  deleteReport(reportId: string): void {
    const all = safeGet<ReportItem[]>(STORAGE_KEYS.REPORTS, INITIAL_REPORTS);
    const updated = all.filter(r => r.reportId !== reportId);
    safeSet(STORAGE_KEYS.REPORTS, updated);
  },

  getOperationLogs(): OperationLog[] {
    return safeGet<OperationLog[]>(STORAGE_KEYS.LOGS, INITIAL_OPERATION_LOGS);
  },

  addOperationLog(log: Omit<OperationLog, 'logId' | 'performedDate'>): void {
    const all = safeGet<OperationLog[]>(STORAGE_KEYS.LOGS, INITIAL_OPERATION_LOGS);
    const newLog: OperationLog = {
      ...log,
      logId: `LOG${String(all.length + 1).padStart(3, '0')}`,
      performedDate: todayStr,
    };
    all.unshift(newLog);
    safeSet(STORAGE_KEYS.LOGS, all);
  },
};
