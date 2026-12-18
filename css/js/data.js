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
    Lat: 10.8506, Lng: 106.798,
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation', LinkLogo: 'assets/logos/vng.png',
    LinkFanpage: 'https://www.facebook.com/VNGCorporation.Page', LinkWebsite: 'https://www.vng.com.vn',
    LinhVucChinh: 'Internet, Zalo, Game, Fintech & Cloud',
    DiaChi: 'VNG Campus, KCX Tân Thuận, Quận 7, TP.HCM',
    MoTa: 'Kỳ lân công nghệ hàng đầu Việt Nam sở hữu hệ sinh thái Zalo, ZaloPay, VNGGames và VNG Cloud, môi trường sáng tạo dành cho kỹ sư trẻ.',
    Lat: 10.7575, Lng: 106.7453,
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 3, TenDoanhNghiep: 'Tiki Corporation', LinkLogo: 'assets/logos/tiki.png',
    LinkFanpage: 'https://www.facebook.com/tiki.vn', LinkWebsite: 'https://tiki.vn',
    LinhVucChinh: 'Thương mại điện tử & Logistics công nghệ',
    DiaChi: 'Tòa nhà Viettel, Quận 10, TP.HCM',
    MoTa: 'Nền tảng thương mại điện tử nội địa nổi bật với dịch vụ giao nhanh TikiNOW, tập trung mạnh vào dữ liệu lớn, hệ thống đề xuất và ứng dụng di động.',
    Lat: 10.7769, Lng: 106.6803,
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 4, TenDoanhNghiep: 'Shopee Vietnam', LinkLogo: 'assets/logos/shopee.png',
    LinkFanpage: 'https://www.facebook.com/ShopeeVN', LinkWebsite: 'https://careers.shopee.vn',
    LinhVucChinh: 'E-Commerce, Data Analytics & Backend Scale',
    DiaChi: 'Saigon Centre, Quận 1, TP.HCM',
    MoTa: 'Sàn thương mại điện tử hàng đầu Đông Nam Á thuộc Sea Group, sở hữu hệ thống chịu tải cao, đội ngũ Data và Engineering chuyên sâu.',
    Lat: 10.7731, Lng: 106.701,
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC', LinkLogo: 'assets/logos/misa.png',
    LinkFanpage: 'https://www.facebook.com/MISAJSC', LinkWebsite: 'https://www.misa.vn',
    LinhVucChinh: 'Phần mềm SaaS, Kế toán & Quản trị doanh nghiệp',
    DiaChi: 'Tòa nhà Technosoft, Cầu Giấy, Hà Nội',
    MoTa: 'Doanh nghiệp công nghệ Việt Nam tiên phong phát triển nền tảng quản trị doanh nghiệp hợp nhất MISA AMIS phục vụ hàng trăm nghìn tổ chức.',
    Lat: 21.0285, Lng: 105.783,
    MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 6, TenDoanhNghiep: 'CMC Global', LinkLogo: 'assets/logos/cmc.png',
    LinkFanpage: 'https://www.facebook.com/CMCGlobal2017', LinkWebsite: 'https://cmcglobal.com.vn',
    LinhVucChinh: 'Phát triển phần mềm, AI & Cloud Services',
    DiaChi: 'CMC Tower, Cầu Giấy, Hà Nội',
    MoTa: 'Đơn vị cung cấp dịch vụ CNTT toàn cầu của Tập đoàn CMC, triển khai dự án phần mềm và trí tuệ nhân tạo cho thị trường Nhật Bản, Mỹ, châu Âu.',
    Lat: 21.0315, Lng: 105.7826,
    MaTinhThanh: 2, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions', LinkLogo: 'assets/logos/viettel.png',
    LinkFanpage: 'https://www.facebook.com/Vietteltelecom/', LinkWebsite: 'https://solutions.viettel.vn',
    LinhVucChinh: 'Chuyển đổi số, An ninh mạng & Hạ tầng Cloud',
    DiaChi: 'Khu đô thị mới Cầu Giấy, Hà Nội / Hải Phòng',
    MoTa: 'Tổng Công ty Giải pháp Doanh nghiệp Viettel, tiên phong xây dựng chính phủ số, đô thị thông minh, dữ liệu lớn và an toàn thông tin quốc gia.',
    Lat: 20.8449, Lng: 106.6881,
    MaTinhThanh: 5, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 8, TenDoanhNghiep: 'VNPT IT', LinkLogo: 'assets/logos/vnpt.png',
    LinkFanpage: 'https://www.facebook.com/VNPTITcareers/', LinkWebsite: 'https://vnptit.vn',
    LinhVucChinh: 'Viễn thông, Cloud, IoT & Giải pháp Chính phủ số',
    DiaChi: '57 Huỳnh Thúc Kháng, Đống Đa, Hà Nội',
    MoTa: 'Công ty Công nghệ Thông tin VNPT trực thuộc Tập đoàn VNPT, chuyên nghiên cứu phát triển hệ sinh thái nền tảng số, hạ tầng cloud và bảo mật.',
    Lat: 21.0168, Lng: 105.8105,
    MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 9, TenDoanhNghiep: 'Lazada Vietnam', LinkLogo: 'assets/logos/lazada.png',
    LinkFanpage: 'https://www.facebook.com/LazadaVietnam', LinkWebsite: 'https://www.lazada.vn',
    LinhVucChinh: 'Thương mại điện tử & Nền tảng Frontend/Mobile',
    DiaChi: 'Saigon Centre, Quận 1, TP.HCM',
    MoTa: 'Thành viên Tập đoàn Alibaba tại Đông Nam Á, ứng dụng công nghệ tìm kiếm, AI và hạ tầng thương mại điện tử hiện đại.',
    Lat: 10.7733, Lng: 106.7012,
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 10, TenDoanhNghiep: 'KMS Technology', LinkLogo: 'assets/logos/kms.png',
    LinkFanpage: 'https://www.facebook.com/kmstechnologyvietnam', LinkWebsite: 'https://kms-technology.com',
    LinhVucChinh: 'Software Engineering, QA Automation & Product',
    DiaChi: '123 Cộng Hòa, Tân Bình, TP.HCM',
    MoTa: 'Công ty kỹ thuật phần mềm chuẩn Mỹ hàng đầu tại Việt Nam, nổi tiếng với văn hóa kỹ sư cởi mở, chương trình thực tập bài bản và sản phẩm Katalon.',
    Lat: 10.8012, Lng: 106.6525,
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 11, TenDoanhNghiep: 'NashTech', LinkLogo: 'assets/logos/nashtech.png',
    LinkFanpage: 'https://www.facebook.com/NashTechVietnam', LinkWebsite: 'https://www.nashtechglobal.com',
    LinhVucChinh: 'Phát triển phần mềm, QA Testing & Tư vấn CNTT',
    DiaChi: 'Tòa nhà VietinBank, Hải Châu, Đà Nẵng',
    MoTa: 'Doanh nghiệp công nghệ toàn cầu với hơn 20 năm kinh nghiệm phát triển phần mềm, kiểm thử và chuyển đổi số cho các tập đoàn đa quốc gia.',
    Lat: 16.0678, Lng: 108.2208,
    MaTinhThanh: 3, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 12, TenDoanhNghiep: 'Samsung SDS Vietnam', LinkLogo: 'assets/logos/samsung.png',
    LinkFanpage: 'https://www.facebook.com/SamsungElectronicsVietnam/', LinkWebsite: 'https://www.samsungsds.com',
    LinhVucChinh: 'Data Engineering, Smart Factory & Cloud',
    DiaChi: 'PVI Tower, Cầu Giấy, Hà Nội',
    MoTa: 'Công ty giải pháp CNTT thuộc Tập đoàn Samsung, chuyên về nền tảng dữ liệu lớn, nhà máy thông minh, logistics số và bảo mật doanh nghiệp.',
    Lat: 21.0267, Lng: 105.7885,
    MaTinhThanh: 2, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 13, TenDoanhNghiep: 'Bosch Vietnam', LinkLogo: 'assets/logos/bosch.png',
    LinkFanpage: 'https://www.facebook.com/BoschVietnam', LinkWebsite: 'https://www.bosch.com.vn',
    LinhVucChinh: 'Embedded Software, Automotive & IoT',
    DiaChi: 'eTown 2, Tân Bình, TP.HCM / KCN Long Thành, Đồng Nai',
    MoTa: 'Trung tâm Phần mềm và Kỹ thuật Bosch (BGSW), dẫn đầu về lập trình nhúng, công nghệ ô tô thông minh, AIoT và giải pháp công nghiệp 4.0.',
    Lat: 10.7931, Lng: 106.9535,
    MaTinhThanh: 29, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 14, TenDoanhNghiep: 'Gameloft Vietnam', LinkLogo: 'assets/logos/gameloft.png',
    LinkFanpage: 'https://www.facebook.com/GameloftVietnam', LinkWebsite: 'https://www.gameloft.com',
    LinhVucChinh: 'Game Development, Unity / C++ & Đồ họa 3D',
    DiaChi: 'eTown 2, Tân Bình, TP.HCM',
    MoTa: 'Studio phát triển game hàng đầu thế giới tại Việt Nam, sản xuất các tựa game đa nền tảng nổi tiếng như Asphalt, Minion Rush và Disney.',
    Lat: 10.8021, Lng: 106.6406,
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 15, TenDoanhNghiep: 'VinBigdata', LinkLogo: 'assets/logos/vinbigdata.png',
    LinkFanpage: 'https://www.facebook.com/VinBigdata', LinkWebsite: 'https://vinbigdata.com',
    LinhVucChinh: 'AI Research, NLP, Computer Vision & Big Data',
    DiaChi: 'Khu đô thị Times City, Hai Bà Trưng, Hà Nội',
    MoTa: 'Công ty công nghệ thuộc Tập đoàn Vingroup, chuyên nghiên cứu và ứng dụng AI tạo sinh (ViGPT), xử lý ngôn ngữ tự nhiên và thị giác máy tính.',
    Lat: 20.9953, Lng: 105.8685,
    MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 16, TenDoanhNghiep: 'SOTATEK', LinkLogo: 'assets/logos/sotatek.png',
    LinkFanpage: 'https://www.facebook.com/SotaTek', LinkWebsite: 'https://www.sotatek.com',
    LinhVucChinh: 'Fullstack Web, Blockchain/Web3 & AI Solutions',
    DiaChi: 'CIC Tower, Cầu Giấy, Hà Nội',
    MoTa: 'Tập đoàn công nghệ phát triển nhanh tại Việt Nam, chuyên cung cấp dịch vụ phát triển Web/Mobile, Blockchain, Web3 và giải pháp AI toàn cầu.',
    Lat: 21.0165, Lng: 105.792,
    MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 17, TenDoanhNghiep: 'MoMo (M_Service)', LinkLogo: 'assets/logos/momo.svg',
    LinkFanpage: 'https://www.facebook.com/vimomo', LinkWebsite: 'https://momo.vn',
    LinhVucChinh: 'Fintech, Siêu ứng dụng thanh toán & AI',
    DiaChi: 'Tòa nhà Phú Mỹ Hưng, Quận 7, TP.HCM',
    MoTa: 'Siêu ứng dụng tài chính hàng đầu Việt Nam phục vụ hơn 30 triệu người dùng, tiên phong ứng dụng AI, Big Data và kiến trúc Microservices quy mô lớn.',
    Lat: 10.7292, Lng: 106.7217,
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 18, TenDoanhNghiep: 'ZaloPay (ZION)', LinkLogo: 'assets/logos/zalopay.svg',
    LinkFanpage: 'https://www.facebook.com/ZaloPay', LinkWebsite: 'https://zalopay.vn',
    LinhVucChinh: 'Ví điện tử, Thanh toán số & Core Fintech',
    DiaChi: 'VNG Campus, KCX Tân Thuận, Quận 7, TP.HCM',
    MoTa: 'Nền tảng thanh toán số thuộc hệ sinh thái VNG, chuyên xử lý giao dịch thời gian thực tốc độ cao, bảo mật tài chính và tích hợp ngân hàng mở.',
    Lat: 10.7579, Lng: 106.7458,
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 19, TenDoanhNghiep: 'Grab Vietnam', LinkLogo: 'assets/logos/grab.svg',
    LinkFanpage: 'https://www.facebook.com/GrabVN', LinkWebsite: 'https://grab.careers',
    LinhVucChinh: 'Siêu ứng dụng, Bản đồ số, AI & Data Platform',
    DiaChi: 'Mapletree Business Centre, Quận 7, TP.HCM',
    MoTa: 'Trung tâm R&D của siêu ứng dụng hàng đầu Đông Nam Á tại Việt Nam, tập trung vào định tuyến thời gian thực, Machine Learning và hạ tầng dữ liệu lớn.',
    Lat: 10.7298, Lng: 106.7042,
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 20, TenDoanhNghiep: 'Be Group', LinkLogo: 'assets/logos/begroup.svg',
    LinkFanpage: 'https://www.facebook.com/begroupvn', LinkWebsite: 'https://be.com.vn',
    LinhVucChinh: 'Nền tảng gọi xe, Giao vận & Dịch vụ tài chính',
    DiaChi: 'Tòa nhà SaiGon Finance Center, Quận 1, TP.HCM',
    MoTa: 'Công ty công nghệ Việt phát triển siêu ứng dụng đa dịch vụ Be, mạnh về kỹ thuật Backend phân tán, tối ưu bản đồ và phân tích dữ liệu vận hành.',
    Lat: 10.7764, Lng: 106.7036,
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 21, TenDoanhNghiep: 'VNPAY', LinkLogo: 'assets/logos/vnpay.svg',
    LinkFanpage: 'https://www.facebook.com/VNPAY.Jsc', LinkWebsite: 'https://vnpay.vn',
    LinhVucChinh: 'Hạ tầng thanh toán QR, Mobile Banking & Fintech',
    DiaChi: '22 Láng Hạ, Đống Đa, Hà Nội',
    MoTa: 'Đơn vị dẫn đầu lĩnh vực thanh toán điện tử tại Việt Nam với hệ sinh thái VNPAY-QR và giải pháp Mobile Banking cho hơn 40 ngân hàng.',
    Lat: 21.0147, Lng: 105.813,
    MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 22, TenDoanhNghiep: 'TMA Solutions', LinkLogo: 'assets/logos/tma.svg',
    LinkFanpage: 'https://www.facebook.com/TMASolutions', LinkWebsite: 'https://www.tmasolutions.vn',
    LinhVucChinh: 'Outsourcing, Viễn thông, IoT & AI/Data',
    DiaChi: 'Công viên Phần mềm Quang Trung, Quận 12, TP.HCM',
    MoTa: 'Một trong những công ty phần mềm lớn nhất Việt Nam với hơn 25 năm kinh nghiệm, có trung tâm đào tạo thực tập sinh IT quy mô lớn mỗi năm.',
    Lat: 10.8529, Lng: 106.6272,
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 23, TenDoanhNghiep: 'Katalon', LinkLogo: 'assets/logos/katalon.svg',
    LinkFanpage: 'https://www.facebook.com/KatalonPlatform', LinkWebsite: 'https://katalon.com',
    LinhVucChinh: 'Automation Testing Platform & AI QA',
    DiaChi: '123 Cộng Hòa, Tân Bình, TP.HCM',
    MoTa: 'Công ty phát triển sản phẩm kiểm thử tự động hàng đầu thế giới được tin dùng bởi hơn 30.000 doanh nghiệp toàn cầu, ứng dụng sâu AI vào QA.',
    Lat: 10.8015, Lng: 106.6528,
    MaTinhThanh: 1, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 24, TenDoanhNghiep: 'Cốc Cốc', LinkLogo: 'assets/logos/coccoc.svg',
    LinkFanpage: 'https://www.facebook.com/CocCocTrinhDuyet', LinkWebsite: 'https://coccoc.com',
    LinhVucChinh: 'Trình duyệt, Công cụ tìm kiếm, AI & Big Data',
    DiaChi: 'Tòa nhà HITTC, Cầu Giấy, Hà Nội',
    MoTa: 'Nền tảng trình duyệt và công cụ tìm kiếm Make in Vietnam với hàng chục triệu người dùng, chú trọng xử lý ngôn ngữ tiếng Việt và hệ thống phân tán.',
    Lat: 21.0365, Lng: 105.7817,
    MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 25, TenDoanhNghiep: 'One Mount Group', LinkLogo: 'assets/logos/onemount.svg',
    LinkFanpage: 'https://www.facebook.com/onemountgroup', LinkWebsite: 'https://onemount.com',
    LinhVucChinh: 'Hệ sinh thái công nghệ bán lẻ, Tài chính & PropTech',
    DiaChi: 'Tòa nhà TechnoPark, Gia Lâm, Hà Nội',
    MoTa: 'Tập đoàn công nghệ xây dựng hệ sinh thái số lớn nhất Việt Nam gồm VinShop, VinID và OneHousing với hạ tầng Cloud và Data hiện đại.',
    Lat: 20.9936, Lng: 105.9437,
    MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 26, TenDoanhNghiep: 'Techcombank Digital', LinkLogo: 'assets/logos/techcombank.svg',
    LinkFanpage: 'https://www.facebook.com/Techcombank', LinkWebsite: 'https://techcombank.com',
    LinhVucChinh: 'Ngân hàng số, Cloud AWS, Data & Core Banking',
    DiaChi: '6 Quang Trung, Hoàn Kiếm, Hà Nội',
    MoTa: 'Khối Công nghệ và Dữ liệu của Techcombank, tiên phong chuyển đổi Cloud-first, xây dựng ngân hàng số thế hệ mới và nền tảng phân tích dữ liệu thời gian thực.',
    Lat: 21.0243, Lng: 105.8498,
    MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 27, TenDoanhNghiep: 'MB Bank (Khối Số)', LinkLogo: 'assets/logos/mbbank.svg',
    LinkFanpage: 'https://www.facebook.com/VietnamMBBank', LinkWebsite: 'https://www.mbbank.com.vn',
    LinhVucChinh: 'Ngân hàng số, Microservices, AI & An ninh mạng',
    DiaChi: '18 Lê Văn Lương, Cầu Giấy, Hà Nội',
    MoTa: 'Doanh nghiệp số dẫn đầu ngành tài chính Việt Nam với App MBBank hơn 25 triệu khách hàng, vận hành hệ thống microservices và bảo mật chuẩn quốc tế.',
    Lat: 21.0067, Lng: 105.8054,
    MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 28, TenDoanhNghiep: 'VPBank Technology', LinkLogo: 'assets/logos/vpbank.svg',
    LinkFanpage: 'https://www.facebook.com/VPBank', LinkWebsite: 'https://www.vpbank.com.vn',
    LinhVucChinh: 'Digital Banking, DevOps, Data Science & Mobile',
    DiaChi: '89 Láng Hạ, Đống Đa, Hà Nội',
    MoTa: 'Trung tâm công nghệ của VPBank tập trung xây dựng nền tảng ngân hàng số VPBank NEO, tự động hóa DevOps và ứng dụng AI trong quản trị rủi ro.',
    Lat: 21.0156, Lng: 105.8124,
    MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 29, TenDoanhNghiep: 'ACB Digital', LinkLogo: 'assets/logos/acb.svg',
    LinkFanpage: 'https://www.facebook.com/NganHangACB', LinkWebsite: 'https://acb.com.vn',
    LinhVucChinh: 'Ngân hàng số, FinTech & Phát triển ứng dụng',
    DiaChi: '442 Nguyễn Thị Minh Khai, Quận 3, TP.HCM',
    MoTa: 'Đơn vị công nghệ số của Ngân hàng Á Châu (ACB), phát triển hệ sinh thái ACB ONE, tự động hóa quy trình và trải nghiệm tài chính thông minh.',
    Lat: 10.7717, Lng: 106.6852,
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 30, TenDoanhNghiep: 'Rikkeisoft', LinkLogo: 'assets/logos/rikkeisoft.svg',
    LinkFanpage: 'https://www.facebook.com/rikkeisoft', LinkWebsite: 'https://rikkeisoft.com',
    LinhVucChinh: 'Phát triển phần mềm, AI, Cloud & Thị trường Nhật Bản',
    DiaChi: 'Tòa nhà Sông Đà, Nam Từ Liêm, Hà Nội',
    MoTa: 'Doanh nghiệp CNTT hàng đầu Việt Nam hợp tác sâu rộng với thị trường Nhật Bản và quốc tế, có chương trình đào tạo thực tập sinh Rikkei Academy bài bản.',
    Lat: 21.0159, Lng: 105.781,
    MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 31, TenDoanhNghiep: 'NAPAS', LinkLogo: 'assets/logos/napas.svg',
    LinkFanpage: 'https://www.facebook.com/napas.com.vn', LinkWebsite: 'https://napas.com.vn',
    LinhVucChinh: 'Hạ tầng thanh toán liên ngân hàng & Bảo mật Core',
    DiaChi: 'Tòa nhà Pacific Place, Hoàn Kiếm, Hà Nội',
    MoTa: 'Công ty Cổ phần Thanh toán Quốc gia Việt Nam vận hành mạng lưới chuyển mạch tài chính VietQR và thanh toán nhanh 24/7 trên toàn quốc.',
    Lat: 21.0249, Lng: 105.8469,
    MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 32, TenDoanhNghiep: 'Sun* Inc. (Sun Asterisk)', LinkLogo: 'assets/logos/sunasterisk.svg',
    LinkFanpage: 'https://www.facebook.com/SunAsteriskVietnam', LinkWebsite: 'https://sun-asterisk.vn',
    LinhVucChinh: 'Digital Creative Studio, Web/Mobile & Product Design',
    DiaChi: 'Tòa nhà Keangnam, Nam Từ Liêm, Hà Nội',
    MoTa: 'Digital Creative Studio Nhật Bản tại Việt Nam nổi tiếng với văn hóa kỹ sư sáng tạo, chương trình thực tập Web/Mobile và thiết kế sản phẩm chuyên nghiệp.',
    Lat: 21.017, Lng: 105.784,
    MaTinhThanh: 2, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 33, TenDoanhNghiep: 'NFQ Asia', LinkLogo: 'assets/logos/nfq.svg',
    LinkFanpage: 'https://www.facebook.com/nfq.asia', LinkWebsite: 'https://www.nfq.com',
    LinhVucChinh: 'Kỹ thuật phần mềm châu Âu, PHP/Node.js, Cloud & QA',
    DiaChi: 'Tòa nhà Deutsches Haus, Quận 1, TP.HCM',
    MoTa: 'Tập đoàn công nghệ đến từ Đức chuyên xây dựng đội ngũ kỹ sư phần mềm chuẩn châu Âu cho các startup và doanh nghiệp thương mại điện tử toàn cầu.',
    Lat: 10.7818, Lng: 106.7003,
    MaTinhThanh: 1, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 34, TenDoanhNghiep: 'NAB Innovation Centre Vietnam', LinkLogo: 'assets/logos/nab.svg',
    LinkFanpage: 'https://www.facebook.com/NABInnovationCentreVietnam', LinkWebsite: 'https://www.nab.com.au',
    LinhVucChinh: 'Công nghệ ngân hàng toàn cầu, Cloud, React & Java',
    DiaChi: 'Tòa nhà Etown Central, Quận 4, TP.HCM',
    MoTa: 'Trung tâm Đổi mới Sáng tạo của Ngân hàng Quốc gia Úc (NAB) tại Việt Nam, nổi bật với chương trình StarCamp dành cho sinh viên công nghệ xuất sắc.',
    Lat: 10.764, Lng: 106.7051,
    MaTinhThanh: 1, QuyMo: '1000+', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 35, TenDoanhNghiep: 'Axon Active Vietnam', LinkLogo: 'assets/logos/axonactive.svg',
    LinkFanpage: 'https://www.facebook.com/AxonActiveVietnam', LinkWebsite: 'https://www.axonactive.com',
    LinhVucChinh: 'Phát triển phần mềm Agile, Java/.NET & Data',
    DiaChi: 'Tòa nhà Toyota Cần Thơ, Ninh Kiều, Cần Thơ',
    MoTa: 'Công ty phần mềm Thụy Sĩ tiên phong áp dụng quy trình Agile/Scrum chuẩn quốc tế với các văn phòng phát triển tại TP.HCM, Đà Nẵng và Cần Thơ.',
    Lat: 10.0342, Lng: 105.7745,
    MaTinhThanh: 4, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 36, TenDoanhNghiep: 'Haravan', LinkLogo: 'assets/logos/haravan.svg',
    LinkFanpage: 'https://www.facebook.com/haravan.official', LinkWebsite: 'https://www.haravan.com',
    LinhVucChinh: 'Nền tảng thương mại điện tử Omnichannel & SaaS',
    DiaChi: 'Tòa nhà Flemington, Quận 11, TP.HCM',
    MoTa: 'Công ty công nghệ cung cấp giải pháp bán hàng đa kênh Omnichannel và Social Commerce cho hơn 50.000 doanh nghiệp bán lẻ tại Việt Nam.',
    Lat: 10.7646, Lng: 106.6562,
    MaTinhThanh: 1, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 37, TenDoanhNghiep: 'Base.vn', LinkLogo: 'assets/logos/basevn.svg',
    LinkFanpage: 'https://www.facebook.com/base.vn', LinkWebsite: 'https://base.vn',
    LinhVucChinh: 'Nền tảng SaaS quản trị doanh nghiệp & Tự động hóa',
    DiaChi: 'Tòa nhà Autumn, Đống Đa, Hà Nội',
    MoTa: 'Nền tảng SaaS quản trị doanh nghiệp phổ biến nhất Việt Nam thuộc hệ sinh thái FPT, tập trung vào kiến trúc web hiệu năng cao và tự động hóa quy trình.',
    Lat: 21.0112, Lng: 105.8225,
    MaTinhThanh: 2, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 38, TenDoanhNghiep: 'KiotViet (Citigo)', LinkLogo: 'assets/logos/kiotviet.svg',
    LinkFanpage: 'https://www.facebook.com/kiotviet', LinkWebsite: 'https://www.kiotviet.vn',
    LinhVucChinh: 'Phần mềm quản lý bán hàng SaaS, Mobile & POS',
    DiaChi: 'Tòa nhà 1B Yết Kiêu, Hoàn Kiếm, Hà Nội',
    MoTa: 'Phần mềm quản lý bán hàng phổ biến nhất cho doanh nghiệp vừa và nhỏ tại Việt Nam với hơn 250.000 cửa hàng đang vận hành mỗi ngày.',
    Lat: 21.0218, Lng: 105.8434,
    MaTinhThanh: 2, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 39, TenDoanhNghiep: 'DEK Technologies (Endava)', LinkLogo: 'assets/logos/dek.svg',
    LinkFanpage: 'https://www.facebook.com/DEKTechnologiesVietnam', LinkWebsite: 'https://www.endava.com',
    LinhVucChinh: 'Viễn thông 5G, Embedded Linux, C++ & Cloud',
    DiaChi: '121/137 Lê Lợi, Quận 1, TP.HCM',
    MoTa: 'Trung tâm kỹ thuật phần mềm quốc tế thuộc Endava, chuyên phát triển hệ thống viễn thông 5G, phần mềm nhúng thời gian thực và giải pháp Cloud-native.',
    Lat: 10.7736, Lng: 106.7001,
    MaTinhThanh: 1, QuyMo: '500-1000', TrangThaiDuyet: 'DA_DUYET'
  },
  {
    MaDoanhNghiep: 40, TenDoanhNghiep: 'Orient Software', LinkLogo: 'assets/logos/orient.svg',
    LinkFanpage: 'https://www.facebook.com/OrientSoftware', LinkWebsite: 'https://www.orientsoftware.com',
    LinhVucChinh: 'Phát triển phần mềm, .NET/React, AI & QA',
    DiaChi: 'Tòa nhà F.Home, Hải Châu, Đà Nẵng',
    MoTa: 'Công ty phát triển phần mềm quốc tế có trụ sở tại TP.HCM, Đà Nẵng và Hà Nội, chuyên về .NET, ReactJS, AI/Data và kiểm thử tự động.',
    Lat: 16.0748, Lng: 108.2216,
    MaTinhThanh: 3, QuyMo: '200-500', TrangThaiDuyet: 'DA_DUYET'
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
  },
  {
    MaTin: 27, TieuDe: 'Thực tập sinh Backend Java Microservices',
    MaDoanhNghiep: 17, TenDoanhNghiep: 'MoMo (M_Service)',
    LinkLogo: 'assets/logos/momo.svg',
    MaLinhVuc: 29, TenLinhVuc: 'Lập trình Backend Microservices',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 5, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 1640, NgayTao: '2026-12-10',
    KyNang: ['Java', 'Spring Boot', 'SQL', 'Docker']
  },
  {
    MaTin: 28, TieuDe: 'Intern Mobile Android / Kotlin',
    MaDoanhNghiep: 18, TenDoanhNghiep: 'ZaloPay (ZION)',
    LinkLogo: 'assets/logos/zalopay.svg',
    MaLinhVuc: 2, TenLinhVuc: 'Lập trình Mobile (iOS / Android / Flutter)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 3, HanNop: '2027-02-25', TrangThai: 'DANG_TUYEN', LuotXem: 1320, NgayTao: '2026-12-11',
    KyNang: ['Kotlin / Android', 'Java', 'Git']
  },
  {
    MaTin: 29, TieuDe: 'Data Science & AI Intern',
    MaDoanhNghiep: 19, TenDoanhNghiep: 'Grab Vietnam',
    LinkLogo: 'assets/logos/grab.svg',
    MaLinhVuc: 21, TenLinhVuc: 'Khoa học dữ liệu (Data Science)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '8-10 triệu',
    SoLuong: 4, HanNop: '2027-03-10', TrangThai: 'DANG_TUYEN', LuotXem: 1890, NgayTao: '2026-12-12',
    KyNang: ['Python', 'Machine Learning', 'SQL']
  },
  {
    MaTin: 30, TieuDe: 'Thực tập sinh Backend Node.js / Go',
    MaDoanhNghiep: 20, TenDoanhNghiep: 'Be Group',
    LinkLogo: 'assets/logos/begroup.svg',
    MaLinhVuc: 16, TenLinhVuc: 'Lập trình Node.js / TypeScript',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-02-20', TrangThai: 'DANG_TUYEN', LuotXem: 1120, NgayTao: '2026-12-12',
    KyNang: ['Node.js', 'JavaScript', 'SQL', 'Docker']
  },
  {
    MaTin: 31, TieuDe: 'Thực tập sinh Java Fintech & Payment',
    MaDoanhNghiep: 21, TenDoanhNghiep: 'VNPAY',
    LinkLogo: 'assets/logos/vnpay.svg',
    MaLinhVuc: 15, TenLinhVuc: 'Lập trình Java / Spring Boot',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-03-05', TrangThai: 'DANG_TUYEN', LuotXem: 1290, NgayTao: '2026-12-13',
    KyNang: ['Java', 'Spring Boot', 'SQL', 'Git']
  },
  {
    MaTin: 32, TieuDe: 'Thực tập sinh Fullstack Java / ReactJS',
    MaDoanhNghiep: 22, TenDoanhNghiep: 'TMA Solutions',
    LinkLogo: 'assets/logos/tma.svg',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web (Frontend/Backend/Fullstack)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 10, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 1410, NgayTao: '2026-12-13',
    KyNang: ['Java', 'ReactJS', 'JavaScript', 'Git']
  },
  {
    MaTin: 33, TieuDe: 'Automation QA Engineer Intern',
    MaDoanhNghiep: 23, TenDoanhNghiep: 'Katalon',
    LinkLogo: 'assets/logos/katalon.svg',
    MaLinhVuc: 25, TenLinhVuc: 'Tự động hóa kiểm thử (Automation QA)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 4, HanNop: '2027-03-01', TrangThai: 'DANG_TUYEN', LuotXem: 1350, NgayTao: '2026-12-14',
    KyNang: ['Selenium', 'Java', 'Manual Testing', 'Git']
  },
  {
    MaTin: 34, TieuDe: 'Intern NLP & Search Engine (Python)',
    MaDoanhNghiep: 24, TenDoanhNghiep: 'Cốc Cốc',
    LinkLogo: 'assets/logos/coccoc.svg',
    MaLinhVuc: 22, TenLinhVuc: 'Thị giác máy tính & NLP (Computer Vision)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 5, CoLuong: true, MucHoTro: '6-9 triệu',
    SoLuong: 3, HanNop: '2027-03-12', TrangThai: 'DANG_TUYEN', LuotXem: 1180, NgayTao: '2026-12-14',
    KyNang: ['Python', 'Machine Learning', 'Linux']
  },
  {
    MaTin: 35, TieuDe: 'Data Analyst Intern (SQL & Power BI)',
    MaDoanhNghiep: 25, TenDoanhNghiep: 'One Mount Group',
    LinkLogo: 'assets/logos/onemount.svg',
    MaLinhVuc: 4, TenLinhVuc: 'Dữ liệu (Data Analyst / Data Engineer)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-8 triệu',
    SoLuong: 4, HanNop: '2027-03-08', TrangThai: 'DANG_TUYEN', LuotXem: 1210, NgayTao: '2026-12-14',
    KyNang: ['SQL', 'Power BI', 'Python']
  },
  {
    MaTin: 36, TieuDe: 'Cloud & DevOps Intern (AWS)',
    MaDoanhNghiep: 26, TenDoanhNghiep: 'Techcombank Digital',
    LinkLogo: 'assets/logos/techcombank.svg',
    MaLinhVuc: 20, TenLinhVuc: 'Kỹ sư Cloud (AWS / Azure / GCP)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '7-9 triệu',
    SoLuong: 5, HanNop: '2027-03-20', TrangThai: 'DANG_TUYEN', LuotXem: 1580, NgayTao: '2026-12-15',
    KyNang: ['Docker', 'Linux', 'Python', 'Git']
  },
  {
    MaTin: 37, TieuDe: 'Thực tập sinh Cyber Security / Pentest',
    MaDoanhNghiep: 27, TenDoanhNghiep: 'MB Bank (Khối Số)',
    LinkLogo: 'assets/logos/mbbank.svg',
    MaLinhVuc: 7, TenLinhVuc: 'An toàn thông tin (Cyber Security)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 4, HanNop: '2027-03-18', TrangThai: 'DANG_TUYEN', LuotXem: 1420, NgayTao: '2026-12-15',
    KyNang: ['Linux', 'Python', 'SQL']
  },
  {
    MaTin: 38, TieuDe: 'Mobile Flutter Intern (Digital Banking)',
    MaDoanhNghiep: 28, TenDoanhNghiep: 'VPBank Technology',
    LinkLogo: 'assets/logos/vpbank.svg',
    MaLinhVuc: 2, TenLinhVuc: 'Lập trình Mobile (iOS / Android / Flutter)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 4, HanNop: '2027-03-22', TrangThai: 'DANG_TUYEN', LuotXem: 1260, NgayTao: '2026-12-15',
    KyNang: ['Flutter', 'Git', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 39, TieuDe: 'Thực tập sinh Frontend React / TypeScript',
    MaDoanhNghiep: 29, TenDoanhNghiep: 'ACB Digital',
    LinkLogo: 'assets/logos/acb.svg',
    MaLinhVuc: 28, TenLinhVuc: 'Lập trình Frontend (React / Vue / Angular)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 1310, NgayTao: '2026-12-16',
    KyNang: ['ReactJS', 'JavaScript', 'Figma', 'Git']
  },
  {
    MaTin: 40, TieuDe: 'Thực tập sinh AI / Computer Vision',
    MaDoanhNghiep: 30, TenDoanhNghiep: 'Rikkeisoft',
    LinkLogo: 'assets/logos/rikkeisoft.svg',
    MaLinhVuc: 3, TenLinhVuc: 'Trí tuệ nhân tạo / Machine Learning',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-03-28', TrangThai: 'DANG_TUYEN', LuotXem: 1190, NgayTao: '2026-12-16',
    KyNang: ['Python', 'Machine Learning', 'Git']
  },
  {
    MaTin: 41, TieuDe: 'Intern Quản trị CSDL & Hạ tầng thanh toán',
    MaDoanhNghiep: 31, TenDoanhNghiep: 'NAPAS',
    LinkLogo: 'assets/logos/napas.svg',
    MaLinhVuc: 19, TenLinhVuc: 'Quản trị cơ sở dữ liệu (DBA / SQL)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 920, NgayTao: '2026-12-16',
    KyNang: ['SQL', 'Linux', 'Java']
  },
  {
    MaTin: 42, TieuDe: 'Thực tập sinh Web PHP / Laravel & UI/UX',
    MaDoanhNghiep: 32, TenDoanhNghiep: 'Sun* Inc. (Sun Asterisk)',
    LinkLogo: 'assets/logos/sunasterisk.svg',
    MaLinhVuc: 18, TenLinhVuc: 'Lập trình PHP / Laravel',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 8, HanNop: '2027-03-30', TrangThai: 'DANG_TUYEN', LuotXem: 1380, NgayTao: '2026-12-16',
    KyNang: ['PHP / Laravel', 'JavaScript', 'SQL', 'Git']
  },
  {
    MaTin: 43, TieuDe: 'Backend PHP / Node.js Intern (Remote)',
    MaDoanhNghiep: 33, TenDoanhNghiep: 'NFQ Asia',
    LinkLogo: 'assets/logos/nfq.svg',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web (Frontend/Backend/Fullstack)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TU_XA', ThoiGianThang: 4, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 3, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 1140, NgayTao: '2026-12-17',
    KyNang: ['PHP / Laravel', 'Node.js', 'Docker', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 44, TieuDe: 'StarCamp Software Engineer Intern (React/Java)',
    MaDoanhNghiep: 34, TenDoanhNghiep: 'NAB Innovation Centre Vietnam',
    LinkLogo: 'assets/logos/nab.svg',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web (Frontend/Backend/Fullstack)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '8-10 triệu',
    SoLuong: 10, HanNop: '2027-04-05', TrangThai: 'DANG_TUYEN', LuotXem: 2150, NgayTao: '2026-12-17',
    KyNang: ['ReactJS', 'Java', 'Spring Boot', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 45, TieuDe: 'Agile Software Developer Intern (.NET / Java)',
    MaDoanhNghiep: 35, TenDoanhNghiep: 'Axon Active Vietnam',
    LinkLogo: 'assets/logos/axonactive.svg',
    MaLinhVuc: 14, TenLinhVuc: 'Lập trình .NET / C# / ASP.NET',
    MaTinhThanh: 4, TenTinhThanh: 'Cần Thơ',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2027-03-28', TrangThai: 'DANG_TUYEN', LuotXem: 1050, NgayTao: '2026-12-17',
    KyNang: ['C#', 'ASP.NET', 'Java', 'Git']
  },
  {
    MaTin: 46, TieuDe: 'Thực tập sinh Fullstack E-Commerce (.NET/React)',
    MaDoanhNghiep: 36, TenDoanhNghiep: 'Haravan',
    LinkLogo: 'assets/logos/haravan.svg',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web (Frontend/Backend/Fullstack)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-03-20', TrangThai: 'DANG_TUYEN', LuotXem: 970, NgayTao: '2026-12-17',
    KyNang: ['C#', 'ReactJS', 'SQL', 'Git']
  },
  {
    MaTin: 47, TieuDe: 'Product & SaaS Web Developer Intern',
    MaDoanhNghiep: 37, TenDoanhNghiep: 'Base.vn',
    LinkLogo: 'assets/logos/basevn.svg',
    MaLinhVuc: 1, TenLinhVuc: 'Lập trình Web (Frontend/Backend/Fullstack)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-03-30', TrangThai: 'DANG_TUYEN', LuotXem: 1080, NgayTao: '2026-12-18',
    KyNang: ['JavaScript', 'Node.js', 'SQL', 'Git']
  },
  {
    MaTin: 48, TieuDe: 'Thực tập sinh Mobile iOS / Flutter (POS)',
    MaDoanhNghiep: 38, TenDoanhNghiep: 'KiotViet (Citigo)',
    LinkLogo: 'assets/logos/kiotviet.svg',
    MaLinhVuc: 2, TenLinhVuc: 'Lập trình Mobile (iOS / Android / Flutter)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-04-02', TrangThai: 'DANG_TUYEN', LuotXem: 1120, NgayTao: '2026-12-18',
    KyNang: ['Swift / iOS', 'Flutter', 'Git']
  },
  {
    MaTin: 49, TieuDe: 'Embedded Linux & 5G Telecom Intern',
    MaDoanhNghiep: 39, TenDoanhNghiep: 'DEK Technologies (Endava)',
    LinkLogo: 'assets/logos/dek.svg',
    MaLinhVuc: 12, TenLinhVuc: 'Hệ thống nhúng & IoT (Embedded)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '7-9 triệu',
    SoLuong: 4, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 1240, NgayTao: '2026-12-18',
    KyNang: ['Linux', 'Python', 'Docker', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 50, TieuDe: 'Fullstack .NET / ReactJS Intern (Đà Nẵng)',
    MaDoanhNghiep: 40, TenDoanhNghiep: 'Orient Software',
    LinkLogo: 'assets/logos/orient.svg',
    MaLinhVuc: 14, TenLinhVuc: 'Lập trình .NET / C# / ASP.NET',
    MaTinhThanh: 3, TenTinhThanh: 'Đà Nẵng',
    HinhThucLamViec: 'TU_XA', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2027-04-12', TrangThai: 'DANG_TUYEN', LuotXem: 1340, NgayTao: '2026-12-18',
    KyNang: ['C#', 'ASP.NET', 'ReactJS', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 51, TieuDe: 'Thực tập sinh Mobile Android (Kotlin) - Siêu ứng dụng',
    MaDoanhNghiep: 17, TenDoanhNghiep: 'MoMo (M_Service)',
    LinkLogo: 'assets/logos/momo.svg',
    MaLinhVuc: 2, TenLinhVuc: 'Lập trình Mobile (iOS / Android / Flutter)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 1203, NgayTao: '2026-12-14',
    KyNang: ['Kotlin / Android', 'Java', 'Git']
  },
  {
    MaTin: 52, TieuDe: 'Mobile iOS Intern (Swift / SwiftUI)',
    MaDoanhNghiep: 19, TenDoanhNghiep: 'Grab Vietnam',
    LinkLogo: 'assets/logos/grab.svg',
    MaLinhVuc: 2, TenLinhVuc: 'Lập trình Mobile (iOS / Android / Flutter)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 4, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 1276, NgayTao: '2026-12-15',
    KyNang: ['Swift / iOS', 'Git', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 53, TieuDe: 'Thực tập sinh AI / Generative AI & LLM',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 3, TenLinhVuc: 'Trí tuệ nhân tạo / Machine Learning',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 1349, NgayTao: '2026-12-16',
    KyNang: ['Python', 'Machine Learning', 'Git']
  },
  {
    MaTin: 54, TieuDe: 'AI Engineer Intern (NLP & Recommendation)',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 3, TenLinhVuc: 'Trí tuệ nhân tạo / Machine Learning',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 6, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 442, NgayTao: '2026-12-17',
    KyNang: ['Python', 'Machine Learning', 'SQL']
  },
  {
    MaTin: 55, TieuDe: 'Thực tập sinh Machine Learning (Fintech Risk)',
    MaDoanhNghiep: 17, TenDoanhNghiep: 'MoMo (M_Service)',
    LinkLogo: 'assets/logos/momo.svg',
    MaLinhVuc: 3, TenLinhVuc: 'Trí tuệ nhân tạo / Machine Learning',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 2, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 515, NgayTao: '2026-12-18',
    KyNang: ['Python', 'Machine Learning', 'SQL']
  },
  {
    MaTin: 56, TieuDe: 'Data Engineer Intern (ETL & Big Data)',
    MaDoanhNghiep: 19, TenDoanhNghiep: 'Grab Vietnam',
    LinkLogo: 'assets/logos/grab.svg',
    MaLinhVuc: 4, TenLinhVuc: 'Dữ liệu (Data Analyst / Data Engineer)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 3, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 588, NgayTao: '2026-12-10',
    KyNang: ['Python', 'SQL', 'Docker']
  },
  {
    MaTin: 57, TieuDe: 'Thực tập sinh Data Analyst (Digital Banking)',
    MaDoanhNghiep: 26, TenDoanhNghiep: 'Techcombank Digital',
    LinkLogo: 'assets/logos/techcombank.svg',
    MaLinhVuc: 4, TenLinhVuc: 'Dữ liệu (Data Analyst / Data Engineer)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 661, NgayTao: '2026-12-12',
    KyNang: ['SQL', 'Power BI', 'Python']
  },
  {
    MaTin: 58, TieuDe: 'Data Analyst Intern (Zalo / Game Analytics)',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 4, TenLinhVuc: 'Dữ liệu (Data Analyst / Data Engineer)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 734, NgayTao: '2026-12-14',
    KyNang: ['SQL', 'Python', 'Power BI']
  },
  {
    MaTin: 59, TieuDe: 'Thực tập sinh QA / Software Tester (Katalon)',
    MaDoanhNghiep: 23, TenDoanhNghiep: 'Katalon',
    LinkLogo: 'assets/logos/katalon.svg',
    MaLinhVuc: 5, TenLinhVuc: 'Kiểm thử phần mềm (Tester / QA)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 6, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 807, NgayTao: '2026-12-15',
    KyNang: ['Manual Testing', 'Selenium', 'Git']
  },
  {
    MaTin: 60, TieuDe: 'Intern Kiểm thử phần mềm (Manual & API Testing)',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 5, TenLinhVuc: 'Kiểm thử phần mềm (Tester / QA)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 2, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 880, NgayTao: '2026-12-16',
    KyNang: ['Manual Testing', 'SQL', 'Git']
  },
  {
    MaTin: 61, TieuDe: 'QA / Tester Intern (Web & Mobile App)',
    MaDoanhNghiep: 40, TenDoanhNghiep: 'Orient Software',
    LinkLogo: 'assets/logos/orient.svg',
    MaLinhVuc: 5, TenLinhVuc: 'Kiểm thử phần mềm (Tester / QA)',
    MaTinhThanh: 3, TenTinhThanh: 'Đà Nẵng',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 3, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 953, NgayTao: '2026-12-17',
    KyNang: ['Manual Testing', 'Selenium', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 62, TieuDe: 'Thực tập sinh DevOps / CI-CD Pipeline',
    MaDoanhNghiep: 28, TenDoanhNghiep: 'VPBank Technology',
    LinkLogo: 'assets/logos/vpbank.svg',
    MaLinhVuc: 6, TenLinhVuc: 'DevOps / Cloud Computing',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 1026, NgayTao: '2026-12-18',
    KyNang: ['Docker', 'Linux', 'Git']
  },
  {
    MaTin: 63, TieuDe: 'DevOps & AWS Cloud Intern',
    MaDoanhNghiep: 26, TenDoanhNghiep: 'Techcombank Digital',
    LinkLogo: 'assets/logos/techcombank.svg',
    MaLinhVuc: 6, TenLinhVuc: 'DevOps / Cloud Computing',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 5, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 1099, NgayTao: '2026-12-10',
    KyNang: ['Docker', 'Linux', 'Python']
  },
  {
    MaTin: 64, TieuDe: 'Platform & DevOps Engineer Intern',
    MaDoanhNghiep: 34, TenDoanhNghiep: 'NAB Innovation Centre Vietnam',
    LinkLogo: 'assets/logos/nab.svg',
    MaLinhVuc: 6, TenLinhVuc: 'DevOps / Cloud Computing',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-9 triệu',
    SoLuong: 6, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 1172, NgayTao: '2026-12-12',
    KyNang: ['Docker', 'Linux', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 65, TieuDe: 'Intern DevOps / Container & Kubernetes',
    MaDoanhNghiep: 6, TenDoanhNghiep: 'CMC Global',
    LinkLogo: 'assets/logos/cmc.png',
    MaLinhVuc: 6, TenLinhVuc: 'DevOps / Cloud Computing',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 1245, NgayTao: '2026-12-14',
    KyNang: ['Docker', 'Linux', 'Git']
  },
  {
    MaTin: 66, TieuDe: 'Thực tập sinh An toàn thông tin (SOC Analyst)',
    MaDoanhNghiep: 8, TenDoanhNghiep: 'VNPT IT',
    LinkLogo: 'assets/logos/vnpt.png',
    MaLinhVuc: 7, TenLinhVuc: 'An toàn thông tin (Cyber Security)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 3, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 1318, NgayTao: '2026-12-15',
    KyNang: ['Linux', 'Python', 'Git']
  },
  {
    MaTin: 67, TieuDe: 'Cyber Security Intern (Bảo mật hạ tầng thanh toán)',
    MaDoanhNghiep: 31, TenDoanhNghiep: 'NAPAS',
    LinkLogo: 'assets/logos/napas.svg',
    MaLinhVuc: 7, TenLinhVuc: 'An toàn thông tin (Cyber Security)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 1391, NgayTao: '2026-12-16',
    KyNang: ['Linux', 'SQL', 'Python']
  },
  {
    MaTin: 68, TieuDe: 'Information Security & Pentest Intern',
    MaDoanhNghiep: 26, TenDoanhNghiep: 'Techcombank Digital',
    LinkLogo: 'assets/logos/techcombank.svg',
    MaLinhVuc: 7, TenLinhVuc: 'An toàn thông tin (Cyber Security)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 5, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 484, NgayTao: '2026-12-17',
    KyNang: ['Linux', 'Python', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 69, TieuDe: 'Thực tập sinh Hạ tầng mạng & Viễn thông',
    MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions',
    LinkLogo: 'assets/logos/viettel.png',
    MaLinhVuc: 8, TenLinhVuc: 'Mạng / Hạ tầng / IT Support',
    MaTinhThanh: 5, TenTinhThanh: 'Hải Phòng',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 6, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 557, NgayTao: '2026-12-18',
    KyNang: ['Linux', 'Git']
  },
  {
    MaTin: 70, TieuDe: 'Intern Quản trị mạng & Hệ thống (Network Ops)',
    MaDoanhNghiep: 8, TenDoanhNghiep: 'VNPT IT',
    LinkLogo: 'assets/logos/vnpt.png',
    MaLinhVuc: 8, TenLinhVuc: 'Mạng / Hạ tầng / IT Support',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 2, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 630, NgayTao: '2026-12-10',
    KyNang: ['Linux', 'Docker']
  },
  {
    MaTin: 71, TieuDe: 'Thực tập sinh IT Support & Infrastructure',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 8, TenLinhVuc: 'Mạng / Hạ tầng / IT Support',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-4 triệu',
    SoLuong: 3, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 703, NgayTao: '2026-12-12',
    KyNang: ['Linux', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 72, TieuDe: 'Network & Telecom Infrastructure Intern',
    MaDoanhNghiep: 22, TenDoanhNghiep: 'TMA Solutions',
    LinkLogo: 'assets/logos/tma.svg',
    MaLinhVuc: 8, TenLinhVuc: 'Mạng / Hạ tầng / IT Support',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 4, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 776, NgayTao: '2026-12-14',
    KyNang: ['Linux', 'Python', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 73, TieuDe: 'Thực tập sinh Hệ thống mạng & IT Support',
    MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC',
    LinkLogo: 'assets/logos/misa.png',
    MaLinhVuc: 8, TenLinhVuc: 'Mạng / Hạ tầng / IT Support',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-4 triệu',
    SoLuong: 5, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 849, NgayTao: '2026-12-15',
    KyNang: ['Linux', 'SQL']
  },
  {
    MaTin: 74, TieuDe: 'Thực tập sinh Lập trình Game Unity (C#)',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 9, TenLinhVuc: 'Game / Đồ họa (Unity / Unreal)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 922, NgayTao: '2026-12-16',
    KyNang: ['C#', 'Git', 'Cấu trúc dữ liệu & giải thuật']
  },
  {
    MaTin: 75, TieuDe: 'Intern Game Developer (Unity / 3D Graphics)',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 9, TenLinhVuc: 'Game / Đồ họa (Unity / Unreal)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 995, NgayTao: '2026-12-17',
    KyNang: ['C#', 'Git', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 76, TieuDe: 'Unity / Mobile Game Developer Intern',
    MaDoanhNghiep: 30, TenDoanhNghiep: 'Rikkeisoft',
    LinkLogo: 'assets/logos/rikkeisoft.svg',
    MaLinhVuc: 9, TenLinhVuc: 'Game / Đồ họa (Unity / Unreal)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 3, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 1068, NgayTao: '2026-12-18',
    KyNang: ['C#', 'Git']
  },
  {
    MaTin: 77, TieuDe: 'Thực tập sinh Đồ họa Game & Interactive 3D',
    MaDoanhNghiep: 32, TenDoanhNghiep: 'Sun* Inc. (Sun Asterisk)',
    LinkLogo: 'assets/logos/sunasterisk.svg',
    MaLinhVuc: 9, TenLinhVuc: 'Game / Đồ họa (Unity / Unreal)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 4, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 1141, NgayTao: '2026-12-10',
    KyNang: ['C#', 'Figma', 'Git']
  },
  {
    MaTin: 78, TieuDe: 'Game & Graphics Programming Intern (C#/C++)',
    MaDoanhNghiep: 22, TenDoanhNghiep: 'TMA Solutions',
    LinkLogo: 'assets/logos/tma.svg',
    MaLinhVuc: 9, TenLinhVuc: 'Game / Đồ họa (Unity / Unreal)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 1214, NgayTao: '2026-12-12',
    KyNang: ['C#', 'Cấu trúc dữ liệu & giải thuật', 'Git']
  },
  {
    MaTin: 79, TieuDe: 'Thực tập sinh Business Analyst (BA) - Dự án phần mềm',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 10, TenLinhVuc: 'Business Analyst / Quản lý dự án IT',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 6, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 1287, NgayTao: '2026-12-14',
    KyNang: ['SQL', 'Figma', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 80, TieuDe: 'IT Business Analyst Intern (ERP / SaaS)',
    MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC',
    LinkLogo: 'assets/logos/misa.png',
    MaLinhVuc: 10, TenLinhVuc: 'Business Analyst / Quản lý dự án IT',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 2, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 1360, NgayTao: '2026-12-15',
    KyNang: ['SQL', 'Power BI', 'Figma']
  },
  {
    MaTin: 81, TieuDe: 'Business Analyst / Agile Project Intern',
    MaDoanhNghiep: 11, TenDoanhNghiep: 'NashTech',
    LinkLogo: 'assets/logos/nashtech.png',
    MaLinhVuc: 10, TenLinhVuc: 'Business Analyst / Quản lý dự án IT',
    MaTinhThanh: 3, TenTinhThanh: 'Đà Nẵng',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 3, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 453, NgayTao: '2026-12-16',
    KyNang: ['SQL', 'Tiếng Anh giao tiếp', 'Figma']
  },
  {
    MaTin: 82, TieuDe: 'Digital Banking Business Analyst Intern',
    MaDoanhNghiep: 26, TenDoanhNghiep: 'Techcombank Digital',
    LinkLogo: 'assets/logos/techcombank.svg',
    MaLinhVuc: 10, TenLinhVuc: 'Business Analyst / Quản lý dự án IT',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 526, NgayTao: '2026-12-17',
    KyNang: ['SQL', 'Power BI', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 83, TieuDe: 'Product & IT Project Coordinator Intern',
    MaDoanhNghiep: 37, TenDoanhNghiep: 'Base.vn',
    LinkLogo: 'assets/logos/basevn.svg',
    MaLinhVuc: 10, TenLinhVuc: 'Business Analyst / Quản lý dự án IT',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 599, NgayTao: '2026-12-18',
    KyNang: ['SQL', 'Figma', 'Git']
  },
  {
    MaTin: 84, TieuDe: 'Thực tập sinh UI/UX & Product Design (Figma)',
    MaDoanhNghiep: 32, TenDoanhNghiep: 'Sun* Inc. (Sun Asterisk)',
    LinkLogo: 'assets/logos/sunasterisk.svg',
    MaLinhVuc: 11, TenLinhVuc: 'Thiết kế UI/UX & Product Design',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 6, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 672, NgayTao: '2026-12-10',
    KyNang: ['Figma', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 85, TieuDe: 'Product Design Intern (UI/UX Fintech App)',
    MaDoanhNghiep: 17, TenDoanhNghiep: 'MoMo (M_Service)',
    LinkLogo: 'assets/logos/momo.svg',
    MaLinhVuc: 11, TenLinhVuc: 'Thiết kế UI/UX & Product Design',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 2, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 745, NgayTao: '2026-12-12',
    KyNang: ['Figma', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 86, TieuDe: 'UI/UX Designer Intern (E-Commerce Web/App)',
    MaDoanhNghiep: 3, TenDoanhNghiep: 'Tiki Corporation',
    LinkLogo: 'assets/logos/tiki.png',
    MaLinhVuc: 11, TenLinhVuc: 'Thiết kế UI/UX & Product Design',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 3, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 818, NgayTao: '2026-12-14',
    KyNang: ['Figma', 'JavaScript']
  },
  {
    MaTin: 87, TieuDe: 'Thực tập sinh Thiết kế giao diện UI/UX (Zalo)',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 11, TenLinhVuc: 'Thiết kế UI/UX & Product Design',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 4, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 891, NgayTao: '2026-12-15',
    KyNang: ['Figma']
  },
  {
    MaTin: 88, TieuDe: 'UI/UX Designer Intern (Omnichannel SaaS)',
    MaDoanhNghiep: 36, TenDoanhNghiep: 'Haravan',
    LinkLogo: 'assets/logos/haravan.svg',
    MaLinhVuc: 11, TenLinhVuc: 'Thiết kế UI/UX & Product Design',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 5, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 964, NgayTao: '2026-12-16',
    KyNang: ['Figma', 'JavaScript']
  },
  {
    MaTin: 89, TieuDe: 'Thực tập sinh Embedded C/C++ & IoT Gateway',
    MaDoanhNghiep: 22, TenDoanhNghiep: 'TMA Solutions',
    LinkLogo: 'assets/logos/tma.svg',
    MaLinhVuc: 12, TenLinhVuc: 'Hệ thống nhúng & IoT (Embedded)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 6, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 1037, NgayTao: '2026-12-17',
    KyNang: ['Linux', 'Python', 'Git']
  },
  {
    MaTin: 90, TieuDe: 'Intern Hệ thống nhúng & Thiết bị IoT 5G',
    MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions',
    LinkLogo: 'assets/logos/viettel.png',
    MaLinhVuc: 12, TenLinhVuc: 'Hệ thống nhúng & IoT (Embedded)',
    MaTinhThanh: 5, TenTinhThanh: 'Hải Phòng',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 1110, NgayTao: '2026-12-18',
    KyNang: ['Linux', 'Python', 'Git']
  },
  {
    MaTin: 91, TieuDe: 'Thực tập sinh IoT Platform & Smart City',
    MaDoanhNghiep: 8, TenDoanhNghiep: 'VNPT IT',
    LinkLogo: 'assets/logos/vnpt.png',
    MaLinhVuc: 12, TenLinhVuc: 'Hệ thống nhúng & IoT (Embedded)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 3, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 1183, NgayTao: '2026-12-10',
    KyNang: ['Linux', 'Python', 'Docker']
  },
  {
    MaTin: 92, TieuDe: 'Automotive Embedded Software Intern',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 12, TenLinhVuc: 'Hệ thống nhúng & IoT (Embedded)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 1256, NgayTao: '2026-12-12',
    KyNang: ['Linux', 'Cấu trúc dữ liệu & giải thuật', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 93, TieuDe: 'Blockchain / Smart Contract Intern (Solidity)',
    MaDoanhNghiep: 30, TenDoanhNghiep: 'Rikkeisoft',
    LinkLogo: 'assets/logos/rikkeisoft.svg',
    MaLinhVuc: 13, TenLinhVuc: 'Blockchain / Web3 Developer',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 1329, NgayTao: '2026-12-14',
    KyNang: ['JavaScript', 'Node.js', 'Git']
  },
  {
    MaTin: 94, TieuDe: 'Web3 & Distributed Ledger Intern',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 13, TenLinhVuc: 'Blockchain / Web3 Developer',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 422, NgayTao: '2026-12-15',
    KyNang: ['JavaScript', 'Node.js', 'Cấu trúc dữ liệu & giải thuật']
  },
  {
    MaTin: 95, TieuDe: 'Blockchain & Web3 Developer Intern',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 13, TenLinhVuc: 'Blockchain / Web3 Developer',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 495, NgayTao: '2026-12-16',
    KyNang: ['JavaScript', 'Node.js', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 96, TieuDe: 'Thực tập sinh Blockchain / DeFi & Smart Contract',
    MaDoanhNghiep: 6, TenDoanhNghiep: 'CMC Global',
    LinkLogo: 'assets/logos/cmc.png',
    MaLinhVuc: 13, TenLinhVuc: 'Blockchain / Web3 Developer',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 3, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 568, NgayTao: '2026-12-17',
    KyNang: ['JavaScript', 'Python', 'Git']
  },
  {
    MaTin: 97, TieuDe: 'Web3 Fullstack Developer Intern (Ethereum/React)',
    MaDoanhNghiep: 32, TenDoanhNghiep: 'Sun* Inc. (Sun Asterisk)',
    LinkLogo: 'assets/logos/sunasterisk.svg',
    MaLinhVuc: 13, TenLinhVuc: 'Blockchain / Web3 Developer',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TU_XA', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 641, NgayTao: '2026-12-18',
    KyNang: ['ReactJS', 'Node.js', 'Git']
  },
  {
    MaTin: 98, TieuDe: 'Thực tập sinh .NET / C# / ASP.NET Core',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 14, TenLinhVuc: 'Lập trình .NET / C# / ASP.NET',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 5, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 714, NgayTao: '2026-12-10',
    KyNang: ['C#', 'ASP.NET', 'SQL']
  },
  {
    MaTin: 99, TieuDe: 'Intern Backend .NET / Azure',
    MaDoanhNghiep: 11, TenDoanhNghiep: 'NashTech',
    LinkLogo: 'assets/logos/nashtech.png',
    MaLinhVuc: 14, TenLinhVuc: 'Lập trình .NET / C# / ASP.NET',
    MaTinhThanh: 3, TenTinhThanh: 'Đà Nẵng',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 6, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 787, NgayTao: '2026-12-12',
    KyNang: ['C#', 'ASP.NET', 'SQL', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 100, TieuDe: 'Backend .NET Core Intern (E-Commerce)',
    MaDoanhNghiep: 36, TenDoanhNghiep: 'Haravan',
    LinkLogo: 'assets/logos/haravan.svg',
    MaLinhVuc: 14, TenLinhVuc: 'Lập trình .NET / C# / ASP.NET',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 860, NgayTao: '2026-12-14',
    KyNang: ['C#', 'ASP.NET', 'SQL', 'Git']
  },
  {
    MaTin: 101, TieuDe: 'Thực tập sinh Java / Spring Boot Microservices',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 15, TenLinhVuc: 'Lập trình Java / Spring Boot',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 3, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 933, NgayTao: '2026-12-15',
    KyNang: ['Java', 'Spring Boot', 'SQL']
  },
  {
    MaTin: 102, TieuDe: 'Java Spring Boot Engineer Intern',
    MaDoanhNghiep: 34, TenDoanhNghiep: 'NAB Innovation Centre Vietnam',
    LinkLogo: 'assets/logos/nab.svg',
    MaLinhVuc: 15, TenLinhVuc: 'Lập trình Java / Spring Boot',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-9 triệu',
    SoLuong: 4, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 1006, NgayTao: '2026-12-16',
    KyNang: ['Java', 'Spring Boot', 'Git', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 103, TieuDe: 'Thực tập sinh Backend Java Core Banking',
    MaDoanhNghiep: 27, TenDoanhNghiep: 'MB Bank (Khối Số)',
    LinkLogo: 'assets/logos/mbbank.svg',
    MaLinhVuc: 15, TenLinhVuc: 'Lập trình Java / Spring Boot',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 1079, NgayTao: '2026-12-17',
    KyNang: ['Java', 'Spring Boot', 'SQL']
  },
  {
    MaTin: 104, TieuDe: 'Java Backend Intern (Digital Banking)',
    MaDoanhNghiep: 29, TenDoanhNghiep: 'ACB Digital',
    LinkLogo: 'assets/logos/acb.svg',
    MaLinhVuc: 15, TenLinhVuc: 'Lập trình Java / Spring Boot',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 1152, NgayTao: '2026-12-18',
    KyNang: ['Java', 'Spring Boot', 'Docker']
  },
  {
    MaTin: 105, TieuDe: 'Agile Java / Spring Boot Developer Intern',
    MaDoanhNghiep: 35, TenDoanhNghiep: 'Axon Active Vietnam',
    LinkLogo: 'assets/logos/axonactive.svg',
    MaLinhVuc: 15, TenLinhVuc: 'Lập trình Java / Spring Boot',
    MaTinhThanh: 4, TenTinhThanh: 'Cần Thơ',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 1225, NgayTao: '2026-12-10',
    KyNang: ['Java', 'Spring Boot', 'Git']
  },
  {
    MaTin: 106, TieuDe: 'Node.js / TypeScript Backend Intern',
    MaDoanhNghiep: 33, TenDoanhNghiep: 'NFQ Asia',
    LinkLogo: 'assets/logos/nfq.svg',
    MaLinhVuc: 16, TenLinhVuc: 'Lập trình Node.js / TypeScript',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 1298, NgayTao: '2026-12-12',
    KyNang: ['Node.js', 'JavaScript', 'SQL', 'Git']
  },
  {
    MaTin: 107, TieuDe: 'Thực tập sinh Node.js / TypeScript SaaS',
    MaDoanhNghiep: 37, TenDoanhNghiep: 'Base.vn',
    LinkLogo: 'assets/logos/basevn.svg',
    MaLinhVuc: 16, TenLinhVuc: 'Lập trình Node.js / TypeScript',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 4, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 1371, NgayTao: '2026-12-14',
    KyNang: ['Node.js', 'JavaScript', 'Git']
  },
  {
    MaTin: 108, TieuDe: 'Backend Node.js / NestJS Intern',
    MaDoanhNghiep: 16, TenDoanhNghiep: 'SOTATEK',
    LinkLogo: 'assets/logos/sotatek.png',
    MaLinhVuc: 16, TenLinhVuc: 'Lập trình Node.js / TypeScript',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 464, NgayTao: '2026-12-15',
    KyNang: ['Node.js', 'JavaScript', 'Docker']
  },
  {
    MaTin: 109, TieuDe: 'Node.js / TypeScript Fullstack Intern',
    MaDoanhNghiep: 9, TenDoanhNghiep: 'Lazada Vietnam',
    LinkLogo: 'assets/logos/lazada.png',
    MaLinhVuc: 16, TenLinhVuc: 'Lập trình Node.js / TypeScript',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 537, NgayTao: '2026-12-16',
    KyNang: ['Node.js', 'ReactJS', 'Git']
  },
  {
    MaTin: 110, TieuDe: 'Thực tập sinh Backend Python / FastAPI',
    MaDoanhNghiep: 4, TenDoanhNghiep: 'Shopee Vietnam',
    LinkLogo: 'assets/logos/shopee.png',
    MaLinhVuc: 17, TenLinhVuc: 'Lập trình Python / Django / FastAPI',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 2, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 610, NgayTao: '2026-12-17',
    KyNang: ['Python', 'SQL', 'Docker']
  },
  {
    MaTin: 111, TieuDe: 'Python Backend Intern (Django / AI API)',
    MaDoanhNghiep: 15, TenDoanhNghiep: 'VinBigdata',
    LinkLogo: 'assets/logos/vinbigdata.png',
    MaLinhVuc: 17, TenLinhVuc: 'Lập trình Python / Django / FastAPI',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 683, NgayTao: '2026-12-18',
    KyNang: ['Python', 'Docker', 'Git']
  },
  {
    MaTin: 112, TieuDe: 'Thực tập sinh Python / FastAPI & Crawler',
    MaDoanhNghiep: 24, TenDoanhNghiep: 'Cốc Cốc',
    LinkLogo: 'assets/logos/coccoc.svg',
    MaLinhVuc: 17, TenLinhVuc: 'Lập trình Python / Django / FastAPI',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 756, NgayTao: '2026-12-10',
    KyNang: ['Python', 'Linux', 'SQL']
  },
  {
    MaTin: 113, TieuDe: 'Intern Python / Django Web Services',
    MaDoanhNghiep: 6, TenDoanhNghiep: 'CMC Global',
    LinkLogo: 'assets/logos/cmc.png',
    MaLinhVuc: 17, TenLinhVuc: 'Lập trình Python / Django / FastAPI',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 829, NgayTao: '2026-12-12',
    KyNang: ['Python', 'SQL', 'Git']
  },
  {
    MaTin: 114, TieuDe: 'Python Backend Developer Intern (FastAPI)',
    MaDoanhNghiep: 30, TenDoanhNghiep: 'Rikkeisoft',
    LinkLogo: 'assets/logos/rikkeisoft.svg',
    MaLinhVuc: 17, TenLinhVuc: 'Lập trình Python / Django / FastAPI',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 6, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 902, NgayTao: '2026-12-14',
    KyNang: ['Python', 'Docker', 'Git']
  },
  {
    MaTin: 115, TieuDe: 'Python / Django Software Engineer Intern',
    MaDoanhNghiep: 10, TenDoanhNghiep: 'KMS Technology',
    LinkLogo: 'assets/logos/kms.png',
    MaLinhVuc: 17, TenLinhVuc: 'Lập trình Python / Django / FastAPI',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 2, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 975, NgayTao: '2026-12-15',
    KyNang: ['Python', 'SQL', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 116, TieuDe: 'Thực tập sinh PHP / Laravel (Dự án Châu Âu)',
    MaDoanhNghiep: 33, TenDoanhNghiep: 'NFQ Asia',
    LinkLogo: 'assets/logos/nfq.svg',
    MaLinhVuc: 18, TenLinhVuc: 'Lập trình PHP / Laravel',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 1048, NgayTao: '2026-12-16',
    KyNang: ['PHP / Laravel', 'SQL', 'Git', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 117, TieuDe: 'PHP / Laravel Web Developer Intern',
    MaDoanhNghiep: 30, TenDoanhNghiep: 'Rikkeisoft',
    LinkLogo: 'assets/logos/rikkeisoft.svg',
    MaLinhVuc: 18, TenLinhVuc: 'Lập trình PHP / Laravel',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 4, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 1121, NgayTao: '2026-12-17',
    KyNang: ['PHP / Laravel', 'JavaScript', 'SQL']
  },
  {
    MaTin: 118, TieuDe: 'Thực tập sinh Backend PHP / Laravel',
    MaDoanhNghiep: 16, TenDoanhNghiep: 'SOTATEK',
    LinkLogo: 'assets/logos/sotatek.png',
    MaLinhVuc: 18, TenLinhVuc: 'Lập trình PHP / Laravel',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 5, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 1194, NgayTao: '2026-12-18',
    KyNang: ['PHP / Laravel', 'SQL', 'Git']
  },
  {
    MaTin: 119, TieuDe: 'PHP / Laravel Intern (Hệ thống quản lý bán hàng)',
    MaDoanhNghiep: 38, TenDoanhNghiep: 'KiotViet (Citigo)',
    LinkLogo: 'assets/logos/kiotviet.svg',
    MaLinhVuc: 18, TenLinhVuc: 'Lập trình PHP / Laravel',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 6, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 1267, NgayTao: '2026-12-10',
    KyNang: ['PHP / Laravel', 'SQL', 'Docker']
  },
  {
    MaTin: 120, TieuDe: 'Fullstack PHP / Laravel Intern',
    MaDoanhNghiep: 37, TenDoanhNghiep: 'Base.vn',
    LinkLogo: 'assets/logos/basevn.svg',
    MaLinhVuc: 18, TenLinhVuc: 'Lập trình PHP / Laravel',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 1340, NgayTao: '2026-12-12',
    KyNang: ['PHP / Laravel', 'JavaScript', 'Git']
  },
  {
    MaTin: 121, TieuDe: 'Thực tập sinh Quản trị CSDL (DBA / Oracle / SQL)',
    MaDoanhNghiep: 26, TenDoanhNghiep: 'Techcombank Digital',
    LinkLogo: 'assets/logos/techcombank.svg',
    MaLinhVuc: 19, TenLinhVuc: 'Quản trị cơ sở dữ liệu (DBA / SQL)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 433, NgayTao: '2026-12-14',
    KyNang: ['SQL', 'Linux', 'Python']
  },
  {
    MaTin: 122, TieuDe: 'Database Administrator Intern (SQL Server / PostgreSQL)',
    MaDoanhNghiep: 27, TenDoanhNghiep: 'MB Bank (Khối Số)',
    LinkLogo: 'assets/logos/mbbank.svg',
    MaLinhVuc: 19, TenLinhVuc: 'Quản trị cơ sở dữ liệu (DBA / SQL)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 4, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 506, NgayTao: '2026-12-15',
    KyNang: ['SQL', 'Linux']
  },
  {
    MaTin: 123, TieuDe: 'DBA & SQL Performance Intern (Fintech)',
    MaDoanhNghiep: 21, TenDoanhNghiep: 'VNPAY',
    LinkLogo: 'assets/logos/vnpay.svg',
    MaLinhVuc: 19, TenLinhVuc: 'Quản trị cơ sở dữ liệu (DBA / SQL)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 579, NgayTao: '2026-12-16',
    KyNang: ['SQL', 'Linux', 'Git']
  },
  {
    MaTin: 124, TieuDe: 'Thực tập sinh Quản trị cơ sở dữ liệu lớn',
    MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions',
    LinkLogo: 'assets/logos/viettel.png',
    MaLinhVuc: 19, TenLinhVuc: 'Quản trị cơ sở dữ liệu (DBA / SQL)',
    MaTinhThanh: 5, TenTinhThanh: 'Hải Phòng',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 6, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 652, NgayTao: '2026-12-17',
    KyNang: ['SQL', 'Linux']
  },
  {
    MaTin: 125, TieuDe: 'SQL & Database Intern (SaaS Enterprise)',
    MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC',
    LinkLogo: 'assets/logos/misa.png',
    MaLinhVuc: 19, TenLinhVuc: 'Quản trị cơ sở dữ liệu (DBA / SQL)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 2, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 725, NgayTao: '2026-12-18',
    KyNang: ['SQL', 'C#']
  },
  {
    MaTin: 126, TieuDe: 'Thực tập sinh Cloud AWS / Azure Engineer',
    MaDoanhNghiep: 6, TenDoanhNghiep: 'CMC Global',
    LinkLogo: 'assets/logos/cmc.png',
    MaLinhVuc: 20, TenLinhVuc: 'Kỹ sư Cloud (AWS / Azure / GCP)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 3, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 798, NgayTao: '2026-12-10',
    KyNang: ['Docker', 'Linux', 'Python']
  },
  {
    MaTin: 127, TieuDe: 'Cloud Infrastructure Intern (AWS / GCP)',
    MaDoanhNghiep: 12, TenDoanhNghiep: 'Samsung SDS Vietnam',
    LinkLogo: 'assets/logos/samsung.png',
    MaLinhVuc: 20, TenLinhVuc: 'Kỹ sư Cloud (AWS / Azure / GCP)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 871, NgayTao: '2026-12-12',
    KyNang: ['Docker', 'Linux', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 128, TieuDe: 'Cloud Engineer Intern (AWS / Terraform)',
    MaDoanhNghiep: 34, TenDoanhNghiep: 'NAB Innovation Centre Vietnam',
    LinkLogo: 'assets/logos/nab.svg',
    MaLinhVuc: 20, TenLinhVuc: 'Kỹ sư Cloud (AWS / Azure / GCP)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-9 triệu',
    SoLuong: 5, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 944, NgayTao: '2026-12-14',
    KyNang: ['Docker', 'Linux', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 129, TieuDe: 'AWS Cloud & Serverless Intern',
    MaDoanhNghiep: 33, TenDoanhNghiep: 'NFQ Asia',
    LinkLogo: 'assets/logos/nfq.svg',
    MaLinhVuc: 20, TenLinhVuc: 'Kỹ sư Cloud (AWS / Azure / GCP)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 1017, NgayTao: '2026-12-15',
    KyNang: ['Docker', 'Node.js', 'Linux']
  },
  {
    MaTin: 130, TieuDe: 'Data Science Intern (Pricing & Forecasting)',
    MaDoanhNghiep: 4, TenDoanhNghiep: 'Shopee Vietnam',
    LinkLogo: 'assets/logos/shopee.png',
    MaLinhVuc: 21, TenLinhVuc: 'Khoa học dữ liệu (Data Science)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 2, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 1090, NgayTao: '2026-12-16',
    KyNang: ['Python', 'Machine Learning', 'SQL']
  },
  {
    MaTin: 131, TieuDe: 'Thực tập sinh Khoa học dữ liệu (Credit Scoring)',
    MaDoanhNghiep: 17, TenDoanhNghiep: 'MoMo (M_Service)',
    LinkLogo: 'assets/logos/momo.svg',
    MaLinhVuc: 21, TenLinhVuc: 'Khoa học dữ liệu (Data Science)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 1163, NgayTao: '2026-12-17',
    KyNang: ['Python', 'Machine Learning', 'SQL']
  },
  {
    MaTin: 132, TieuDe: 'Data Scientist Intern (Big Data & Analytics)',
    MaDoanhNghiep: 15, TenDoanhNghiep: 'VinBigdata',
    LinkLogo: 'assets/logos/vinbigdata.png',
    MaLinhVuc: 21, TenLinhVuc: 'Khoa học dữ liệu (Data Science)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 1236, NgayTao: '2026-12-18',
    KyNang: ['Python', 'Machine Learning', 'Power BI']
  },
  {
    MaTin: 133, TieuDe: 'Data Science Intern (Digital Banking)',
    MaDoanhNghiep: 28, TenDoanhNghiep: 'VPBank Technology',
    LinkLogo: 'assets/logos/vpbank.svg',
    MaLinhVuc: 21, TenLinhVuc: 'Khoa học dữ liệu (Data Science)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 1309, NgayTao: '2026-12-10',
    KyNang: ['Python', 'SQL', 'Power BI']
  },
  {
    MaTin: 134, TieuDe: 'Data Scientist Intern (Retail & PropTech)',
    MaDoanhNghiep: 25, TenDoanhNghiep: 'One Mount Group',
    LinkLogo: 'assets/logos/onemount.svg',
    MaLinhVuc: 21, TenLinhVuc: 'Khoa học dữ liệu (Data Science)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 1382, NgayTao: '2026-12-12',
    KyNang: ['Python', 'Machine Learning', 'SQL']
  },
  {
    MaTin: 135, TieuDe: 'Computer Vision & NLP Research Intern',
    MaDoanhNghiep: 15, TenDoanhNghiep: 'VinBigdata',
    LinkLogo: 'assets/logos/vinbigdata.png',
    MaLinhVuc: 22, TenLinhVuc: 'Thị giác máy tính & NLP (Computer Vision)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 2, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 475, NgayTao: '2026-12-14',
    KyNang: ['Python', 'Machine Learning', 'Git']
  },
  {
    MaTin: 136, TieuDe: 'Thực tập sinh Thị giác máy tính (OCR / Vision AI)',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 22, TenLinhVuc: 'Thị giác máy tính & NLP (Computer Vision)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 3, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 548, NgayTao: '2026-12-15',
    KyNang: ['Python', 'Machine Learning', 'Docker']
  },
  {
    MaTin: 137, TieuDe: 'NLP & Speech AI Intern (Zalo AI)',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 22, TenLinhVuc: 'Thị giác máy tính & NLP (Computer Vision)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 4, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 621, NgayTao: '2026-12-16',
    KyNang: ['Python', 'Machine Learning', 'Cấu trúc dữ liệu & giải thuật']
  },
  {
    MaTin: 138, TieuDe: 'Computer Vision Intern (Map & Geo AI)',
    MaDoanhNghiep: 19, TenDoanhNghiep: 'Grab Vietnam',
    LinkLogo: 'assets/logos/grab.svg',
    MaLinhVuc: 22, TenLinhVuc: 'Thị giác máy tính & NLP (Computer Vision)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 5, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 694, NgayTao: '2026-12-17',
    KyNang: ['Python', 'Machine Learning', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 139, TieuDe: 'AI Computer Vision Intern (Dự án Nhật Bản)',
    MaDoanhNghiep: 30, TenDoanhNghiep: 'Rikkeisoft',
    LinkLogo: 'assets/logos/rikkeisoft.svg',
    MaLinhVuc: 22, TenLinhVuc: 'Thị giác máy tính & NLP (Computer Vision)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 6, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 767, NgayTao: '2026-12-18',
    KyNang: ['Python', 'Machine Learning', 'Git']
  },
  {
    MaTin: 140, TieuDe: 'Thực tập sinh Tư vấn triển khai SAP / ERP',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 23, TenLinhVuc: 'ERP / SAP / CRM Consultant',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 840, NgayTao: '2026-12-10',
    KyNang: ['SQL', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 141, TieuDe: 'ERP / CRM Implementation Consultant Intern',
    MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC',
    LinkLogo: 'assets/logos/misa.png',
    MaLinhVuc: 23, TenLinhVuc: 'ERP / SAP / CRM Consultant',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 3, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 913, NgayTao: '2026-12-12',
    KyNang: ['SQL', 'Power BI']
  },
  {
    MaTin: 142, TieuDe: 'SAP / ERP Functional Consultant Intern',
    MaDoanhNghiep: 12, TenDoanhNghiep: 'Samsung SDS Vietnam',
    LinkLogo: 'assets/logos/samsung.png',
    MaLinhVuc: 23, TenLinhVuc: 'ERP / SAP / CRM Consultant',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 986, NgayTao: '2026-12-14',
    KyNang: ['SQL', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 143, TieuDe: 'Thực tập sinh ERP / Dynamics 365 & CRM',
    MaDoanhNghiep: 6, TenDoanhNghiep: 'CMC Global',
    LinkLogo: 'assets/logos/cmc.png',
    MaLinhVuc: 23, TenLinhVuc: 'ERP / SAP / CRM Consultant',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 1059, NgayTao: '2026-12-15',
    KyNang: ['SQL', 'C#', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 144, TieuDe: 'SaaS ERP & CRM Solution Consultant Intern',
    MaDoanhNghiep: 37, TenDoanhNghiep: 'Base.vn',
    LinkLogo: 'assets/logos/basevn.svg',
    MaLinhVuc: 23, TenLinhVuc: 'ERP / SAP / CRM Consultant',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 6, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 1132, NgayTao: '2026-12-16',
    KyNang: ['SQL', 'Power BI']
  },
  {
    MaTin: 145, TieuDe: 'CRM & Omnichannel Solution Intern',
    MaDoanhNghiep: 36, TenDoanhNghiep: 'Haravan',
    LinkLogo: 'assets/logos/haravan.svg',
    MaLinhVuc: 23, TenLinhVuc: 'ERP / SAP / CRM Consultant',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 2, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 1205, NgayTao: '2026-12-17',
    KyNang: ['SQL', 'JavaScript']
  },
  {
    MaTin: 146, TieuDe: 'Junior System Architecture & Cloud Design Intern',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 24, TenLinhVuc: 'Kiến trúc hệ thống (System Architect)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 1278, NgayTao: '2026-12-18',
    KyNang: ['Docker', 'Java', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 147, TieuDe: 'System Architect Trainee (High-Scale Backend)',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 24, TenLinhVuc: 'Kiến trúc hệ thống (System Architect)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 4, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 1351, NgayTao: '2026-12-10',
    KyNang: ['Java', 'Docker', 'Cấu trúc dữ liệu & giải thuật']
  },
  {
    MaTin: 148, TieuDe: 'Solution & System Architecture Intern',
    MaDoanhNghiep: 26, TenDoanhNghiep: 'Techcombank Digital',
    LinkLogo: 'assets/logos/techcombank.svg',
    MaLinhVuc: 24, TenLinhVuc: 'Kiến trúc hệ thống (System Architect)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 5, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 444, NgayTao: '2026-12-12',
    KyNang: ['Docker', 'Java', 'SQL']
  },
  {
    MaTin: 149, TieuDe: 'Enterprise Architecture Intern (Banking Platform)',
    MaDoanhNghiep: 34, TenDoanhNghiep: 'NAB Innovation Centre Vietnam',
    LinkLogo: 'assets/logos/nab.svg',
    MaLinhVuc: 24, TenLinhVuc: 'Kiến trúc hệ thống (System Architect)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-9 triệu',
    SoLuong: 6, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 517, NgayTao: '2026-12-14',
    KyNang: ['Java', 'Docker', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 150, TieuDe: 'Thực tập sinh Kiến trúc hệ thống & Giải pháp số',
    MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions',
    LinkLogo: 'assets/logos/viettel.png',
    MaLinhVuc: 24, TenLinhVuc: 'Kiến trúc hệ thống (System Architect)',
    MaTinhThanh: 5, TenTinhThanh: 'Hải Phòng',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 590, NgayTao: '2026-12-15',
    KyNang: ['Linux', 'Docker', 'SQL']
  },
  {
    MaTin: 151, TieuDe: 'System Design & Distributed Architecture Intern',
    MaDoanhNghiep: 22, TenDoanhNghiep: 'TMA Solutions',
    LinkLogo: 'assets/logos/tma.svg',
    MaLinhVuc: 24, TenLinhVuc: 'Kiến trúc hệ thống (System Architect)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-6 triệu',
    SoLuong: 3, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 663, NgayTao: '2026-12-16',
    KyNang: ['Java', 'Docker', 'Linux']
  },
  {
    MaTin: 152, TieuDe: 'Automation QA Engineer Intern (Selenium / Playwright)',
    MaDoanhNghiep: 10, TenDoanhNghiep: 'KMS Technology',
    LinkLogo: 'assets/logos/kms.png',
    MaLinhVuc: 25, TenLinhVuc: 'Tự động hóa kiểm thử (Automation QA)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 736, NgayTao: '2026-12-17',
    KyNang: ['Selenium', 'Java', 'Git']
  },
  {
    MaTin: 153, TieuDe: 'Thực tập sinh Tự động hóa kiểm thử (Automation QA)',
    MaDoanhNghiep: 11, TenDoanhNghiep: 'NashTech',
    LinkLogo: 'assets/logos/nashtech.png',
    MaLinhVuc: 25, TenLinhVuc: 'Tự động hóa kiểm thử (Automation QA)',
    MaTinhThanh: 3, TenTinhThanh: 'Đà Nẵng',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 809, NgayTao: '2026-12-18',
    KyNang: ['Selenium', 'JavaScript', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 154, TieuDe: 'Automation Testing Intern (Selenium / Appium)',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 25, TenLinhVuc: 'Tự động hóa kiểm thử (Automation QA)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 6, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 882, NgayTao: '2026-12-10',
    KyNang: ['Selenium', 'Manual Testing', 'Java']
  },
  {
    MaTin: 155, TieuDe: 'QA Automation Intern (Cypress / Selenium)',
    MaDoanhNghiep: 33, TenDoanhNghiep: 'NFQ Asia',
    LinkLogo: 'assets/logos/nfq.svg',
    MaLinhVuc: 25, TenLinhVuc: 'Tự động hóa kiểm thử (Automation QA)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 2, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 955, NgayTao: '2026-12-12',
    KyNang: ['Selenium', 'JavaScript', 'Git']
  },
  {
    MaTin: 156, TieuDe: 'Automation QA Intern (Web & API Testing)',
    MaDoanhNghiep: 40, TenDoanhNghiep: 'Orient Software',
    LinkLogo: 'assets/logos/orient.svg',
    MaLinhVuc: 25, TenLinhVuc: 'Tự động hóa kiểm thử (Automation QA)',
    MaTinhThanh: 3, TenTinhThanh: 'Đà Nẵng',
    HinhThucLamViec: 'TU_XA', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 3, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 1028, NgayTao: '2026-12-14',
    KyNang: ['Selenium', 'Python', 'Git']
  },
  {
    MaTin: 157, TieuDe: 'Site Reliability Engineer (SRE) Intern',
    MaDoanhNghiep: 2, TenDoanhNghiep: 'VNG Corporation',
    LinkLogo: 'assets/logos/vng.png',
    MaLinhVuc: 26, TenLinhVuc: 'Kỹ sư độ tin cậy hệ thống (SRE)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 4, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 1101, NgayTao: '2026-12-15',
    KyNang: ['Linux', 'Docker', 'Python']
  },
  {
    MaTin: 158, TieuDe: 'SRE / Production Reliability Intern (Fintech)',
    MaDoanhNghiep: 17, TenDoanhNghiep: 'MoMo (M_Service)',
    LinkLogo: 'assets/logos/momo.svg',
    MaLinhVuc: 26, TenLinhVuc: 'Kỹ sư độ tin cậy hệ thống (SRE)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 1174, NgayTao: '2026-12-16',
    KyNang: ['Linux', 'Docker', 'SQL']
  },
  {
    MaTin: 159, TieuDe: 'Site Reliability Engineering Intern',
    MaDoanhNghiep: 19, TenDoanhNghiep: 'Grab Vietnam',
    LinkLogo: 'assets/logos/grab.svg',
    MaLinhVuc: 26, TenLinhVuc: 'Kỹ sư độ tin cậy hệ thống (SRE)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-9 triệu',
    SoLuong: 6, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 1247, NgayTao: '2026-12-17',
    KyNang: ['Linux', 'Docker', 'Python', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 160, TieuDe: 'SRE & Observability Intern (Cloud Banking)',
    MaDoanhNghiep: 26, TenDoanhNghiep: 'Techcombank Digital',
    LinkLogo: 'assets/logos/techcombank.svg',
    MaLinhVuc: 26, TenLinhVuc: 'Kỹ sư độ tin cậy hệ thống (SRE)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 2, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 1320, NgayTao: '2026-12-18',
    KyNang: ['Linux', 'Docker', 'Python']
  },
  {
    MaTin: 161, TieuDe: 'SRE Intern (E-Commerce High Availability)',
    MaDoanhNghiep: 4, TenDoanhNghiep: 'Shopee Vietnam',
    LinkLogo: 'assets/logos/shopee.png',
    MaLinhVuc: 26, TenLinhVuc: 'Kỹ sư độ tin cậy hệ thống (SRE)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '5-8 triệu',
    SoLuong: 3, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 1393, NgayTao: '2026-12-10',
    KyNang: ['Linux', 'Docker', 'Git']
  },
  {
    MaTin: 162, TieuDe: 'Reliability Engineering (SRE) Intern',
    MaDoanhNghiep: 34, TenDoanhNghiep: 'NAB Innovation Centre Vietnam',
    LinkLogo: 'assets/logos/nab.svg',
    MaLinhVuc: 26, TenLinhVuc: 'Kỹ sư độ tin cậy hệ thống (SRE)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-9 triệu',
    SoLuong: 4, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 486, NgayTao: '2026-12-12',
    KyNang: ['Linux', 'Docker', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 163, TieuDe: 'Thực tập sinh Quản trị hệ thống Linux Server',
    MaDoanhNghiep: 7, TenDoanhNghiep: 'Viettel Solutions',
    LinkLogo: 'assets/logos/viettel.png',
    MaLinhVuc: 27, TenLinhVuc: 'Quản trị hệ thống Linux / Windows Server',
    MaTinhThanh: 5, TenTinhThanh: 'Hải Phòng',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 5, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 559, NgayTao: '2026-12-14',
    KyNang: ['Linux', 'Docker']
  },
  {
    MaTin: 164, TieuDe: 'System Admin Intern (Linux / Windows Server)',
    MaDoanhNghiep: 8, TenDoanhNghiep: 'VNPT IT',
    LinkLogo: 'assets/logos/vnpt.png',
    MaLinhVuc: 27, TenLinhVuc: 'Quản trị hệ thống Linux / Windows Server',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 6, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 632, NgayTao: '2026-12-15',
    KyNang: ['Linux', 'SQL']
  },
  {
    MaTin: 165, TieuDe: 'System Administrator Intern (Payment Infrastructure)',
    MaDoanhNghiep: 21, TenDoanhNghiep: 'VNPAY',
    LinkLogo: 'assets/logos/vnpay.svg',
    MaLinhVuc: 27, TenLinhVuc: 'Quản trị hệ thống Linux / Windows Server',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 2, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 705, NgayTao: '2026-12-16',
    KyNang: ['Linux', 'Docker', 'SQL']
  },
  {
    MaTin: 166, TieuDe: 'Quản trị hệ thống Linux / Core Server Intern',
    MaDoanhNghiep: 31, TenDoanhNghiep: 'NAPAS',
    LinkLogo: 'assets/logos/napas.svg',
    MaLinhVuc: 27, TenLinhVuc: 'Quản trị hệ thống Linux / Windows Server',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 778, NgayTao: '2026-12-17',
    KyNang: ['Linux', 'SQL']
  },
  {
    MaTin: 167, TieuDe: 'Linux & Enterprise Server Admin Intern',
    MaDoanhNghiep: 12, TenDoanhNghiep: 'Samsung SDS Vietnam',
    LinkLogo: 'assets/logos/samsung.png',
    MaLinhVuc: 27, TenLinhVuc: 'Quản trị hệ thống Linux / Windows Server',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 4, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 851, NgayTao: '2026-12-18',
    KyNang: ['Linux', 'Docker', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 168, TieuDe: 'Thực tập sinh Vận hành hệ thống Linux / Windows',
    MaDoanhNghiep: 27, TenDoanhNghiep: 'MB Bank (Khối Số)',
    LinkLogo: 'assets/logos/mbbank.svg',
    MaLinhVuc: 27, TenLinhVuc: 'Quản trị hệ thống Linux / Windows Server',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 5, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 924, NgayTao: '2026-12-10',
    KyNang: ['Linux', 'Python']
  },
  {
    MaTin: 169, TieuDe: 'Frontend Developer Intern (ReactJS / TypeScript)',
    MaDoanhNghiep: 9, TenDoanhNghiep: 'Lazada Vietnam',
    LinkLogo: 'assets/logos/lazada.png',
    MaLinhVuc: 28, TenLinhVuc: 'Lập trình Frontend (React / Vue / Angular)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 997, NgayTao: '2026-12-12',
    KyNang: ['ReactJS', 'JavaScript', 'Git']
  },
  {
    MaTin: 170, TieuDe: 'Thực tập sinh Frontend React / Vue.js',
    MaDoanhNghiep: 4, TenDoanhNghiep: 'Shopee Vietnam',
    LinkLogo: 'assets/logos/shopee.png',
    MaLinhVuc: 28, TenLinhVuc: 'Lập trình Frontend (React / Vue / Angular)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 2, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 1070, NgayTao: '2026-12-14',
    KyNang: ['ReactJS', 'JavaScript', 'Git']
  },
  {
    MaTin: 171, TieuDe: 'Frontend Engineer Intern (React / Micro-frontend)',
    MaDoanhNghiep: 34, TenDoanhNghiep: 'NAB Innovation Centre Vietnam',
    LinkLogo: 'assets/logos/nab.svg',
    MaLinhVuc: 28, TenLinhVuc: 'Lập trình Frontend (React / Vue / Angular)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-8 triệu',
    SoLuong: 3, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 1143, NgayTao: '2026-12-15',
    KyNang: ['ReactJS', 'JavaScript', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 172, TieuDe: 'Frontend Intern (ReactJS / Vue / Angular)',
    MaDoanhNghiep: 32, TenDoanhNghiep: 'Sun* Inc. (Sun Asterisk)',
    LinkLogo: 'assets/logos/sunasterisk.svg',
    MaLinhVuc: 28, TenLinhVuc: 'Lập trình Frontend (React / Vue / Angular)',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-6 triệu',
    SoLuong: 4, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 1216, NgayTao: '2026-12-16',
    KyNang: ['ReactJS', 'JavaScript', 'Figma']
  },
  {
    MaTin: 173, TieuDe: 'Thực tập sinh Frontend Web (React / Next.js)',
    MaDoanhNghiep: 3, TenDoanhNghiep: 'Tiki Corporation',
    LinkLogo: 'assets/logos/tiki.png',
    MaLinhVuc: 28, TenLinhVuc: 'Lập trình Frontend (React / Vue / Angular)',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 5, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 1289, NgayTao: '2026-12-17',
    KyNang: ['ReactJS', 'JavaScript', 'Git']
  },
  {
    MaTin: 174, TieuDe: 'Backend Microservices Intern (Java / Go)',
    MaDoanhNghiep: 18, TenDoanhNghiep: 'ZaloPay (ZION)',
    LinkLogo: 'assets/logos/zalopay.svg',
    MaLinhVuc: 29, TenLinhVuc: 'Lập trình Backend Microservices',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 6, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 1362, NgayTao: '2026-12-18',
    KyNang: ['Java', 'Spring Boot', 'Docker']
  },
  {
    MaTin: 175, TieuDe: 'Microservices Backend Engineer Intern',
    MaDoanhNghiep: 19, TenDoanhNghiep: 'Grab Vietnam',
    LinkLogo: 'assets/logos/grab.svg',
    MaLinhVuc: 29, TenLinhVuc: 'Lập trình Backend Microservices',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 6, CoLuong: true, MucHoTro: '6-9 triệu',
    SoLuong: 2, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 455, NgayTao: '2026-12-10',
    KyNang: ['Java', 'Docker', 'SQL', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 176, TieuDe: 'Thực tập sinh Backend Microservices (Spring Cloud)',
    MaDoanhNghiep: 27, TenDoanhNghiep: 'MB Bank (Khối Số)',
    LinkLogo: 'assets/logos/mbbank.svg',
    MaLinhVuc: 29, TenLinhVuc: 'Lập trình Backend Microservices',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 3, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 528, NgayTao: '2026-12-12',
    KyNang: ['Java', 'Spring Boot', 'Docker']
  },
  {
    MaTin: 177, TieuDe: 'Backend Microservices Intern (Digital Banking)',
    MaDoanhNghiep: 28, TenDoanhNghiep: 'VPBank Technology',
    LinkLogo: 'assets/logos/vpbank.svg',
    MaLinhVuc: 29, TenLinhVuc: 'Lập trình Backend Microservices',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 4, HanNop: '2027-03-15', TrangThai: 'DANG_TUYEN', LuotXem: 601, NgayTao: '2026-12-14',
    KyNang: ['Java', 'Spring Boot', 'Docker']
  },
  {
    MaTin: 178, TieuDe: 'Microservices Backend Intern (Node.js / Java)',
    MaDoanhNghiep: 20, TenDoanhNghiep: 'Be Group',
    LinkLogo: 'assets/logos/begroup.svg',
    MaLinhVuc: 29, TenLinhVuc: 'Lập trình Backend Microservices',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'KET_HOP', ThoiGianThang: 4, CoLuong: true, MucHoTro: '5-7 triệu',
    SoLuong: 5, HanNop: '2027-03-25', TrangThai: 'DANG_TUYEN', LuotXem: 674, NgayTao: '2026-12-15',
    KyNang: ['Node.js', 'Docker', 'SQL']
  },
  {
    MaTin: 179, TieuDe: 'Thực tập sinh IT Helpdesk & Quản trị vận hành',
    MaDoanhNghiep: 1, TenDoanhNghiep: 'FPT Software',
    LinkLogo: 'assets/logos/fpt.png',
    MaLinhVuc: 30, TenLinhVuc: 'IT Helpdesk / Quản trị vận hành',
    MaTinhThanh: 1, TenTinhThanh: 'TP. Hồ Chí Minh',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-4 triệu',
    SoLuong: 6, HanNop: '2027-03-31', TrangThai: 'DANG_TUYEN', LuotXem: 747, NgayTao: '2026-12-16',
    KyNang: ['Linux', 'Tiếng Anh giao tiếp']
  },
  {
    MaTin: 180, TieuDe: 'IT Helpdesk & Technical Support Intern',
    MaDoanhNghiep: 5, TenDoanhNghiep: 'MISA JSC',
    LinkLogo: 'assets/logos/misa.png',
    MaLinhVuc: 30, TenLinhVuc: 'IT Helpdesk / Quản trị vận hành',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-4 triệu',
    SoLuong: 2, HanNop: '2027-04-10', TrangThai: 'DANG_TUYEN', LuotXem: 820, NgayTao: '2026-12-17',
    KyNang: ['SQL', 'Linux']
  },
  {
    MaTin: 181, TieuDe: 'Thực tập sinh Vận hành hệ thống thanh toán (IT Ops)',
    MaDoanhNghiep: 21, TenDoanhNghiep: 'VNPAY',
    LinkLogo: 'assets/logos/vnpay.svg',
    MaLinhVuc: 30, TenLinhVuc: 'IT Helpdesk / Quản trị vận hành',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 3, HanNop: '2027-04-20', TrangThai: 'DANG_TUYEN', LuotXem: 893, NgayTao: '2026-12-18',
    KyNang: ['SQL', 'Linux']
  },
  {
    MaTin: 182, TieuDe: 'IT Operations & Service Desk Intern',
    MaDoanhNghiep: 28, TenDoanhNghiep: 'VPBank Technology',
    LinkLogo: 'assets/logos/vpbank.svg',
    MaLinhVuc: 30, TenLinhVuc: 'IT Helpdesk / Quản trị vận hành',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 4, CoLuong: true, MucHoTro: '4-5 triệu',
    SoLuong: 4, HanNop: '2027-04-30', TrangThai: 'DANG_TUYEN', LuotXem: 966, NgayTao: '2026-12-10',
    KyNang: ['Linux', 'SQL']
  },
  {
    MaTin: 183, TieuDe: 'IT Helpdesk & Workplace Support Intern',
    MaDoanhNghiep: 25, TenDoanhNghiep: 'One Mount Group',
    LinkLogo: 'assets/logos/onemount.svg',
    MaLinhVuc: 30, TenLinhVuc: 'IT Helpdesk / Quản trị vận hành',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 5, HanNop: '2027-05-15', TrangThai: 'DANG_TUYEN', LuotXem: 1039, NgayTao: '2026-12-12',
    KyNang: ['Linux', 'Git']
  },
  {
    MaTin: 184, TieuDe: 'Thực tập sinh Hỗ trợ kỹ thuật & Vận hành SaaS',
    MaDoanhNghiep: 38, TenDoanhNghiep: 'KiotViet (Citigo)',
    LinkLogo: 'assets/logos/kiotviet.svg',
    MaLinhVuc: 30, TenLinhVuc: 'IT Helpdesk / Quản trị vận hành',
    MaTinhThanh: 2, TenTinhThanh: 'Hà Nội',
    HinhThucLamViec: 'TAI_CHO', ThoiGianThang: 3, CoLuong: true, MucHoTro: '3-5 triệu',
    SoLuong: 6, HanNop: '2027-02-28', TrangThai: 'DANG_TUYEN', LuotXem: 1112, NgayTao: '2026-12-14',
    KyNang: ['SQL', 'JavaScript']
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
  TongDoanhNghiep: 40,
  TinDangTuyen: 184,
  TongDonUngTuyen: 3200,
  DonDat: 412,
  SinhVienDaCoNoiThucTap: 380
};