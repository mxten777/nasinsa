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
  '/admin/consultations/TEST-INQ-001', '/admin/experts', '/admin/services',
  '/admin/cases', '/admin/insights', '/admin/faqs', '/admin/settings',
  '/admin/users', '/admin/audit-log',
]
const browser = await chromium.launch({ headless: true })
const errors = []

async function open(page, base, route) {
  await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' })
  await page.locator('main h1').waitFor()
}

async function scrollDown(page) {
  await page.evaluate(() => {
    const spacer = document.createElement('div')
    spacer.dataset.scrollTest = 'spacer'
    spacer.style.height = '2000px'
    document.body.append(spacer)
    window.scrollTo({ top: 1000, behavior: 'instant' })
  })
  await page.waitForFunction(() => window.scrollY >= 900)
}

async function follow(page, selector, destination) {
  await page.locator(selector).first().evaluate((element) => element.click())
  await page.waitForURL((url) => url.pathname === destination)
  await page.waitForFunction(() => window.scrollY === 0)
  await page.locator('main h1').waitFor()
}

try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
    page.on('pageerror', (error) => errors.push(error.message))
    for (const route of publicRoutes) {
      await open(page, production, route)
      await scrollDown(page)
      await follow(page, '.site-footer a[href="/services"]', '/services')
    }
    for (const route of adminRoutes) {
      await open(page, local, route)
      await scrollDown(page)
      await follow(page, 'a[href="/"]', '/')
    }

    for (const [route, selector, destination] of [
      ['/', '.brand-link[href="/"]', '/'],
      ['/', '.hero-actions a[href="/consultation"]', '/consultation'],
      ['/', '.pd3-practice-index a[href="/services/corporate"]', '/services/corporate'],
      ['/experts', '.pd3-member-card a[href="/experts/lee-jaecheol"]', '/experts/lee-jaecheol'],
      ['/services/corporate', '.service-detail-actions a[href="/consultation"]', '/consultation'],
    ]) {
      await open(page, production, route)
      await scrollDown(page)
      await follow(page, selector, destination)
    }
    if (viewport.width > 1000) {
      await open(page, production, '/')
      await scrollDown(page)
      await follow(page, '.desktop-navigation a[href="/about"]', '/about')
      await open(page, production, '/')
      await scrollDown(page)
      await follow(page, '.header-consult-link', '/consultation')
    } else {
      await open(page, production, '/')
      await scrollDown(page)
      await page.getByRole('button', { name: '메뉴 열기' }).evaluate((element) => element.click())
      await page.locator('.mobile-navigation-dialog[open]').waitFor()
      await follow(page, '.mobile-navigation-dialog a[href="/about"]', '/about')
    }

    await open(page, production, '/')
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }))
    await page.waitForFunction(() => Math.abs(window.scrollY - 1200) <= 2)
    await follow(page, '.site-footer a[href="/services"]', '/services')
    await page.evaluate(() => window.scrollTo({ top: 450, behavior: 'instant' }))
    await page.waitForFunction(() => Math.abs(window.scrollY - 450) <= 2)
    await page.goBack()
    await page.waitForFunction(() => Math.abs(window.scrollY - 1200) <= 2)
    await page.goForward()
    await page.waitForFunction(() => Math.abs(window.scrollY - 450) <= 2)

    await open(page, local, '/admin/consultations')
    await scrollDown(page)
    await follow(page, '.admin-sidebar a[href="/admin/experts"]', '/admin/experts')
    await page.goBack()
    await page.waitForFunction(() => Math.abs(window.scrollY - 1000) <= 2)

    await open(page, production, '/')
    await page.evaluate(() => {
      const target = document.createElement('div')
      target.id = 'scroll-test-anchor'
      target.style.cssText = 'height: 20px; margin-top: 800px'
      document.body.append(target)
      const link = document.createElement('a')
      link.href = '#scroll-test-anchor'
      link.id = 'scroll-test-link'
      document.body.append(link)
      window.scrollTo({ top: 500, behavior: 'instant' })
    })
    await page.waitForFunction(() => Math.abs(window.scrollY - 500) <= 2)
    await page.locator('#scroll-test-link').evaluate((element) => element.click())
    await page.waitForURL(/#scroll-test-anchor$/)
    await page.waitForFunction(() => window.scrollY > 1000)
    await page.goBack()
    await page.waitForFunction(() => Math.abs(window.scrollY - 500) <= 2)
    await page.goForward()
    await page.waitForFunction(() => window.scrollY > 1000)

    await open(page, production, '/')
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }))
    await page.waitForFunction(() => Math.abs(window.scrollY - 1200) <= 2)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => Math.abs(window.scrollY - 1200) <= 2)
    await open(page, production, '/about')
    await page.goBack()
    await page.waitForFunction(() => Math.abs(window.scrollY - 1200) <= 2)
    await page.close()
  }
  assert.deepEqual(errors, [], 'Browser runtime errors')
  console.log(JSON.stringify({ result: 'PASS', publicRoutes: publicRoutes.length, adminRoutes: adminRoutes.length, viewports: 2, navigation: 'top, same-page home, menu, consultation and details', history: 'back, forward, anchor, reload and full-document back', pageErrors: errors.length }, null, 2))
} finally {
  await browser.close()
}
