/* ==========================================================================
   Gana Design — Kho Tài Nguyên Đồ Hoạ VIP 2TB (199K Trọn Đời)
   Payment configuration (VietQR) & structured real folder inventory
   ========================================================================== */

export const VAULT_PAYMENT_CONFIG = {
  PRODUCT_NAME: 'Kho Tài Nguyên Đồ Hoạ VIP 2TB – Trọn Đời',
  ORIGINAL_PRICE: 1500000,
  PRICE: 199000,
  CURRENCY: 'VND',
  // Cấu hình tài khoản nhận chuyển khoản VietQR (thay bằng số TK thực tế của bạn)
  BANK_ID: 'MB', // Mã ngân hàng chuẩn VietQR: MB, VCB, TCB, ACB, BIDV, VPB, TPB, VIB...
  BANK_NAME: 'MB Bank (Ngân hàng Quân Đội)',
  ACCOUNT_NO: '0902979699',
  ACCOUNT_NAME: 'NGUYEN HOANG NAM',
  QR_TEMPLATE: 'compact2',
  ZALO_URL: 'https://zalo.me/0902979699',
  FORMSPREE_ENDPOINT: 'https://formspree.io/f/meorjqjg',
};

export function buildVietQrUrl(transferMemo) {
  const { BANK_ID, ACCOUNT_NO, QR_TEMPLATE, PRICE, ACCOUNT_NAME } = VAULT_PAYMENT_CONFIG;
  const params = new URLSearchParams({
    amount: String(PRICE),
    addInfo: transferMemo,
    accountName: ACCOUNT_NAME,
  });
  return `https://img.vietqr.io/image/${encodeURIComponent(BANK_ID)}-${encodeURIComponent(ACCOUNT_NO)}-${encodeURIComponent(QR_TEMPLATE)}.png?${params.toString()}`;
}

export const VAULT_CATEGORIES = [
  {
    id: 'tools',
    label: 'Công cụ & Hiệu ứng Thiết kế',
    shortLabel: 'Công cụ & Hiệu ứng',
    count: '8 bộ lớn',
    desc: 'Bộ hiệu ứng chữ 3D/Kim loại/Neon dựng sẵn, preset màu, tool hỗ trợ Corel và hơn 10.000 họa tiết PNG tách nền sắc nét giúp tăng tốc thiết kế gấp 5 lần.',
    folders: [
      { name: 'Style VIP (AI + PSD)', formats: 'AI, PSD, ASL', note: 'Hàng trăm bộ style hiệu ứng chữ & khối áp dụng chỉ với 1 click' },
      { name: 'Text Effect Photoshop', formats: 'PSD Smart Object', note: 'Thay chữ tự động trong 5 giây, giữ nguyên đổ bóng & ánh kim' },
      { name: 'Text Effect Illustrator', formats: 'AI Vector', note: 'Hiệu ứng chữ vector sắc nét, phóng to không vỡ cho in ấn khổ lớn' },
      { name: 'Tool Corel', formats: 'CDR, GMS Plugin', note: 'Bộ macro & công cụ hỗ trợ dàn trang, bình file in nhanh trên CorelDRAW' },
      { name: 'Photoshop Presets', formats: 'ABR, GRD, PAT, ATN', note: 'Brush, Gradient, Pattern và Action chỉnh ảnh chuyên nghiệp' },
      { name: 'Kho 10.000 PNG VIP tách nền', formats: 'PNG Transparent', note: 'Vật thể, ánh sáng, pháo hoa, thực phẩm, nhân vật tách nền sạch 100%' },
      { name: 'Hoa văn & Hoa Decor', formats: 'AI, EPS, PNG', note: 'Họa tiết truyền thống, hoa đào, hoa mai, hoa sen và họa tiết hiện đại' },
      { name: 'Khung Viền Trang Trí', formats: 'AI, CDR, PSD', note: 'Khung viền cổ điển, khung vàng kim, khung bằng khen & thiệp mời' },
    ],
  },
  {
    id: 'events',
    label: 'Sự kiện, Lễ Tết & Doanh nghiệp',
    shortLabel: 'Sự kiện & Lễ Tết',
    count: '9 bộ lớn',
    desc: 'Kho file thiết kế sự kiện thực chiến cho doanh nghiệp, cơ quan và agency — cập nhật liên tục trọn bộ ấn phẩm Tết 2024, 2025, 2026 chuẩn in bạt và màn hình LED.',
    folders: [
      { name: 'Bộ ấn phẩm New Year (2024, 2025, 2026)', formats: 'AI, PSD, CDR', note: 'Banner chúc mừng năm mới, lịch Tết, bao lì xì, backdrop xuân' },
      { name: 'Year End Party', formats: 'AI, PSD', note: 'Backdrop tiệc tất niên, standee check-in, thiệp mời gala dinner' },
      { name: 'Team Building', formats: 'AI, CDR, PSD', note: 'Backdrop bãi biển, cờ phướn, áo đồng phục, băng rôn cổ vũ' },
      { name: 'Key Visual', formats: 'PSD, AI', note: 'Bố cục chủ đạo sự kiện, hội nghị khách hàng, lễ ra mắt sản phẩm' },
      { name: 'LED Cổng Chào', formats: 'CDR, AI, PSD', note: 'Thiết kế cổng chào sự kiện, sân khấu LED tỷ lệ rộng chuẩn nét' },
      { name: 'Họp Lớp', formats: 'PSD, AI, CDR', note: 'Phông nền họp lớp kỷ niệm 10–30 năm, backdrop chụp ảnh kỷ yếu' },
      { name: 'Hội Thi - Văn Nghệ', formats: 'PSD, CDR', note: 'Phông sân khấu liên hoan văn nghệ, hội diễn chào mừng lễ lớn' },
      { name: 'Mẫu Giấy Khen', formats: 'CDR, AI, PSD', note: 'Đa dạng mẫu bằng khen, giấy chứng nhận, vinh danh nhân viên xuất sắc' },
      { name: 'Huy hiệu', formats: 'AI, CDR, EPS', note: 'Bộ vector huy hiệu, logo sự kiện, tem chứng nhận cao cấp' },
    ],
  },
  {
    id: 'business',
    label: 'Kinh doanh, F&B & Đời sống',
    shortLabel: 'Kinh doanh & F&B',
    count: '8 bộ lớn',
    desc: 'Hàng nghìn mẫu thực tế phục vụ cửa hàng, nhà hàng, tiệc gia đình, trường học và dịch vụ quảng cáo in ấn có thể sửa tên, đổi giá và bàn giao ngay.',
    folders: [
      { name: 'Menu Nhà Hàng - Ăn Uống', formats: 'AI, PSD, CDR', note: 'Menu quán ăn, trà sữa, cà phê, BBQ, lẩu nướng, dimsum đa phong cách' },
      { name: 'Sinh Nhật', formats: 'PSD, AI', note: 'Phông sinh nhật bé trai/bé gái, backdrop người lớn, hashtag cầm tay' },
      { name: 'Mừng Thọ', formats: 'CDR, PSD', note: 'Phông bạt mừng thọ 70–90 tuổi, câu đối, tranh chúc thọ truyền thống' },
      { name: 'Mầm Non', formats: 'AI, CDR, PSD', note: 'Băng rôn tuyển sinh, trang trí lớp học, lễ khai giảng & tổng kết' },
      { name: 'Thể Thao', formats: 'AI, PSD, CDR', note: 'Poster giải bóng đá, pickleball, cầu lông, bảng tỷ số & huy chương' },
      { name: 'Ô tô', formats: 'PSD, AI', note: 'Banner showroom ô tô, gara chăm sóc xe, detailing & khuyến mãi bảo dưỡng' },
      { name: 'Karaoke', formats: 'PSD, CDR', note: 'Biển hiệu, banner ưu đãi phòng hát, thực đơn & voucher giải trí' },
      { name: 'Mã Đáo Thành Công', formats: 'PSD, AI, JPEG HD', note: 'Bộ tranh & họa tiết Mã Đáo Thành Công sắc nét dùng cho lịch, quà tặng' },
    ],
  },
  {
    id: 'prints',
    label: 'Tranh In Ấn Khổ Lớn & Văn Hóa',
    shortLabel: 'Tranh & Văn Hóa',
    count: '6 bộ lớn',
    desc: 'Bộ sưu tập tranh in khổ lớn độ phân giải cao, tư liệu văn hóa – tuyên truyền chính thống và kho ảnh JPEG HD, video nền sân khấu cực kỳ giá trị cho nhà in.',
    folders: [
      { name: 'Tranh Tường Các Chủ Đề', formats: 'PSD, TIFF, JPEG HD', note: 'Tranh phong cảnh, sơn thủy, 3D dán tường khổ lớn không vỡ hạt' },
      { name: 'Tranh Cổ Động', formats: 'CDR, AI, PSD', note: 'Tranh tuyên truyền lễ lớn, an toàn giao thông, bảo vệ môi trường' },
      { name: 'Tư liệu Hồ Chí Minh', formats: 'PNG, PSD, Vector', note: 'Tư liệu chuẩn mực cho phông hội trường, triển lãm và ngày lễ kỷ niệm' },
      { name: 'Phật Giáo - Vu Lan Báo Hiếu', formats: 'PSD, CDR, AI', note: 'Phông lễ Vu Lan, Phật Đản, hoa sen, tranh trúc chỉ trang nghiêm' },
      { name: 'Thiên Chúa Giáo', formats: 'PSD, AI, CDR', note: 'Ấn phẩm Giáng Sinh, Phục Sinh, thiệp lễ và tranh trang trí nhà thờ' },
      { name: 'Kho ảnh JPEG HD & Video nền chất lượng cao', formats: 'JPEG HD, MP4 4K', note: 'Ảnh nền chất lượng cao & video loop trình chiếu màn hình LED sự kiện' },
    ],
  },
];
