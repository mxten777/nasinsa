import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const production = process.argv[2] || 'http://127.0.0.1:43992'
const local = process.argv[3] || 'http://127.0.0.1:43991'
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
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
const errors = []
const forbiddenRequests = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('request', (request) => {
  if (/sixshop|supabase|\/rest\/v1|\/functions\/v1|__local-review/i.test(request.url())) {
    forbiddenRequests.push(request.url())
  }
})

try {
  for (const width of [320, 360, 390, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of publicRoutes) {
      await page.goto(new URL(route, production).href, { waitUntil: 'domcontentloaded' })
      await page.locator('main h1').waitFor()
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        brokenImages: [...document.images].filter((image) => image.complete && !image.naturalWidth).map((image) => image.src),
        text: document.body.innerText,
      }))
      assert.equal(state.overflow, false, `${width} ${route}: overflow`)
      assert.deepEqual(state.brokenImages, [], `${width} ${route}: broken images`)
      assert.doesNotMatch(state.text, /TEST-(INQ|CONSULTATION)-/i)
    }
  }
  for (const route of adminRoutes) {
    await page.goto(new URL(route, production).href, { waitUntil: 'domcontentloaded' })
    assert.match(await page.locator('main h1').innerText(), /페이지를 찾을 수 없습니다/)
  }
  await page.goto(production, { waitUntil: 'networkidle' })
  const fonts = await page.evaluate(async () => {
    const specifications = ['480 32px "Pretendard Variable"', '500 19px "Cormorant Garamond"', '500 13px Geist']
    return Promise.all(specifications.map(async (font) => {
      const loaded = await document.fonts.load(font)
      return { font, count: loaded.length, loaded: loaded.every((face) => face.status === 'loaded') }
    }))
  })
  assert.ok(fonts.every((font) => font.count > 0 && font.loaded), JSON.stringify(fonts))
  assert.equal(await page.locator('.pd3-hero-illustration').count(), 1)
  const productionImage = await page.request.get(new URL('/images/jeongyu-urban-architecture.jpg', production).href)
  assert.doesNotMatch(productionImage.headers()['content-type'] || '', /^image\//)
  const localDirectImage = await page.request.get(new URL('/images/jeongyu-urban-architecture.jpg', local).href)
  assert.equal(localDirectImage.status(), 404)
  assert.deepEqual(forbiddenRequests, [], 'Unexpected restricted asset or backend request')
  assert.deepEqual(errors, [], 'Browser runtime errors')
  console.log(JSON.stringify({ result: 'PASS', publicRoutes: publicRoutes.length, widths: 6, productionAdminBlocked: adminRoutes.length, fonts, errors: errors.length }, null, 2))
} finally {
  await browser.close()
}
