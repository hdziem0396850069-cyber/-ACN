/**
 * Dữ liệu mẫu dựa trên CSDL CSDL_ThucTap
 */

const LINH_VUC = [
  { MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web (Frontend/Backend/Fullstack)' },
  { MaLinhVuc: 2, TenLinhVuc: 'Lập trình Mobile' },
  { MaLinhVuc: 3, TenLinhVuc: 'Trí tuệ nhân tạo / Machine Learning' },
  { MaLinhVuc: 4, TenLinhVuc: 'Dữ liệu (Data Analyst/Engineer)' },
  { MaLinhVuc: 5, TenLinhVuc: 'Kiểm thử phần mềm (Tester/QA)' },
  { MaLinhVuc: 6, TenLinhVuc: 'DevOps / Cloud' },
  { MaLinhVuc: 7, TenLinhVuc: 'An toàn thông tin' },
  { MaLinhVuc: 8, TenLinhVuc: 'Mạng / Hạ tầng / IT Support' },
  { MaLinhVuc: 9, TenLinhVuc: 'Game / Đồ họa' },
  { MaLinhVuc: 10, TenLinhVuc: 'Business Analyst / Quản lý dự án' }
];

const TINH_THANH = [
  { MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh' },
  { MaTinhThanh: 2, TenTinhThanh: 'Hà Nội' },
  { MaTinhThanh: 3, TenTinhThanh: 'Đà Nẵng' },
  { MaTinhThanh: 4, TenTinhThanh: 'Cần Thơ' },
  { MaTinhThanh: 5, TenTinhThanh: 'Hải Phòng' },
  { MaTinhThanh: 6, TenTinhThanh: 'Huế' },
  { MaTinhThanh: 7, TenTinhThanh: 'Lai Châu' },
  { MaTinhThanh: 8, TenTinhThanh: 'Điện Biên' },
  { MaTinhThanh: 9, TenTinhThanh: 'Sơn La' },
  { MaTinhThanh: 10, TenTinhThanh: 'Lạng Sơn' },
  { MaTinhThanh: 11, TenTinhThanh: 'Quảng Ninh' },
  { MaTinhThanh: 12, TenTinhThanh: 'Thanh Hóa' },
  { MaTinhThanh: 13, TenTinhThanh: 'Nghệ An' },
  { MaTinhThanh: 14, TenTinhThanh: 'Hà Tĩnh' },
  { MaTinhThanh: 15, TenTinhThanh: 'Cao Bằng' },
  { MaTinhThanh: 16, TenTinhThanh: 'Tuyên Quang' },
  { MaTinhThanh: 17, TenTinhThanh: 'Lào Cai' },
  { MaTinhThanh: 18, TenTinhThanh: 'Thái Nguyên' },
  { MaTinhThanh: 19, TenTinhThanh: 'Phú Thọ' },
  { MaTinhThanh: 20, TenTinhThanh: 'Bắc Ninh' },
  { MaTinhThanh: 21, TenTinhThanh: 'Hưng Yên' },
  { MaTinhThanh: 22, TenTinhThanh: 'Ninh Bình' },
  { MaTinhThanh: 23, TenTinhThanh: 'Quảng Trị' },
  { MaTinhThanh: 24, TenTinhThanh: 'Quảng Ngãi' },
  { MaTinhThanh: 25, TenTinhThanh: 'Gia Lai' },
  { MaTinhThanh: 26, TenTinhThanh: 'Đắk Lắk' },
  { MaTinhThanh: 27, TenTinhThanh: 'Khánh Hòa' },
  { MaTinhThanh: 28, TenTinhThanh: 'Lâm Đồng' },
  { MaTinhThanh: 29, TenTinhThanh: 'Đồng Nai' },
  { MaTinhThanh: 30, TenTinhThanh: 'Tây Ninh' },
  { MaTinhThanh: 31, TenTinhThanh: 'Đồng Tháp' },
  { MaTinhThanh: 32, TenTinhThanh: 'Vĩnh Long' },
  { MaTinhThanh: 33, TenTinhThanh: 'Cà Mau' },
  { MaTinhThanh: 34, TenTinhThanh: 'An Giang' }
];

const KY_NANG = [
  'Java', 'C#', 'Python', 'JavaScript', 'SQL', 'ReactJS',
  'Node.js', 'Spring Boot', 'ASP.NET', 'Git', 'Tiếng Anh giao tiếp',
  'PHP / Laravel', 'Flutter', 'Kotlin / Android', 'Swift / iOS',
  'Docker', 'Linux', 'Manual Testing', 'Selenium',
  'Machine Learning', 'Power BI', 'Figma', 'Cấu trúc dữ liệu & giải thuật'
];

const NGANH = [
  'Công nghệ thông tin', 'Kỹ thuật phần mềm', 'Hệ thống thông tin',
  'An toàn thông tin', 'Trí tuệ nhân tạo', 'Khoa học dữ liệu',
  'Mạng máy tính và truyền thông dữ liệu'
];

const DOANH_NGHIEP = [
  { MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software', LinkLogo: 'assets/logos/fpt.png', LinkFanpage: 'https://www.facebook.com/FPTCorporation', MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation', LinkLogo: 'assets/logos/vng.png', LinkFanpage: 'https://www.facebook.com/VNGCorporation', MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 3, TenDoanhNghiep: 'Tiki Corporation', LinkLogo: 'assets/logos/tiki.png', LinkFanpage: 'https://www.facebook.com/tiki.vn', MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 4, TenDoanhNghiep: 'Shopee Vietnam', LinkLogo: 'assets/logos/shopee.png', LinkFanpage: 'https://www.facebook.com/ShopeeVN', MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC', LinkLogo: 'assets/logos/misa.png', LinkFanpage: 'https://www.facebook.com/MISAJSC', MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 6, TenDoanhNghiep: 'CMC Global', LinkLogo: 'assets/logos/cmc.png', LinkFanpage: 'https://www.facebook.com/cmcglobal', MaTinhThanh: 2, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions', LinkLogo: 'assets/logos/viettel.png', LinkFanpage: 'https://www.facebook.com/ViettelSolutions', MaTinhThanh: 5, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 8, TenDoanhNghiep: 'VNPT IT', LinkLogo: 'assets/logos/vnpt.png', LinkFanpage: 'https://www.facebook.com/vnptgroup', MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 9, TenDoanhNghiep: 'Lazada Vietnam', LinkLogo: 'assets/logos/lazada.png', LinkFanpage: 'https://www.facebook.com/LazadaVietnam', MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 10, TenDoanhNghiep: 'KMS Technology', LinkLogo: 'assets/logos/kms.png', LinkFanpage: 'https://www.facebook.com/KMSTechnology', MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 11, TenDoanhNghiep: 'NashTech', LinkLogo: 'assets/logos/nashtech.png', LinkFanpage: 'https://www.facebook.com/NashTechVietnam', MaTinhThanh: 3, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 12, TenDoanhNghiep: 'Samsung SDS Vietnam', LinkLogo: 'assets/logos/samsung.png', LinkFanpage: 'https://www.facebook.com/SamsungSDS.Vietnam', MaTinhThanh: 2, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 13, TenDoanhNghiep: 'Bosch Vietnam', LinkLogo: 'assets/logos/bosch.png', LinkFanpage: 'https://www.facebook.com/BoschVietnam', MaTinhThanh: 29, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 14, TenDoanhNghiep: 'Gameloft Vietnam', LinkLogo: 'assets/logos/gameloft.png', LinkFanpage: 'https://www.facebook.com/GameloftVietnam', MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 15, TenDoanhNghiep: 'VinBigdata', LinkLogo: 'assets/logos/vinbigdata.png', LinkFanpage: 'https://www.facebook.com/VinBigdata', MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET' },
  { MaDoanhNghiep: 16, TenDoanhNghiep: 'SOTATEK', LinkLogo: 'assets/logos/sotatek.png', LinkFanpage: 'https://www.facebook.com/SotaTek', MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET' }
];

const TIN_TUYEN_DUNG = [
  {
    MaTin: 1, TieuDe: 'Thực tập sinh Frontend ReactJS',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 5, HanNop: '2026-11-30', TrangThai: 'DANG_TUYEN', LuotXem: 1280, NgayTao: '2026-10-01',
    KyNang: ['ReactJS', 'JavaScript', 'Git']
  },
  {
    MaTin: 2, TieuDe: 'Intern Backend Java / Spring Boot',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 3, HanNop: '2026-11-15', TrangThai: 'DANG_TUYEN', LuotXem: 980, NgayTao: '2026-09-28',
    KyNang: ['Java', 'Spring Boot', 'SQL']
  },
  {
    MaTin: 3, TieuDe: 'Thực tập sinh Mobile Flutter',
    MaDoanhNghiep: 3, TenDoanhNghiep: 'Tiki Corporation',
    LinkLogo: 'assets/logos/tiki.png',
    MaLinhVuc: 2, TenLinhVuc: 'Lập trình Mobile',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-4 triệu',
    SoLuong: 2, HanNop: '2026-12-01', TrangThai: 'DANG_TUYEN', LuotXem: 650, NgayTao: '2026-10-05',
    KyNang: ['Flutter', 'Dart', 'Git']
  },
  {
    MaTin: 4, TieuDe: 'Data Intern - Phân tích dữ liệu',
    MaDoanhNghiep: 4, TenDoanhNghiep: 'Shopee Vietnam',
    LinkLogo: 'assets/logos/shopee.png',
    MaLinhVuc: 4, TenLinhVuc: 'Dữ liệu',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TU_XA', ThoiGianThang: 6, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2026-11-20', TrangThai: 'DANG_TUYEN', LuotXem: 1520, NgayTao: '2026-09-20',
    KyNang: ['Python', 'SQL', 'Power BI']
  },
  {
    MaTin: 5, TieuDe: 'Thực tập QA / Tester',
    MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC',
    LinkLogo: 'assets/logos/misa.png',
    MaLinhVuc: 5, TenLinhVuc: 'Kiểm thử phần mềm',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: false, MucHoTro: null,
    SoLuong: 6, HanNop: '2026-11-10', TrangThai: 'DANG_TUYEN', LuotXem: 420, NgayTao: '2026-10-08',
    KyNang: ['Manual Testing', 'Selenium']
  },
  {
    MaTin: 6, TieuDe: 'Intern AI / Machine Learning',
    MaDoanhNghiep: 6, TenDoanhNghiep: 'CMC Global',
    LinkLogo: 'assets/logos/cmc.png',
    MaLinhVuc: 3, TenLinhVuc: 'Trí tuệ nhân tạo',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2026-12-15', TrangThai: 'DANG_TUYEN', LuotXem: 890, NgayTao: '2026-10-02',
    KyNang: ['Python', 'Machine Learning']
  },
  {
    MaTin: 7, TieuDe: 'Thực tập sinh DevOps / Cloud',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 6, TenLinhVuc: 'DevOps / Cloud',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 3, HanNop: '2026-11-25', TrangThai: 'DANG_TUYEN', LuotXem: 710, NgayTao: '2026-10-06',
    KyNang: ['Docker', 'Linux', 'Git']
  },
  {
    MaTin: 8, TieuDe: 'Intern An toàn thông tin',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 7, TenLinhVuc: 'An toàn thông tin',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 2, HanNop: '2026-12-05', TrangThai: 'DANG_TUYEN', LuotXem: 560, NgayTao: '2026-09-30',
    KyNang: ['Linux', 'Python']
  },
  {
    MaTin: 9, TieuDe: 'Thực tập sinh Java & Spring',
    MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions',
    LinkLogo: 'assets/logos/viettel.png',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web',
    MaTinhThanh: 5, TenTinhThanh: 'Hải Phòng',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2026-12-20', TrangThai: 'DANG_TUYEN', LuotXem: 740, NgayTao: '2026-10-12',
    KyNang: ['Java', 'Spring Boot', 'SQL', 'Git']
  },
  {
    MaTin: 10, TieuDe: 'Intern Hạ tầng & Cloud',
    MaDoanhNghiep: 8, TenDoanhNghiep: 'VNPT IT',
    LinkLogo: 'assets/logos/vnpt.png',
    MaLinhVuc: 6, TenLinhVuc: 'DevOps / Cloud',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 4, HanNop: '2026-12-18', TrangThai: 'DANG_TUYEN', LuotXem: 620, NgayTao: '2026-10-10',
    KyNang: ['Linux', 'Docker', 'Network']
  },
  {
    MaTin: 11, TieuDe: 'Frontend Developer Intern',
    MaDoanhNghiep: 9, TenDoanhNghiep: 'Lazada Vietnam',
    LinkLogo: 'assets/logos/lazada.png',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 6, HanNop: '2026-12-22', TrangThai: 'DANG_TUYEN', LuotXem: 1680, NgayTao: '2026-10-13',
    KyNang: ['ReactJS', 'JavaScript', 'Git', 'HTML/CSS']
  },
  {
    MaTin: 12, TieuDe: 'QA Automation Intern',
    MaDoanhNghiep: 10, TenDoanhNghiep: 'KMS Technology',
    LinkLogo: 'assets/logos/kms.png',
    MaLinhVuc: 5, TenLinhVuc: 'Kiểm thử phần mềm',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2026-12-10', TrangThai: 'DANG_TUYEN', LuotXem: 930, NgayTao: '2026-10-14',
    KyNang: ['Selenium', 'Java', 'Manual Testing']
  },
  {
    MaTin: 13, TieuDe: 'Software Testing Intern',
    MaDoanhNghiep: 11, TenDoanhNghiep: 'NashTech',
    LinkLogo: 'assets/logos/nashtech.png',
    MaLinhVuc: 5, TenLinhVuc: 'Kiểm thử phần mềm',
    MaTinhThanh: 3, TenTinhThanh: 'Đà Nẵng',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-6 triệu',
    SoLuong: 4, HanNop: '2026-12-25', TrangThai: 'DANG_TUYEN', LuotXem: 810, NgayTao: '2026-10-11',
    KyNang: ['Manual Testing', 'Cấu trúc dữ liệu & giải thuật', 'Git']
  },
  {
    MaTin: 14, TieuDe: 'Data Engineer Intern',
    MaDoanhNghiep: 12, TenDoanhNghiep: 'Samsung SDS Vietnam',
    LinkLogo: 'assets/logos/samsung.png',
    MaLinhVuc: 4, TenLinhVuc: 'Dữ liệu',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '8-10 triệu',
    SoLuong: 3, HanNop: '2026-12-28', TrangThai: 'DANG_TUYEN', LuotXem: 1240, NgayTao: '2026-10-15',
    KyNang: ['Python', 'SQL', 'Linux']
  },
  {
    MaTin: 15, TieuDe: 'Embedded Software Intern',
    MaDoanhNghiep: 13, TenDoanhNghiep: 'Bosch Vietnam',
    LinkLogo: 'assets/logos/bosch.png',
    MaLinhVuc: 8, TenLinhVuc: 'Mạng / Hạ tầng / IT Support',
    MaTinhThanh: 29, TenTinhThanh: 'Đồng Nai',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '7-9 triệu',
    SoLuong: 5, HanNop: '2027-01-05', TrangThai: 'DANG_TUYEN', LuotXem: 770, NgayTao: '2026-10-16',
    KyNang: ['C#', 'Linux', 'Git']
  },
  {
    MaTin: 16, TieuDe: 'Game Development Intern',
    MaDoanhNghiep: 14, TenDoanhNghiep: 'Gameloft Vietnam',
    LinkLogo: 'assets/logos/gameloft.png',
    MaLinhVuc: 9, TenLinhVuc: 'Game / Đồ họa',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 4, HanNop: '2026-12-30', TrangThai: 'DANG_TUYEN', LuotXem: 1460, NgayTao: '2026-10-17',
    KyNang: ['C#', 'Unity', 'Git']
  },
  {
    MaTin: 17, TieuDe: 'AI Research Intern',
    MaDoanhNghiep: 15, TenDoanhNghiep: 'VinBigdata',
    LinkLogo: 'assets/logos/vinbigdata.png',
    MaLinhVuc: 3, TenLinhVuc: 'Trí tuệ nhân tạo',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 5, CoLuong: true, MucHoTro: '7-9 triệu',
    SoLuong: 3, HanNop: '2027-01-10', TrangThai: 'DANG_TUYEN', LuotXem: 1150, NgayTao: '2026-10-18',
    KyNang: ['Python', 'Machine Learning', 'SQL']
  },
  {
    MaTin: 18, TieuDe: 'Fullstack Web Intern',
    MaDoanhNghiep: 16, TenDoanhNghiep: 'SOTATEK',
    LinkLogo: 'assets/logos/sotatek.png',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2026-12-31', TrangThai: 'DANG_TUYEN', LuotXem: 980, NgayTao: '2026-10-19',
    KyNang: ['JavaScript', 'Node.js', 'ReactJS', 'Git']
  }
];

const DON_UNG_TUYEN = [
  { MaDon: 1, MaTin: 1, TieuDe: 'Thực tập sinh Frontend ReactJS', TenDoanhNghiep: 'FPT Software', TrangThai: 'PHONG_VAN', NgayNop: '2026-10-05', Diem: 88, TenUngVien: 'Trần Minh Anh', CV: 'CV Frontend Developer', LoiNhan: 'Đã làm dự án React và mong muốn thực tập tại FPT.', KyNang: ['JavaScript', 'ReactJS', 'HTML/CSS', 'Git'], GPA: 3.45, KinhNghiem: 'Freelancer Frontend 3 tháng', ChungChi: ['TOEIC 750', 'Google IT Support'] },
  { MaDon: 2, MaTin: 2, TieuDe: 'Intern Backend Java / Spring Boot', TenDoanhNghiep: 'VNG Corporation', TrangThai: 'DA_XEM', NgayNop: '2026-10-03', Diem: null, TenUngVien: 'Nguyễn Bảo Ngọc', CV: 'CV Online - Fullstack', LoiNhan: 'Có khả năng học Spring Boot nhanh.', KyNang: ['JavaScript', 'ReactJS', 'Node.js', 'SQL', 'Git'], GPA: 3.45, KinhNghiem: 'Làm fullstack tại dự án trường', ChungChi: ['Google IT Support'] },
  { MaDon: 3, MaTin: 4, TieuDe: 'Data Intern - Phân tích dữ liệu', TenDoanhNghiep: 'Shopee Vietnam', TrangThai: 'DA_NOP', NgayNop: '2026-10-10', Diem: null, TenUngVien: 'Lê Hoàng Nam', CV: 'CV Online - Fullstack', LoiNhan: 'Mong muốn chuyển sang phân tích dữ liệu.', KyNang: ['SQL', 'Python', 'ReactJS', 'Git'], GPA: 3.45, KinhNghiem: 'Dự án thư viện và phân tích dữ liệu cơ bản', ChungChi: ['Google IT Support'] },
  { MaDon: 4, MaTin: 5, TieuDe: 'Thực tập QA / Tester', TenDoanhNghiep: 'MISA JSC', TrangThai: 'KHONG_DAT', NgayNop: '2026-09-25', Diem: 45, TenUngVien: 'Phạm Gia Hân', CV: 'CV Frontend Developer', LoiNhan: 'Muốn thử nghiệm lĩnh vực QA.', KyNang: ['JavaScript', 'HTML/CSS', 'Git'], GPA: 3.45, KinhNghiem: 'Không có kinh nghiệm kiểm thử', ChungChi: ['Google IT Support'] }
];

const THONG_BAO = [
  { MaThongBao: 1, Loai: 'DOI_TRANG_THAI', TieuDe: 'Đơn ứng tuyển được cập nhật', NoiDung: 'Trạng thái mới: PHONG_VAN - FPT Software', DaDoc: false, NgayTao: '2026-10-12 09:30' },
  { MaThongBao: 2, Loai: 'PHONG_VAN', TieuDe: 'Lịch phỏng vấn mới', NoiDung: 'Bạn có lịch phỏng vấn lúc 14:00 ngày 15/10/2026', DaDoc: false, NgayTao: '2026-10-12 10:00' },
  { MaThongBao: 3, Loai: 'TIN_SAP_HET_HAN', TieuDe: 'Tin sắp hết hạn', NoiDung: 'Tin "Intern Backend Java" sẽ hết hạn nộp trong 3 ngày', DaDoc: true, NgayTao: '2026-10-11 08:00' }
];

const THONG_KE = {
  TongSinhVien: 1250,
  TongDoanhNghiep: 48,
  TinDangTuyen: 86,
  TongDonUngTuyen: 3200,
  DonDat: 412,
  SinhVienDaCoNoiThucTap: 380
};