#!/usr/bin/env node
/* ==========================================================================
   Gana Design — Automated Batch Portfolio Importer & WebP Optimizer
   Scans local & Google Drive design directories, filters raw source files,
   converts CMYK -> sRGB, resizes (max 1200px), adds subtle "ganadesign.com"
   watermark (~18% opacity), compresses to WebP (q=82), and merges into
   src/data/importedProjects.js without duplicating existing projects.
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_IMG_DIR = path.join(ROOT_DIR, 'public/images/projects');
const OUT_DATA_FILE = path.join(ROOT_DIR, 'src/data/importedProjects.js');

const DEFAULT_SOURCES = [
  {
    name: 'Local DATA 2026',
    dir: '/Volumes/DATA/Thiết kế 2026',
  },
  {
    name: 'Google Drive Gana Agency',
    dir: '/Users/namnguyen/Library/CloudStorage/GoogleDrive-hoangnam.natr@gmail.com/My Drive/Gana Agancy/Thiết kế',
  },
];

const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const IGNORED_DIR_NAMES = new Set([
  'links',
  'fonts',
  'document fonts',
  '__macosx',
  'node_modules',
  '.git',
  'backup',
  'old',
  'trash',
  'raw',
]);

const MIN_WIDTH = 500;
const MAX_WIDTH = 1200;
const WEBP_QUALITY = 82;
const MAX_IMAGES_PER_PROJECT = 3;
const MAX_SOURCE_FILE_BYTES = 45 * 1024 * 1024; // 45 MB safety guard

// Existing well-known slugs already present in curated portfolioData.js
const EXISTING_PROJECT_KEYS = new Set([
  'tran-chau',
  'vina-fire',
  'bibo-care',
  'no-1987',
  'myviettrip',
  'brochure-logo-travel-myviettrip',
  'nexa',
  'nhat-vuong-can',
  'hoi-xuan-phuoc-tan',
]);

const ACRONYMS = new Set([
  'BBQ', 'TQ', 'TT', 'VTC', 'ABV', 'ME', 'VF3', 'PCCC', 'FB', 'F&B',
  'VIP', 'CEO', '3D', '2D', 'UV', 'LED', 'AI', 'PDF', 'QR', 'VN', 'HCM',
  'TNHH', 'JSC', 'AC', 'DK', 'HR', 'IT', 'SPA', 'KTV', 'TMĐT', 'OEM',
]);

function stripDiacritics(str) {
  return String(str || '')
    .normalize('NFC')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function toSlug(str) {
  return stripDiacritics(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 68);
}

function cleanFolderName(rawName) {
  let s = String(rawName || '').normalize('NFC').trim();
  s = s.replace(/[_]+/g, ' ');
  s = s.replace(/\[?\b(foder|folder)\b\]?/gi, ' ');
  s = s.replace(/\s*,\s*/g, ' & ');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function formatVietnameseTitle(rawFolderName) {
  const cleaned = cleanFolderName(rawFolderName);
  if (!cleaned) return 'Thiết Kế Đồ Họa Độc Bản';

  const words = cleaned.split(' ').filter(Boolean);
  const formatted = words
    .map((word) => {
      const bare = word.replace(/[().,&]/g, '');
      const upper = bare.toUpperCase();
      if (ACRONYMS.has(upper) && bare.length <= 5) {
        return word.replace(bare, upper);
      }
      // Keep intentional mixed/camel case like MyVietTrip, SunFan, VietHouse
      if (/[a-z][A-Z]/.test(word)) return word;
      const lower = word.toLocaleLowerCase('vi-VN');
      return lower.charAt(0).toLocaleUpperCase('vi-VN') + lower.slice(1);
    })
    .join(' ');

  const norm = stripDiacritics(formatted).toLowerCase();
  if (norm.startsWith('thiet ke ') || norm.startsWith('bo ho so ') || norm.startsWith('bo nhan dien ')) {
    return formatted;
  }
  return `Thiết Kế ${formatted}`;
}

function matchCategoryKeyword(norm) {
  if (/\blogo\b/.test(norm)) {
    return {
      category: 'logo',
      categoryLabel: 'Thiết kế Logo',
      serviceValue: 'Logo & Nhận diện',
      deliverables: 'File Vector AI, EPS, PDF, PNG nền trong suốt & Quy chuẩn màu sắc',
    };
  }
  if (/\b(catalogue|catalog|profile|brochure|menu|ho so)\b/.test(norm)) {
    return {
      category: 'brochure',
      categoryLabel: 'Catalogue & Profile',
      serviceValue: 'Catalogue & Profile',
      deliverables: 'File dàn trang gốc AI/InDesign, PDF tương tác gửi online & PDF chuẩn in ấn',
    };
  }
  if (/\b(nhan|bao bi|hop|tem|tui|vo hop|chai|lon)\b/.test(norm)) {
    return {
      category: 'packaging',
      categoryLabel: 'Thiết kế Bao bì',
      serviceValue: 'Bao bì & Nhãn mác',
      deliverables: 'File khuôn bế chuẩn kích thước (Dieline), file CMYK tách lớp & Mockup 3D',
    };
  }
  if (/\b(banner|poster|standee|to roi|billboard|backdrop|bang hieu|bien hieu)\b/.test(norm)) {
    return {
      category: 'poster',
      categoryLabel: 'Banner & Poster',
      serviceValue: 'Banner, Poster & Standee',
      deliverables: 'File thiết kế gốc AI/PSD, file xuất Digital sắc nét & PDF chuẩn in CMYK',
    };
  }
  return null;
}

function classifyCategory(folderName, sampleFileName = '') {
  const folderNorm = stripDiacritics(cleanFolderName(folderName)).toLowerCase();
  const fromFolder = matchCategoryKeyword(folderNorm);
  if (fromFolder) return fromFolder;

  const fileNorm = stripDiacritics(cleanFolderName(sampleFileName)).toLowerCase();
  const fromFile = matchCategoryKeyword(fileNorm);
  if (fromFile) return fromFile;

  return {
    category: 'other',
    categoryLabel: 'Thiết kế khác',
    serviceValue: 'Ấn phẩm văn phòng',
    deliverables: 'Trọn bộ file thiết kế gốc AI/PDF chuẩn kích thước cắt xén và in ấn',
  };
}

function inferSectorAndSolution(folderName, catInfo) {
  const norm = stripDiacritics(folderName).toLowerCase();
  let sector = 'Thương mại & Doanh nghiệp';

  if (/\b(spa|beauty|my pham|lam dep|toc|meiking|nail|skin)\b/.test(norm)) {
    sector = 'Làm đẹp & Spa';
  } else if (/\b(jewelry|trang suc|silk|lua|may|thoi trang|ao)\b/.test(norm)) {
    sector = 'Thời trang & Trang sức';
  } else if (/\b(tea|tra|coffee|cafe|bbq|juice|dimsum|banh|bep|bakery|nuoc|trai cay|pha che|quan|an|food|am thuc)\b/.test(norm)) {
    sector = 'Ẩm thực & F&B';
  } else if (/\b(khop|vac xin|tiem chung|ear care|xet nghiem|dr|duoc|y te|thuoc|suc khoe)\b/.test(norm)) {
    sector = 'Dược phẩm & Y tế';
  } else if (/\b(xay dung|construction|engineering|quat|van|cong nghiep|print|nhua|co khi|novalux)\b/.test(norm)) {
    sector = 'Công nghiệp & Xây dựng';
  } else if (/\b(pickleball|bong da|sport|giai dau|noel|christmas|birthday|event|su kien|hoi cho|offline|vinfast)\b/.test(norm)) {
    sector = 'Thể thao & Sự kiện';
  } else if (/\b(du hoc|tieng trung|graduation|tot nghiep|sach|am nhac|giao duc|truong)\b/.test(norm)) {
    sector = 'Giáo dục & Văn hóa';
  } else if (/\b(bat dong san|bds|house|home|fithome|noi that)\b/.test(norm)) {
    sector = 'Bất động sản & Nội thất';
  } else if (/\b(phan bon|nong nghiep|thu cung|paw|pet)\b/.test(norm)) {
    sector = 'Nông nghiệp & Thú cưng';
  } else if (/\b(travel|du lich|tour|mart|sieu thi)\b/.test(norm)) {
    sector = 'Du lịch & Bán lẻ';
  }

  const solutions = {
    logo: `Phát triển biểu tượng độc bản cho lĩnh vực ${sector}, cân đối hình khối và màu sắc chuẩn nhận diện để hiển thị sắc nét trên bảng hiệu, bao bì và các nền tảng số.`,
    poster: `Thiết kế ấn phẩm truyền thông nổi bật điểm nhấn thị giác và thông điệp chiến dịch trong lĩnh vực ${sector}, tối ưu cả định dạng chạy quảng cáo Digital lẫn in ấn khổ lớn.`,
    brochure: `Xây dựng bố cục biên tập khoa học, trực quan hóa thông tin sản phẩm/dịch vụ thuộc nhóm ${sector}, giúp khách hàng dễ tra cứu và nâng cao uy tín thương hiệu.`,
    packaging: `Thiết kế tem nhãn & bao bì chuẩn kích thước khuôn bế và hệ màu in CMYK dành riêng cho ngành ${sector}, tối ưu độ rõ nét của thông tin sản phẩm khi trưng bày trên kệ.`,
    other: `Thiết kế đồng bộ nhận diện thương hiệu trên ấn phẩm ứng dụng thực tế thuộc lĩnh vực ${sector}, đảm bảo tính thẩm mỹ hiện đại và sẵn sàng xuất file in sắc nét.`,
  };

  return {
    sector,
    solution: solutions[catInfo.category] || solutions.other,
  };
}

function collectImagesRecursive(dirPath, depth = 0, out = []) {
  let entries;
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return out;
  }

  for (const entry of entries) {
    const name = entry.name;
    if (name.startsWith('.')) continue;

    const fullPath = path.join(dirPath, name);

    if (entry.isDirectory()) {
      const lowerDir = stripDiacritics(name).toLowerCase().trim();
      if (IGNORED_DIR_NAMES.has(lowerDir)) continue;
      if (depth < 4) {
        collectImagesRecursive(fullPath, depth + 1, out);
      }
      continue;
    }

    if (!entry.isFile()) continue;

    const ext = path.extname(name).toLowerCase();
    if (!ALLOWED_IMAGE_EXTS.has(ext)) continue;

    try {
      const stat = fs.statSync(fullPath);
      if (stat.blocks === 0) {
        out.cloudOfflineCount = (out.cloudOfflineCount || 0) + 1;
        continue;
      }
      if (stat.size < 8 * 1024 || stat.size > MAX_SOURCE_FILE_BYTES) continue;
      out.push({
        fullPath,
        name: name.normalize('NFC'),
        size: stat.size,
        depth,
      });
    } catch {
      // Skip unreadable cloud placeholders
    }
  }

  return out;
}

function scoreCandidate(cand) {
  const norm = stripDiacritics(cand.name).toLowerCase();
  let score = 0;

  if (/(final|chot|mockup|mock-up|\bok\b|duyet|hoan.?thien|cover|bia|main|preview|ban.?in|render)/.test(norm)) {
    score += 120;
  }
  if (/(3d|phoi.?canh|presentation|demo)/.test(norm)) {
    score += 45;
  }
  if (/(thumb|icon|stock|raw|temp|test|nhap|old|copy|link|asset|bg|background)/.test(norm)) {
    score -= 60;
  }
  if (cand.depth === 0) {
    score += 25;
  }
  // Favor higher-resolution exports (up to 30 pts)
  score += Math.min(cand.size / (1024 * 1024) * 3, 30);
  return score;
}

function buildWatermarkSvg(width, height) {
  const fontSize = Math.max(16, Math.min(30, Math.round(width * 0.025)));
  const padX = Math.max(16, Math.round(width * 0.024));
  const padY = Math.max(14, Math.round(height * 0.026));

  return Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <text
        x="${width - padX}"
        y="${height - padY}"
        text-anchor="end"
        font-family="Arial, Helvetica, sans-serif"
        font-size="${fontSize}"
        font-weight="700"
        letter-spacing="1.2"
        fill="rgba(255, 255, 255, 0.22)"
        stroke="rgba(18, 20, 23, 0.16)"
        stroke-width="1"
        paint-order="stroke"
      >ganadesign.com</text>
    </svg>`
  );
}

async function processImageWithSharp(srcPath, destPath) {
  const input = sharp(srcPath, { failOn: 'none', limitInputPixels: false });
  const meta = await input.metadata();

  // Consider EXIF rotation (orientations 5-8 swap width & height)
  const swapped = meta.orientation && meta.orientation >= 5 && meta.orientation <= 8;
  const effWidth = swapped ? meta.height : meta.width;
  const effHeight = swapped ? meta.width : meta.height;

  if (!effWidth || !effHeight || effWidth < MIN_WIDTH || effHeight < 200) {
    return null;
  }

  // First stage: auto-rotate, convert CMYK -> sRGB, resize max 1200px wide
  const resized = await sharp(srcPath, { failOn: 'none', limitInputPixels: false })
    .rotate()
    .toColorspace('srgb')
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .png()
    .toBuffer({ resolveWithObject: true });

  const outW = resized.info.width;
  const outH = resized.info.height;
  const watermarkSvg = buildWatermarkSvg(outW, outH);

  // Second stage: composite subtle watermark & encode WebP (q=82)
  await sharp(resized.data)
    .composite([{ input: watermarkSvg, top: 0, left: 0 }])
    .webp({ quality: WEBP_QUALITY, effort: 4 })
    .toFile(destPath);

  return { width: outW, height: outH };
}

async function run() {
  fs.mkdirSync(OUT_IMG_DIR, { recursive: true });
  // Clean previous auto-generated project files so re-runs stay spotless
  for (const f of fs.readdirSync(OUT_IMG_DIR)) {
    if (f.endsWith('.webp')) {
      fs.unlinkSync(path.join(OUT_IMG_DIR, f));
    }
  }

  const seenProjectSlugs = new Set(EXISTING_PROJECT_KEYS);
  const usedOutputFilenames = new Set();
  const importedItems = [];

  const stats = {
    foldersScanned: 0,
    foldersImported: 0,
    foldersSkippedDuplicate: 0,
    foldersNoValidImage: 0,
    imagesProcessed: 0,
    imagesSkippedSmallOrError: 0,
    cloudOfflineStubs: 0,
    byCategory: { logo: 0, poster: 0, brochure: 0, packaging: 0, other: 0 },
  };

  for (const source of DEFAULT_SOURCES) {
    if (!fs.existsSync(source.dir)) {
      console.warn(`[WARN] Source not found, skipping: ${source.dir}`);
      continue;
    }

    console.log(`\n=== Scanning source: ${source.name} (${source.dir}) ===`);
    const topEntries = fs
      .readdirSync(source.dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .sort((a, b) => a.name.localeCompare(b.name, 'vi'));

    for (const entry of topEntries) {
      stats.foldersScanned += 1;
      const rawName = entry.name.normalize('NFC');
      const projectSlug = toSlug(cleanFolderName(rawName));

      if (!projectSlug) continue;

      if (seenProjectSlugs.has(projectSlug)) {
        stats.foldersSkippedDuplicate += 1;
        continue;
      }

      const projectDir = path.join(source.dir, entry.name);
      const candidates = collectImagesRecursive(projectDir);
      if (candidates.cloudOfflineCount) {
        stats.cloudOfflineStubs += candidates.cloudOfflineCount;
      }
      if (candidates.length === 0) {
        stats.foldersNoValidImage += 1;
        continue;
      }

      // Rank candidates & deduplicate identical file sizes within same project
      candidates.sort((a, b) => scoreCandidate(b) - scoreCandidate(a));
      const uniqueBySize = [];
      const seenSizes = new Set();
      for (const c of candidates) {
        if (seenSizes.has(c.size)) continue;
        seenSizes.add(c.size);
        uniqueBySize.push(c);
      }

      const titleBase = formatVietnameseTitle(rawName);
      const catInfo = classifyCategory(rawName, uniqueBySize[0]?.name || '');
      const { sector, solution } = inferSectorAndSolution(rawName, catInfo);

      let pickedCount = 0;
      // Pick 1-3 best images (up to 3 if explicitly marked final/mockup/chot, else up to 2 for curated quality)
      const highPriorityCount = uniqueBySize.filter((c) => scoreCandidate(c) >= 120).length;
      const targetMax = highPriorityCount >= 3 ? MAX_IMAGES_PER_PROJECT : Math.min(2, MAX_IMAGES_PER_PROJECT);

      for (const cand of uniqueBySize) {
        if (pickedCount >= targetMax) break;

        let baseSlug = pickedCount === 0 ? projectSlug : `${projectSlug}-${pickedCount + 1}`;
        while (usedOutputFilenames.has(`${baseSlug}.webp`)) {
          baseSlug = `${baseSlug}-v2`;
        }
        const outFilename = `${baseSlug}.webp`;
        const destPath = path.join(OUT_IMG_DIR, outFilename);

        try {
          const result = await processImageWithSharp(cand.fullPath, destPath);
          if (!result) {
            stats.imagesSkippedSmallOrError += 1;
            continue;
          }

          usedOutputFilenames.add(outFilename);
          pickedCount += 1;
          stats.imagesProcessed += 1;
          stats.byCategory[catInfo.category] += 1;

          const displayTitle = pickedCount === 1 ? titleBase : `${titleBase} (Mẫu ${pickedCount})`;
          importedItems.push({
            id: `imp-${baseSlug}`,
            category: catInfo.category,
            categoryLabel: catInfo.categoryLabel,
            serviceValue: catInfo.serviceValue,
            title: displayTitle,
            sector,
            solution,
            deliverables: catInfo.deliverables,
            alt: `${displayTitle} – ${catInfo.categoryLabel} lĩnh vực ${sector} do Gana Design thực hiện`,
            src: `/images/projects/${outFilename}`,
            width: result.width,
            height: result.height,
            sourceGroup: source.name,
          });
        } catch (err) {
          stats.imagesSkippedSmallOrError += 1;
          console.warn(`  [SKIP] ${cand.name}: ${err.message}`);
        }
      }

      if (pickedCount > 0) {
        seenProjectSlugs.add(projectSlug);
        stats.foldersImported += 1;
        console.log(`  [OK] ${titleBase} -> ${catInfo.categoryLabel} (${pickedCount} ảnh)`);
      } else {
        stats.foldersNoValidImage += 1;
      }
    }
  }

  const fileContent = `/* ==========================================================================
   Gana Design — Batch-Imported Portfolio Projects (Auto-generated)
   Optimized sRGB WebP (max 1200px, q=82) with subtle ganadesign.com watermark
   Generated by: scripts/import-projects.mjs
   ========================================================================== */

export const IMPORTED_PROJECTS = ${JSON.stringify(importedItems, null, 2)};
`;

  fs.writeFileSync(OUT_DATA_FILE, fileContent, 'utf-8');

  console.log('\n================ IMPORT SUMMARY ================');
  console.log(`Folders scanned:           ${stats.foldersScanned}`);
  console.log(`Folders imported:          ${stats.foldersImported}`);
  console.log(`Folders skipped duplicate: ${stats.foldersSkippedDuplicate}`);
  console.log(`Folders w/o valid image:   ${stats.foldersNoValidImage}`);
  console.log(`Images exported (.webp):   ${stats.imagesProcessed}`);
  console.log(`Images skipped (<500px/err): ${stats.imagesSkippedSmallOrError}`);
  if (stats.cloudOfflineStubs > 0) {
    console.log(`Cloud-only offline stubs:  ${stats.cloudOfflineStubs} (open Google Drive app & re-run npm run import:projects to hydrate)`);
  }
  console.log('By category:', stats.byCategory);
  console.log(`Saved module: ${OUT_DATA_FILE}`);
  console.log('================================================\n');
}

run().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
