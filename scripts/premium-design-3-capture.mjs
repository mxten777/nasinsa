import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const baseUrl = 'http://127.0.0.1:43991'
const out = path.resolve('captures', 'JEONGYU_PREMIUM_DESIGN_3')
const viewports = [
  { name: 'PC', width: 1440, height: 900 },
  { name: 'Tablet', width: 768, height: 1024 },
  { name: 'Mobile', width: 390, height: 844 },
]
const smokeViewports = [
  { name: '1440px', width: 1440, height: 900 },
  { name: '1024px', width: 1024, height: 768 },
  { name: '768px', width: 768, height: 1024 },
  { name: '390px', width: 390, height: 844 },
  { name: '320px', width: 320, height: 800 },
]
const captureRoutes = [
  ['home', '/'],
  ['about', '/about'],
  ['greeting', '/about/greeting'],
  ['experts', '/experts'],
  ['expert-lee-jaecheol', '/experts/lee-jaecheol'],
  ['expert-kim-heegyum', '/experts/kim-heegyum'],
  ['expert-park-shinhwan', '/experts/park-shinhwan'],
  ['services', '/services'],
  ['service-corporate', '/services/corporate'],
  ['insights', '/insights'],
  ['consultation', '/consultation'],
  ['admin-dashboard', '/admin'],
  ['admin-consultations', '/admin/consultations'],
  ['admin-experts', '/admin/experts'],
]
const publicRoutes = [
  '/', '/about', '/about/greeting', '/about/location', '/services',
  '/services/corporate', '/services/land-development', '/services/compensation',
  '/services/grievance-appeals', '/services/preview', '/experts',
  '/experts/lee-jaecheol', '/experts/kim-heegyum', '/experts/park-shinhwan',
  '/experts/preview', '/insights', '/insights/preview', '/insights/cases',
  '/insights/cases/preview', '/insights/columns', '/insights/columns/preview',
  '/insights/administrative-info', '/insights/administrative-info/preview',
  '/insights/resources', '/insights/resources/preview', '/consultation',
  '/contact/phone', '/contact/kakao', '/faq', '/faq/preview', '/privacy',
  '/terms', '/403', '/404', '/route-not-found',
]
const adminRoutes = [
  '/admin/login', '/admin', '/admin/consultations',
  '/admin/consultations/TEST-CONSULTATION-001', '/admin/experts', '/admin/services',
  '/admin/cases', '/admin/insights', '/admin/faqs', '/admin/settings',
  '/admin/users', '/admin/audit-log',
]
const errors = []
const captures = []
const responsive = []
const comparisonImages = []
const browser = await chromium.launch({ headless: true })

async function loadVisibleAssets(page) {
  await page.evaluate(async () => {
    const images = [...document.images]
    images.forEach((image) => { image.loading = 'eager' })
    await Promise.all(images.map((image) => image.decode().catch(() => undefined)))
    await document.fonts.ready
  })
}

async function measure(page, route, viewport) {
  return page.evaluate(({ route, viewport }) => {
    const root = document.documentElement
    const h1 = document.querySelector('main h1, .admin-page-heading h1, h1')
    const titleStyle = h1 ? getComputedStyle(h1) : null
    const titleRect = h1?.getBoundingClientRect()
    const header = document.querySelector('.site-header')
    const nav = document.querySelector('.desktop-navigation')
    const cta = document.querySelector('.header-consult-link')
    const brand = document.querySelector('.site-header .brand-link')
    const boxesOverlap = (left, right) => left && right
      && left.getBoundingClientRect().right > right.getBoundingClientRect().left
    const brokenImages = [...document.images]
      .filter((image) => !image.complete || image.naturalWidth === 0)
      .map((image) => image.currentSrc || image.src)
    return {
      route,
      viewport,
      pageWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
      pageHeight: root.scrollHeight,
      horizontalOverflow: root.scrollWidth > root.clientWidth,
      headerHeight: header ? Math.round(header.getBoundingClientRect().height) : null,
      desktopHeaderOverlap: viewport.width > 767
        && (boxesOverlap(brand, nav) || boxesOverlap(nav, cta)),
      title: h1 ? {
        text: h1.innerText,
        fontFamily: titleStyle.fontFamily,
        fontSize: titleStyle.fontSize,
        fontWeight: titleStyle.fontWeight,
        lineHeight: titleStyle.lineHeight,
        letterSpacing: titleStyle.letterSpacing,
        height: Math.round(titleRect.height),
      } : null,
      brokenImages,
      fonts: {
        pretendardLoaded: document.fonts.check('480 32px "Pretendard Variable"', '정유'),
        cormorantLoaded: document.fonts.check('500 19px "Cormorant Garamond"', '01'),
        geistLoaded: document.fonts.check('500 13px Geist', 'NAV'),
      },
    }
  }, { route, viewport })
}

try {
  for (const viewport of viewports) {
    const directory = path.join(out, viewport.name)
    await mkdir(directory, { recursive: true })
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } })
    page.on('pageerror', (error) => errors.push(`${viewport.name}: ${error.message}`))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(`${viewport.name} console: ${message.text()}`)
    })

    for (const [name, route] of captureRoutes) {
      const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' })
      await page.locator('main').first().waitFor()
      await loadVisibleAssets(page)
      await page.waitForTimeout(80)
      const result = await measure(page, route, viewport)
      result.httpStatus = response?.status() ?? null
      responsive.push(result)
      if (result.httpStatus >= 400 || result.horizontalOverflow || result.desktopHeaderOverlap || result.brokenImages.length) {
        errors.push(`${viewport.name} ${route}: failed screen measurement`)
      }

      const prefix = path.join(directory, name)
      await page.screenshot({ path: `${prefix}-viewport.png`, animations: 'disabled' })
      await page.screenshot({ path: `${prefix}-full.png`, fullPage: true, animations: 'disabled' })
      captures.push(`${viewport.name}/${name}-viewport.png`, `${viewport.name}/${name}-full.png`)
      if (name === 'home') {
        await page.locator('.site-header').screenshot({ path: path.join(directory, 'header.png'), animations: 'disabled' })
        captures.push(`${viewport.name}/header.png`)
      }
    }

    await page.close()
  }

  const page = await browser.newPage()
  page.on('pageerror', (error) => errors.push(`route regression: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`route regression console: ${message.text()}`)
  })
  for (const smokeViewport of smokeViewports) {
    await page.setViewportSize({ width: smokeViewport.width, height: smokeViewport.height })
    for (const [scope, routes] of [['public', publicRoutes], ['admin-local', adminRoutes]]) {
      for (const route of routes) {
        const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' })
        await page.locator('body').waitFor()
        await page.waitForTimeout(40)
        const result = await measure(page, route, smokeViewport)
        result.scope = scope
        result.httpStatus = response?.status() ?? null
        responsive.push(result)
        if (result.httpStatus >= 400 || result.horizontalOverflow || result.desktopHeaderOverlap) {
          errors.push(`${smokeViewport.name} ${scope} ${route}: failed route regression`)
        }
      }
    }
  }
  await page.close()
} finally {
  await browser.close()
}

for (const viewport of viewports) {
  const directory = path.join(out, viewport.name)
  const file = path.join(directory, 'contact-sheet.html')
  const tiles = captureRoutes.map(([name, route]) => {
    const image = pathToFileURL(path.join(directory, `${name}-viewport.png`)).href
    return `<figure><img src="${image}" alt=""><figcaption>${name} · ${route}</figcaption></figure>`
  }).join('')
  await writeFile(file, `<!doctype html><meta charset="utf-8"><style>
    *{box-sizing:border-box}body{margin:0;padding:24px;background:#f5f2ea;color:#202923;font:14px Arial,sans-serif}
    h1{margin:0 0 18px;font-size:20px;font-weight:500}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    figure{margin:0;padding:8px;background:#fff;border:1px solid #d7ddd6}img{display:block;width:100%;height:auto}
    figcaption{padding:7px 2px 2px;font-size:12px}
  </style><h1>JEONGYU PREMIUM DESIGN 3.0 · ${viewport.name}</h1><div class="grid">${tiles}</div>`)
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } })
    await page.goto(pathToFileURL(file).href)
    await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0))
    await page.screenshot({ path: path.join(out, `contact-sheet-${viewport.name.toLowerCase()}.png`), fullPage: true })
  } finally {
    await browser.close()
    await unlink(file)
  }
}

const comparisonDirectory = path.join(out, 'comparisons')
await mkdir(comparisonDirectory, { recursive: true })
const comparisonSets = [
  {
    name: 'home-pc',
    width: 1440,
    height: 900,
    images: [
      ['Original NASINSA', 'captures/STEP01_BEFORE_CAPTURE/nasinsa/PC/home-1440x900-full.png'],
      ['Premium Green · STEP 07', 'captures/JEONGYU_STEP07_FINAL_C/after/PC/home.png'],
      ['Premium Design 3.0', path.join(out, 'PC', 'home-viewport.png')],
    ],
  },
  {
    name: 'home-mobile',
    width: 390,
    height: 844,
    images: [
      ['Original NASINSA', 'captures/STEP01_BEFORE_CAPTURE/nasinsa/Mobile/home-390x844-full.png'],
      ['Premium Green · STEP 07', 'captures/JEONGYU_STEP07_FINAL_C/after/Mobile/home.png'],
      ['Premium Design 3.0', path.join(out, 'Mobile', 'home-viewport.png')],
    ],
  },
  {
    name: 'header-pc',
    width: 1440,
    height: 96,
    images: [
      ['Original NASINSA', 'captures/STEP01_BEFORE_CAPTURE/nasinsa/PC/home-1440x900-full.png'],
      ['Premium Green · STEP 07', 'captures/JEONGYU_STEP07_FINAL_C/after/PC/header.png'],
      ['Premium Design 3.0', path.join(out, 'PC', 'header.png')],
    ],
  },
  {
    name: 'header-mobile',
    width: 390,
    height: 76,
    images: [
      ['Original NASINSA', 'captures/STEP01_BEFORE_CAPTURE/nasinsa/Mobile/home-390x844-full.png'],
      ['Premium Green · STEP 07', 'captures/JEONGYU_STEP07_FINAL_C/after/Mobile/header.png'],
      ['Premium Design 3.0', path.join(out, 'Mobile', 'header.png')],
    ],
  },
  ...[
    ['experts', 'experts.png', 'experts-viewport.png', 900],
    ['expert-detail', 'expert-lee-jaecheol.png', 'expert-lee-jaecheol-viewport.png', 900],
    ['service-detail', 'service-corporate.png', 'service-corporate-viewport.png', 900],
  ].flatMap(([name, oldFile, newFile, height]) => ['PC', 'Mobile'].map((device) => ({
    name: `${name}-${device.toLowerCase()}`,
    width: device === 'PC' ? 1440 : 390,
    height: device === 'PC' ? Number(height) : 844,
    images: [
      ['Premium Green · STEP 07', path.join('captures', 'JEONGYU_STEP07_FINAL_C', 'after', device, oldFile)],
      ['Premium Design 3.0', path.join(out, device, newFile)],
    ],
  }))),
]

for (const comparison of comparisonSets) {
  const htmlPath = path.join(comparisonDirectory, `${comparison.name}.html`)
  const columns = comparison.images.map(([label, source]) => {
    const image = pathToFileURL(path.resolve(source)).href
    return `<figure><figcaption>${label}</figcaption><div class="crop"><img src="${image}" alt=""></div></figure>`
  }).join('')
  await writeFile(htmlPath, `<!doctype html><meta charset="utf-8"><style>
    *{box-sizing:border-box}body{margin:0;padding:16px;background:#f5f2ea;color:#202923;font:14px Arial,sans-serif}
    h1{margin:0 0 12px;font-size:18px;font-weight:500}.grid{display:grid;grid-template-columns:repeat(${comparison.images.length},minmax(0,1fr));gap:10px}
    figure{min-width:0;margin:0;background:#fff;border:1px solid #d7ddd6}figcaption{padding:9px 10px;font-size:12px}
    .crop{height:${comparison.height}px;overflow:hidden;background:#e8ebe5}.crop img{display:block;width:100%;height:auto}
  </style><h1>${comparison.name}</h1><div class="grid">${columns}</div>`)
  const comparisonBrowser = await chromium.launch({ headless: true })
  try {
    const page = await comparisonBrowser.newPage({
      viewport: { width: comparison.width * comparison.images.length + 48, height: comparison.height + 80 },
    })
    await page.goto(pathToFileURL(htmlPath).href)
    await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0))
    const output = path.join(comparisonDirectory, `${comparison.name}.png`)
    await page.screenshot({ path: output })
    comparisonImages.push(path.relative(out, output))
  } finally {
    await comparisonBrowser.close()
    await unlink(htmlPath)
  }
}

await writeFile(path.join(out, 'runtime-results.json'), `${JSON.stringify({
  captureRoutes: captureRoutes.length,
  capturedPngs: captures.length + viewports.length + comparisonImages.length,
  routePatterns: 30,
  publicSmokeUrls: publicRoutes.length,
  adminSmokeRoutes: adminRoutes.length,
  viewports: viewports.map(({ name, width, height }) => ({ name, width, height })),
  captures,
  comparisonImages,
  responsive,
  errors,
}, null, 2)}\n`)

console.log(JSON.stringify({
  captureRoutes: captureRoutes.length,
  capturedPngs: captures.length + viewports.length + comparisonImages.length,
  responsiveChecks: responsive.length,
  failures: errors,
}, null, 2))
if (errors.length) process.exitCode = 1
