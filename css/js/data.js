/**
 * Dữ liệu mẫu dựa trên CSDL CSDL_ThucTap
 */

const LINH_VUC = [
  { MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web (Frontend/Backend/Fullstack)' },
  { MaLinhVuc: 2, TenLinhVuc: 'Lập trình Mobile (iOS / Android / Flutter)' },
  { MaLinhVuc: 3, TenLinhVuc: 'Trí tuệ nhân tạo / Machine Learning' },
  { MaLinhVuc: 4, TenLinhVuc: 'Dữ liệu (Data Analyst / Data Engineer)' },
  { MaLinhVuc: 5, TenLinhVuc: 'Kiểm thử phần mềm (Tester / QA)' },
  { MaLinhVuc: 6, TenLinhVuc: 'DevOps / Cloud Computing' },
  { MaLinhVuc: 7, TenLinhVuc: 'An toàn thông tin (Cyber Security)' },
  { MaLinhVuc: 8, TenLinhVuc: 'Mạng / Hạ tầng / IT Support' },
  { MaLinhVuc: 9, TenLinhVuc: 'Game / Đồ họa (Unity / Unreal)' },
  { MaLinhVuc: 10, TenLinhVuc: 'Business Analyst / Quản lý dự án IT' },
  { MaLinhVuc: 11, TenLinhVuc: 'Thiết kế UI/UX & Product Design' },
  { MaLinhVuc: 12, TenLinhVuc: 'Hệ thống nhúng & IoT (Embedded)' },
  { MaLinhVuc: 13, TenLinhVuc: 'Blockchain / Web3 Developer' },
  { MaLinhVuc: 14, TenLinhVuc: 'Lập trình .NET / C# / ASP.NET' },
  { MaLinhVuc: 15, TenLinhVuc: 'Lập trình Java / Spring Boot' },
  { MaLinhVuc: 16, TenLinhVuc: 'Lập trình Node.js / TypeScript' },
  { MaLinhVuc: 17, TenLinhVuc: 'Lập trình Python / Django / FastAPI' },
  { MaLinhVuc: 18, TenLinhVuc: 'Lập trình PHP / Laravel' },
  { MaLinhVuc: 19, TenLinhVuc: 'Quản trị cơ sở dữ liệu (DBA / SQL)' },
  { MaLinhVuc: 20, TenLinhVuc: 'Kỹ sư Cloud (AWS / Azure / GCP)' },
  { MaLinhVuc: 21, TenLinhVuc: 'Khoa học dữ liệu (Data Science)' },
  { MaLinhVuc: 22, TenLinhVuc: 'Thị giác máy tính & NLP (Computer Vision)' },
  { MaLinhVuc: 23, TenLinhVuc: 'ERP / SAP / CRM Consultant' },
  { MaLinhVuc: 24, TenLinhVuc: 'Kiến trúc hệ thống (System Architect)' },
  { MaLinhVuc: 25, TenLinhVuc: 'Tự động hóa kiểm thử (Automation QA)' },
  { MaLinhVuc: 26, TenLinhVuc: 'Kỹ sư độ tin cậy hệ thống (SRE)' },
  { MaLinhVuc: 27, TenLinhVuc: 'Quản trị hệ thống Linux / Windows Server' },
  { MaLinhVuc: 28, TenLinhVuc: 'Lập trình Frontend (React / Vue / Angular)' },
  { MaLinhVuc: 29, TenLinhVuc: 'Lập trình Backend Microservices' },
  { MaLinhVuc: 30, TenLinhVuc: 'IT Helpdesk / Quản trị vận hành' }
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
  {
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software', LinkLogo: 'assets/logos/fpt.png',
    LinkFanpage: 'https://www.facebook.com/FPTSoftware.tuyendung/', LinkWebsite: 'https://fptsoftware.com',
    LinhVucChinh: 'Outsourcing, AI, Cloud & Chuyển đổi số',
    DiaChi: 'Khu Công nghệ cao, TP. Thủ Đức, TP.HCM',
    MoTa: 'Công ty phần mềm toàn cầu thuộc Tập đoàn FPT, chuyên cung cấp giải pháp chuyển đổi số, AI, Cloud và phát triển phần mềm cho khách hàng quốc tế.',
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation', LinkLogo: 'assets/logos/vng.png',
    LinkFanpage: 'https://www.facebook.com/VNGCorporation.Page', LinkWebsite: 'https://www.vng.com.vn',
    LinhVucChinh: 'Internet, Zalo, Game, Fintech & Cloud',
    DiaChi: 'VNG Campus, KCX Tân Thuận, Quận 7, TP.HCM',
    MoTa: 'Kỳ lân công nghệ hàng đầu Việt Nam sở hữu hệ sinh thái Zalo, ZaloPay, VNGGames và VNG Cloud, môi trường sáng tạo dành cho kỹ sư trẻ.',
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 3, TenDoanhNghiep: 'Tiki Corporation', LinkLogo: 'assets/logos/tiki.png',
    LinkFanpage: 'https://www.facebook.com/tiki.vn', LinkWebsite: 'https://tiki.vn',
    LinhVucChinh: 'Thương mại điện tử & Logistics công nghệ',
    DiaChi: 'Tòa nhà Viettel, Quận 10, TP.HCM',
    MoTa: 'Nền tảng thương mại điện tử nội địa nổi bật với dịch vụ giao nhanh TikiNOW, tập trung mạnh vào dữ liệu lớn, hệ thống đề xuất và ứng dụng di động.',
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 4, TenDoanhNghiep: 'Shopee Vietnam', LinkLogo: 'assets/logos/shopee.png',
    LinkFanpage: 'https://www.facebook.com/ShopeeVN', LinkWebsite: 'https://careers.shopee.vn',
    LinhVucChinh: 'E-Commerce, Data Analytics & Backend Scale',
    DiaChi: 'Saigon Centre, Quận 1, TP.HCM',
    MoTa: 'Sàn thương mại điện tử hàng đầu Đông Nam Á thuộc Sea Group, sở hữu hệ thống chịu tải cao, đội ngũ Data và Engineering chuyên sâu.',
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC', LinkLogo: 'assets/logos/misa.png',
    LinkFanpage: 'https://www.facebook.com/MISAJSC', LinkWebsite: 'https://www.misa.vn',
    LinhVucChinh: 'Phần mềm SaaS, Kế toán & Quản trị doanh nghiệp',
    DiaChi: 'Tòa nhà Technosoft, Cầu Giấy, Hà Nội',
    MoTa: 'Doanh nghiệp công nghệ Việt Nam tiên phong phát triển nền tảng quản trị doanh nghiệp hợp nhất MISA AMIS phục vụ hàng trăm nghìn tổ chức.',
    MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 6, TenDoanhNghiep: 'CMC Global', LinkLogo: 'assets/logos/cmc.png',
    LinkFanpage: 'https://www.facebook.com/CMCGlobal2017', LinkWebsite: 'https://cmcglobal.com.vn',
    LinhVucChinh: 'Phát triển phần mềm, AI & Cloud Services',
    DiaChi: 'CMC Tower, Cầu Giấy, Hà Nội',
    MoTa: 'Đơn vị cung cấp dịch vụ CNTT toàn cầu của Tập đoàn CMC, triển khai dự án phần mềm và trí tuệ nhân tạo cho thị trường Nhật Bản, Mỹ, châu Âu.',
    MaTinhThanh: 2, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions', LinkLogo: 'assets/logos/viettel.png',
    LinkFanpage: 'https://www.facebook.com/Vietteltelecom/', LinkWebsite: 'https://solutions.viettel.vn',
    LinhVucChinh: 'Chuyển đổi số, An ninh mạng & Hạ tầng Cloud',
    DiaChi: 'Khu đô thị mới Cầu Giấy, Hà Nội / Hải Phòng',
    MoTa: 'Tổng Công ty Giải pháp Doanh nghiệp Viettel, tiên phong xây dựng chính phủ số, đô thị thông minh, dữ liệu lớn và an toàn thông tin quốc gia.',
    MaTinhThanh: 5, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 8, TenDoanhNghiep: 'VNPT IT', LinkLogo: 'assets/logos/vnpt.png',
    LinkFanpage: 'https://www.facebook.com/VNPTITcareers/', LinkWebsite: 'https://vnptit.vn',
    LinhVucChinh: 'Viễn thông, Cloud, IoT & Giải pháp Chính phủ số',
    DiaChi: '57 Huỳnh Thúc Kháng, Đống Đa, Hà Nội',
    MoTa: 'Công ty Công nghệ Thông tin VNPT trực thuộc Tập đoàn VNPT, chuyên nghiên cứu phát triển hệ sinh thái nền tảng số, hạ tầng cloud và bảo mật.',
    MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 9, TenDoanhNghiep: 'Lazada Vietnam', LinkLogo: 'assets/logos/lazada.png',
    LinkFanpage: 'https://www.facebook.com/LazadaVietnam', LinkWebsite: 'https://www.lazada.vn',
    LinhVucChinh: 'Thương mại điện tử & Nền tảng Frontend/Mobile',
    DiaChi: 'Saigon Centre, Quận 1, TP.HCM',
    MoTa: 'Thành viên Tập đoàn Alibaba tại Đông Nam Á, ứng dụng công nghệ tìm kiếm, AI và hạ tầng thương mại điện tử hiện đại.',
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 10, TenDoanhNghiep: 'KMS Technology', LinkLogo: 'assets/logos/kms.png',
    LinkFanpage: 'https://www.facebook.com/kmstechnologyvietnam', LinkWebsite: 'https://kms-technology.com',
    LinhVucChinh: 'Software Engineering, QA Automation & Product',
    DiaChi: '123 Cộng Hòa, Tân Bình, TP.HCM',
    MoTa: 'Công ty kỹ thuật phần mềm chuẩn Mỹ hàng đầu tại Việt Nam, nổi tiếng với văn hóa kỹ sư cởi mở, chương trình thực tập bài bản và sản phẩm Katalon.',
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 11, TenDoanhNghiep: 'NashTech', LinkLogo: 'assets/logos/nashtech.png',
    LinkFanpage: 'https://www.facebook.com/NashTechVietnam', LinkWebsite: 'https://www.nashtechglobal.com',
    LinhVucChinh: 'Phát triển phần mềm, QA Testing & Tư vấn CNTT',
    DiaChi: 'Tòa nhà VietinBank, Hải Châu, Đà Nẵng',
    MoTa: 'Doanh nghiệp công nghệ toàn cầu với hơn 20 năm kinh nghiệm phát triển phần mềm, kiểm thử và chuyển đổi số cho các tập đoàn đa quốc gia.',
    MaTinhThanh: 3, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 12, TenDoanhNghiep: 'Samsung SDS Vietnam', LinkLogo: 'assets/logos/samsung.png',
    LinkFanpage: 'https://www.facebook.com/SamsungElectronicsVietnam/', LinkWebsite: 'https://www.samsungsds.com',
    LinhVucChinh: 'Data Engineering, Smart Factory & Cloud',
    DiaChi: 'PVI Tower, Cầu Giấy, Hà Nội',
    MoTa: 'Công ty giải pháp CNTT thuộc Tập đoàn Samsung, chuyên về nền tảng dữ liệu lớn, nhà máy thông minh, logistics số và bảo mật doanh nghiệp.',
    MaTinhThanh: 2, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 13, TenDoanhNghiep: 'Bosch Vietnam', LinkLogo: 'assets/logos/bosch.png',
    LinkFanpage: 'https://www.facebook.com/BoschVietnam', LinkWebsite: 'https://www.bosch.com.vn',
    LinhVucChinh: 'Embedded Software, Automotive & IoT',
    DiaChi: 'eTown 2, Tân Bình, TP.HCM / KCN Long Thành, Đồng Nai',
    MoTa: 'Trung tâm Phần mềm và Kỹ thuật Bosch (BGSW), dẫn đầu về lập trình nhúng, công nghệ ô tô thông minh, AIoT và giải pháp công nghiệp 4.0.',
    MaTinhThanh: 29, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 14, TenDoanhNghiep: 'Gameloft Vietnam', LinkLogo: 'assets/logos/gameloft.png',
    LinkFanpage: 'https://www.facebook.com/GameloftVietnam', LinkWebsite: 'https://www.gameloft.com',
    LinhVucChinh: 'Game Development, Unity / C++ & Đồ họa 3D',
    DiaChi: 'eTown 2, Tân Bình, TP.HCM',
    MoTa: 'Studio phát triển game hàng đầu thế giới tại Việt Nam, sản xuất các tựa game đa nền tảng nổi tiếng như Asphalt, Minion Rush và Disney.',
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 15, TenDoanhNghiep: 'VinBigdata', LinkLogo: 'assets/logos/vinbigdata.png',
    LinkFanpage: 'https://www.facebook.com/VinBigdata', LinkWebsite: 'https://vinbigdata.com',
    LinhVucChinh: 'AI Research, NLP, Computer Vision & Big Data',
    DiaChi: 'Khu đô thị Times City, Hai Bà Trưng, Hà Nội',
    MoTa: 'Công ty công nghệ thuộc Tập đoàn Vingroup, chuyên nghiên cứu và ứng dụng AI tạo sinh (ViGPT), xử lý ngôn ngữ tự nhiên và thị giác máy tính.',
    MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 16, TenDoanhNghiep: 'SOTATEK', LinkLogo: 'assets/logos/sotatek.png',
    LinkFanpage: 'https://www.facebook.com/SotaTek', LinkWebsite: 'https://www.sotatek.com',
    LinhVucChinh: 'Fullstack Web, Blockchain/Web3 & AI Solutions',
    DiaChi: 'CIC Tower, Cầu Giấy, Hà Nội',
    MoTa: 'Tập đoàn công nghệ phát triển nhanh tại Việt Nam, chuyên cung cấp dịch vụ phát triển Web/Mobile, Blockchain, Web3 và giải pháp AI toàn cầu.',
    MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  }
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
  },
  {
    MaTin: 19, TieuDe: 'Thực tập sinh UI/UX Designer',
    MaDoanhNghiep: 4, TenDoanhNghiep: 'Shopee Vietnam',
    LinkLogo: 'assets/logos/shopee.png',
    MaLinhVuc: 11, TenLinhVuc: 'Thiết kế UI/UX & Product Design',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-01-15', TrangThai: 'DANG_TUYEN', LuotXem: 1120, NgayTao: '2026-10-20',
    KyNang: ['Figma', 'UI/UX', 'Design System']
  },
  {
    MaTin: 20, TieuDe: 'Intern Backend Node.js / TypeScript',
    MaDoanhNghiep: 3, TenDoanhNghiep: 'Tiki Corporation',
    LinkLogo: 'assets/logos/tiki.png',
    MaLinhVuc: 16, TenLinhVuc: 'Lập trình Node.js / TypeScript',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-8 triệu',
    SoLuong: 4, HanNop: '2027-01-18', TrangThai: 'DANG_TUYEN', LuotXem: 1090, NgayTao: '2026-10-21',
    KyNang: ['Node.js', 'JavaScript', 'SQL', 'Git']
  },
  {
    MaTin: 21, TieuDe: 'Thực tập sinh Cloud AWS / DevOps',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 20, TenLinhVuc: 'Kỹ sư Cloud (AWS / Azure / GCP)',
    MaTinhThanh: 3, TenTinhThanh: 'Đà Nẵng',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-01-20', TrangThai: 'DANG_TUYEN', LuotXem: 890, NgayTao: '2026-10-22',
    KyNang: ['Docker', 'Linux', 'AWS', 'Git']
  },
  {
    MaTin: 22, TieuDe: 'Thực tập sinh .NET / C# Backend',
    MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC',
    LinkLogo: 'assets/logos/misa.png',
    MaLinhVuc: 14, TenLinhVuc: 'Lập trình .NET / C# / ASP.NET',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 6, HanNop: '2027-01-22', TrangThai: 'DANG_TUYEN', LuotXem: 840, NgayTao: '2026-10-23',
    KyNang: ['C#', 'ASP.NET', 'SQL', 'Git']
  },
  {
    MaTin: 23, TieuDe: 'Intern Business Analyst (IT BA)',
    MaDoanhNghiep: 10, TenDoanhNghiep: 'KMS Technology',
    LinkLogo: 'assets/logos/kms.png',
    MaLinhVuc: 10, TenLinhVuc: 'Business Analyst / Quản lý dự án IT',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-01-25', TrangThai: 'DANG_TUYEN', LuotXem: 960, NgayTao: '2026-10-24',
    KyNang: ['SQL', 'Figma', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 24, TieuDe: 'Thực tập sinh Blockchain / Web3',
    MaDoanhNghiep: 16, TenDoanhNghiep: 'SOTATEK',
    LinkLogo: 'assets/logos/sotatek.png',
    MaLinhVuc: 13, TenLinhVuc: 'Blockchain / Web3 Developer',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TU_XA', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-9 triệu',
    SoLuong: 2, HanNop: '2027-01-28', TrangThai: 'DANG_TUYEN', LuotXem: 1030, NgayTao: '2026-10-25',
    KyNang: ['JavaScript', 'Node.js', 'Git']
  },
  {
    MaTin: 25, TieuDe: 'Intern Hệ thống nhúng & IoT',
    MaDoanhNghiep: 13, TenDoanhNghiep: 'Bosch Vietnam',
    LinkLogo: 'assets/logos/bosch.png',
    MaLinhVuc: 12, TenLinhVuc: 'Hệ thống nhúng & IoT (Embedded)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '7-9 triệu',
    SoLuong: 4, HanNop: '2027-01-30', TrangThai: 'DANG_TUYEN', LuotXem: 910, NgayTao: '2026-10-26',
    KyNang: ['Linux', 'Python', 'Git']
  },
  {
    MaTin: 26, TieuDe: 'Thực tập sinh An ninh mạng (SOC)',
    MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions',
    LinkLogo: 'assets/logos/viettel.png',
    MaLinhVuc: 7, TenLinhVuc: 'An toàn thông tin (Cyber Security)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 3, HanNop: '2027-02-02', TrangThai: 'DANG_TUYEN', LuotXem: 1180, NgayTao: '2026-10-27',
    KyNang: ['Linux', 'Python', 'SQL']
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