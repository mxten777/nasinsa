/**
 * Nasinsa Full-Page Capture → PDF
 * Usage:
 *   npm run capture:nasinsa
 *   npm run capture:pdf -- https://nasinsa.vercel.app/
 */

'use strict';

const { chromium } = require('playwright');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// ─── Config ────────────────────────────────────────────────────────────────

const BASE_URL = process.argv[2] || 'https://nasinsa.vercel.app';
const SITE_NAME = 'nasinsa';
const VIEWPORT = { width: 1440, height: 1000 };

/** Add / remove pages here */
const PAGES = [
  { name: '01-home',    path: '/' },
  { name: '02-privacy', path: '/privacy' },
];

// ─── Helpers ───────────────────────────────────────────────────────────────

function todayStr() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function cleanBase(url) {
  return url.replace(/\/+$/, '');
}

// ─── Capture ───────────────────────────────────────────────────────────────

async function capturePage(page, url, imagePath) {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });

  // Scroll to bottom slowly to trigger lazy-loading
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      const distance = 300;
      const delay = 80;
      const timer = setInterval(() => {
        window.scrollBy(0, distance);
        if (window.scrollY + window.innerHeight >= document.body.scrollHeight) {
          clearInterval(timer);
          resolve();
        }
      }, delay);
    });
  });

  // Wait for any remaining lazy images
  await page.waitForTimeout(800);

  // Scroll back to top
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);

  await page.screenshot({ path: imagePath, fullPage: true });
}

// ─── PDF ───────────────────────────────────────────────────────────────────

function buildPdf(imageFiles, pdfPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ autoFirstPage: false, margin: 0 });
    const stream = fs.createWriteStream(pdfPath);

    doc.pipe(stream);

    for (const imgPath of imageFiles) {
      if (!fs.existsSync(imgPath)) continue;

      const img = doc.openImage(imgPath);
      // Scale image to fit A4 width (595pt) keeping aspect ratio,
      // but cap height to avoid absurdly tall single pages.
      // Using the actual pixel dimensions for a natural fit.
      const scale = 595 / img.width;
      const pageHeight = Math.min(img.height * scale, 14400); // pdfkit limit ~200 in

      doc.addPage({ size: [595, pageHeight], margin: 0 });
      doc.image(imgPath, 0, 0, { width: 595 });
    }

    doc.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });
}

// ─── Main ──────────────────────────────────────────────────────────────────

async function main() {
  const today = todayStr();
  const baseUrl = cleanBase(BASE_URL);
  const outRoot = path.join('captures', `${SITE_NAME}-${today}`);
  const imagesDir = path.join(outRoot, 'images');
  const pdfDir = path.join(outRoot, 'pdf');
  const logPath = path.join(outRoot, 'log.txt');
  const pdfPath = path.join(pdfDir, `${SITE_NAME}-full-capture-${today}.pdf`);

  ensureDir(imagesDir);
  ensureDir(pdfDir);

  const logs = [];
  const log = (msg) => {
    const line = `[${new Date().toISOString()}] ${msg}`;
    console.log(line);
    logs.push(line);
  };

  log(`=== Capture started — ${baseUrl} ===`);
  log(`Viewport: ${VIEWPORT.width}x${VIEWPORT.height} | fullPage: true`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  const capturedImages = [];

  for (const entry of PAGES) {
    const url = `${baseUrl}${entry.path}`;
    const imgPath = path.join(imagesDir, `${entry.name}.png`);

    try {
      log(`Capturing: ${url}`);
      await capturePage(page, url, imgPath);
      capturedImages.push(imgPath);
      log(`  ✓ Saved → ${imgPath}`);
    } catch (err) {
      log(`  ✗ FAILED: ${url} — ${err.message}`);
    }
  }

  await browser.close();

  if (capturedImages.length === 0) {
    log('No images captured. PDF generation skipped.');
  } else {
    log(`Building PDF from ${capturedImages.length} image(s) → ${pdfPath}`);
    try {
      await buildPdf(capturedImages, pdfPath);
      log(`  ✓ PDF saved → ${pdfPath}`);
    } catch (err) {
      log(`  ✗ PDF generation failed: ${err.message}`);
    }
  }

  log('=== Capture finished ===');
  fs.writeFileSync(logPath, logs.join('\n') + '\n', 'utf8');
  console.log(`\nLog → ${logPath}`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
