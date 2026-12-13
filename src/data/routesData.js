/* ==========================================================================
   Gana Design — SEO Multi-Page Route Definitions
   Shared between runtime History API router (src/main.js) and build-time
   static HTML prerenderer (scripts/prerender-routes.mjs).
   ========================================================================== */

export const SITE_ORIGIN = 'https://www.ganadesign.com';

export const SEO_ROUTES = {
  '/': {
    path: '/',
    canonical: `${SITE_ORIGIN}/`,
    title: 'Gana Design | Thiết Kế Logo, Bao Bì & Nhận Diện Thương Hiệu',
    description:
      'Gana Design chuyên thiết kế Logo, Bộ nhận diện thương hiệu, Bao bì, Catalogue và Banner chuyên nghiệp. Hơn 230+ dự án thực tế, bàn giao file gốc & bảo hành trọn đời.',
    isHome: true,
    focusSection: 'trang-chu',
    portfolioCategory: 'all',
    servicePreselect: 'Logo & Nhận diện',
  },
  '/dich-vu/thiet-ke-logo': {
    path: '/dich-vu/thiet-ke-logo',
    canonical: `${SITE_ORIGIN}/dich-vu/thiet-ke-logo`,
    title: 'Thiết Kế Logo & Nhận Diện Thương Hiệu Độc Bản | Gana Design',
    description:
      'Dịch vụ thiết kế Logo độc bản & Bộ nhận diện thương hiệu chuyên nghiệp tại Gana Design. Hơn 80+ mẫu thực tế, bàn giao đủ file Vector AI/EPS/PDF và bảo hành trọn đời.',
    isHome: false,
    eyebrow: 'Dịch vụ chuyên sâu • Thiết kế Logo',
    h1: 'Dịch Vụ Thiết Kế Logo & Bộ Nhận Diện Thương Hiệu Độc Bản',
    lead: 'Sáng tạo biểu tượng mang dấu ấn riêng, cân đối tỷ lệ hình học và quy chuẩn màu sắc chuẩn bảo hộ — kèm hơn 80 dự án logo thực tế đa ngành từ Gana Design.',
    breadcrumb: [
      { label: 'Trang chủ', path: '/' },
      { label: 'Dịch vụ', path: '/dich-vu/thiet-ke-logo' },
      { label: 'Thiết kế Logo', path: '/dich-vu/thiet-ke-logo' },
    ],
    focusSection: 'du-an',
    portfolioCategory: 'logo',
    servicePreselect: 'Logo & Nhận diện',
    calcPreselect: ['logo', 'identity'],
    schemaType: 'Service',
    serviceName: 'Dịch vụ Thiết kế Logo & Bộ nhận diện thương hiệu',
  },
  '/dich-vu/thiet-ke-bao-bi': {
    path: '/dich-vu/thiet-ke-bao-bi',
    canonical: `${SITE_ORIGIN}/dich-vu/thiet-ke-bao-bi`,
    title: 'Thiết Kế Bao Bì & Tem Nhãn Sản Phẩm Chuẩn In | Gana Design',
    description:
      'Dịch vụ thiết kế bao bì hộp giấy, túi zip, tem nhãn thực phẩm & dược phẩm chuẩn hệ màu CMYK và khuôn bế dieline. Nổi bật trên kệ hàng, tư vấn miễn phí trong 15 phút.',
    isHome: false,
    eyebrow: 'Dịch vụ chuyên sâu • Thiết kế Bao bì',
    h1: 'Dịch Vụ Thiết Kế Bao Bì & Tem Nhãn Sản Phẩm Chuẩn In Ấn',
    lead: 'Biến bao bì thành công cụ bán hàng thầm lặng trên kệ siêu thị và nhà thuốc — chuẩn khuôn bế (dieline), chuẩn hệ màu CMYK 300 DPI và tuân thủ quy chuẩn ghi nhãn Việt Nam.',
    breadcrumb: [
      { label: 'Trang chủ', path: '/' },
      { label: 'Dịch vụ', path: '/dich-vu/thiet-ke-bao-bi' },
      { label: 'Thiết kế Bao bì', path: '/dich-vu/thiet-ke-bao-bi' },
    ],
    focusSection: 'du-an',
    portfolioCategory: 'packaging',
    servicePreselect: 'Bao bì & Nhãn mác',
    calcPreselect: ['packaging'],
    schemaType: 'Service',
    serviceName: 'Dịch vụ Thiết kế Bao bì & Tem nhãn sản phẩm',
  },
  '/dich-vu/catalogue-profile': {
    path: '/dich-vu/catalogue-profile',
    canonical: `${SITE_ORIGIN}/dich-vu/catalogue-profile`,
    title: 'Thiết Kế Catalogue, Brochure & Hồ Sơ Năng Lực | Gana Design',
    description:
      'Thiết kế Catalogue sản phẩm, Brochure gấp, Menu nhà hàng và Hồ sơ năng lực công ty (Company Profile) chuyên nghiệp giúp doanh nghiệp nâng tầm uy tín và thắng thầu.',
    isHome: false,
    eyebrow: 'Dịch vụ chuyên sâu • Catalogue & Profile',
    h1: 'Dịch Vụ Thiết Kế Catalogue, Brochure & Hồ Sơ Năng Lực Công Ty',
    lead: 'Trình bày năng lực doanh nghiệp, bảng sản phẩm và menu dịch vụ theo bố cục biên tập hiện đại — bàn giao đồng thời file chuẩn in CMYK và PDF tương tác gắn mã QR.',
    breadcrumb: [
      { label: 'Trang chủ', path: '/' },
      { label: 'Dịch vụ', path: '/dich-vu/catalogue-profile' },
      { label: 'Catalogue & Profile', path: '/dich-vu/catalogue-profile' },
    ],
    focusSection: 'du-an',
    portfolioCategory: 'brochure',
    servicePreselect: 'Catalogue & Profile',
    calcPreselect: ['catalogue'],
    schemaType: 'Service',
    serviceName: 'Dịch vụ Thiết kế Catalogue, Brochure & Hồ sơ năng lực',
  },
  '/du-an': {
    path: '/du-an',
    canonical: `${SITE_ORIGIN}/du-an`,
    title: '234+ Dự Án Thiết Kế Thực Tế (Portfolio) | Gana Design',
    description:
      'Khám phá kho 234+ dự án thiết kế Logo, Bao bì, Catalogue, Profile, Menu, Banner và Poster thực tế đã bàn giao của Gana Design. Lưu mẫu yêu thích và nhận báo giá ngay.',
    isHome: false,
    eyebrow: 'Kho Dự Án Thực Tế • Portfolio',
    h1: '234+ Dự Án Thiết Kế Thương Hiệu & Ấn Phẩm Thực Tế',
    lead: 'Tìm kiếm nhanh theo lĩnh vực, lưu các mẫu bạn ưng ý vào bộ sưu tập yêu thích (Moodboard) và gửi thẳng cho Gana Design để nhận tư vấn báo giá trong 15 phút.',
    breadcrumb: [
      { label: 'Trang chủ', path: '/' },
      { label: 'Dự án tiêu biểu', path: '/du-an' },
    ],
    focusSection: 'du-an',
    portfolioCategory: 'all',
    servicePreselect: 'Logo & Nhận diện',
    schemaType: 'CollectionPage',
    serviceName: 'Kho Dự Án Thiết Kế Gana Design',
  },
  '/blog': {
    path: '/blog',
    canonical: `${SITE_ORIGIN}/blog`,
    title: 'Blog Kiến Thức Thương Hiệu & Kinh Nghiệm Báo Giá | Gana Design',
    description:
      'Tổng hợp cẩm nang thiết kế Logo, Bộ nhận diện SME, quy chuẩn thiết kế bao bì, cấu trúc Company Profile thắng thầu và hướng dẫn viết Creative Brief tiết kiệm 50% thời gian.',
    isHome: false,
    eyebrow: 'Blog & Kiến Thức Chuyên Ngành',
    h1: 'Cẩm Nang Xây Dựng Thương Hiệu & Kinh Nghiệm Thiết Kế Thực Chiến',
    lead: 'Chia sẻ kiến thức thực tế từ đội ngũ Gana Design Team về báo giá thiết kế, quy chuẩn in ấn bao bì, hồ sơ năng lực và giải pháp tối ưu nhận diện cho doanh nghiệp.',
    breadcrumb: [
      { label: 'Trang chủ', path: '/' },
      { label: 'Blog kiến thức', path: '/blog' },
    ],
    focusSection: 'blog',
    portfolioCategory: 'all',
    servicePreselect: 'Logo & Nhận diện',
    schemaType: 'Blog',
    serviceName: 'Blog Kiến Thức Thiết Kế Gana Design',
  },
  '/kho-do-hoa-2tb': {
    path: '/kho-do-hoa-2tb',
    canonical: `${SITE_ORIGIN}/kho-do-hoa-2tb`,
    title: 'Kho Tài Nguyên Đồ Hoạ VIP 2TB – Giá 199K Trọn Đời | Gana Design',
    description:
      'Sở hữu Kho Tài Nguyên Đồ Hoạ VIP 2TB (AI, PSD, CDR, 10.000 PNG, Tết 2024–2026, Menu, Tranh khổ lớn) chỉ 199.000đ. Add trực tiếp Gmail vào Google Drive, cập nhật trọn đời.',
    isHome: false,
    eyebrow: 'Ưu Đãi Đặc Biệt • Giảm 87% Còn 199.000đ',
    h1: 'Kho Tài Nguyên Đồ Hoạ VIP 2TB – Add Trực Tiếp Gmail Vào Drive Trọn Đời',
    lead: 'Trọn bộ 2TB file thiết kế gốc phân lớp (AI, PSD, CDR, PNG, JPEG HD & Video nền LED) chọn lọc từ thực tế làm nghề của Gana Design. Thanh toán 1 lần 199.000đ — dùng & cập nhật miễn phí trọn đời.',
    breadcrumb: [
      { label: 'Trang chủ', path: '/' },
      { label: 'Kho Đồ Hoạ VIP 2TB (199K)', path: '/kho-do-hoa-2tb' },
    ],
    focusSection: 'kho-do-hoa-2tb',
    portfolioCategory: 'all',
    servicePreselect: 'Logo & Nhận diện',
    schemaType: 'Product',
    productPrice: '199000',
    productCurrency: 'VND',
    serviceName: 'Kho Tài Nguyên Đồ Hoạ VIP 2TB – Trọn Đời',
  },
};

export function normalizeRoutePath(pathname) {
  if (!pathname) return '/';
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  return SEO_ROUTES[cleaned] ? cleaned : '/';
}
