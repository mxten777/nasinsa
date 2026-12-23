import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const baseUrl = process.argv[2] || 'http://127.0.0.1:4173'
const publicRoutes = ['/', '/consultation']
const adminRoutes = [
  '/admin/login', '/admin', '/admin/consultations', '/admin/consultations/TEST-INQ-001',
  '/admin/experts', '/admin/services', '/admin/cases', '/admin/insights',
  '/admin/faqs', '/admin/settings', '/admin/users', '/admin/audit-log',
]
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
const apiRequests = []
const pageErrors = []
page.on('pageerror', (error) => pageErrors.push(error.message))
page.on('request', (request) => {
  if (/supabase|\/rest\/v1|\/functions\/v1/i.test(request.url())) apiRequests.push(request.url())
})

try {
  await page.goto(new URL('/', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  for (const route of publicRoutes) {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'domcontentloaded' })
    assert.ok(await page.locator('main h1').count())
  }

  await page.goto(new URL('/consultation', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: /입력 항목 확인/ }).click()
  assert.match(await page.locator('#form-status').innerText(), /입력 항목을 확인/)

  await page.goto(new URL('/admin/login', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => document.querySelector('.admin-login-brand img')?.complete)
  assert.ok(await page.locator('.admin-login-brand img').evaluate((image) => image.complete && image.naturalWidth > 0), 'Official logo did not load')
  await page.locator('#demo-role').selectOption('consultation_assignee')
  await page.getByRole('button', { name: '로컬 세션 시작' }).click()
  assert.match(await page.locator('.admin-login-message').innerText(), /로컬 테스트 세션/)

  for (const route of adminRoutes) {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'domcontentloaded' })
    await page.locator('main h1').waitFor({ timeout: 10000 })
    assert.ok(await page.locator('main h1').count(), `Missing admin heading: ${route}`)
  }

  await page.goto(new URL('/admin/consultations', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  await page.locator('.admin-result-count').waitFor()
  assert.equal(await page.locator('.data-table tbody tr').count(), 10)
  assert.match(await page.locator('.data-table tbody tr').first().innerText(), /TEST-INQ-001/)
  assert.equal(await page.getByRole('button', { name: '이전 페이지' }).isDisabled(), true)
  for (let index = 0; index < 3; index += 1) await page.getByRole('button', { name: '다음 페이지' }).click()
  assert.match(await page.locator('.data-table tbody tr').first().innerText(), /TEST-INQ-031/)
  assert.match(await page.locator('.data-table tbody tr').last().innerText(), /TEST-INQ-040/)
  assert.equal(await page.getByRole('button', { name: '다음 페이지' }).isDisabled(), true)
  await page.getByRole('button', { name: '이전 페이지' }).click()
  assert.match(await page.locator('.data-table tbody tr').first().innerText(), /TEST-INQ-021/)
  await page.getByLabel('상태 필터').selectOption('received')
  assert.equal(await page.locator('.data-table tbody tr').count(), 7)
  assert.equal(await page.getByRole('button', { name: '이전 페이지' }).isDisabled(), true)
  await page.getByLabel('상태 필터').selectOption('')
  for (let index = 0; index < 3; index += 1) await page.getByRole('button', { name: '다음 페이지' }).click()
  await page.locator('.admin-search input').fill('TEST-INQ-001')
  assert.equal(await page.locator('.data-table tbody tr').count(), 1)
  assert.equal(await page.getByRole('button', { name: '이전 페이지' }).isDisabled(), true)
  await page.getByLabel('상태 필터').selectOption('received')
  assert.equal(await page.locator('.data-table tbody .admin-status').innerText(), '신규 접수')
  await page.locator('.admin-search input').fill('NO-MATCH')
  assert.equal(await page.locator('.data-table tbody tr').count(), 0)
  assert.match(await page.locator('.admin-empty').innerText(), /조건에 맞는 상담이 없습니다/)
  assert.equal(await page.getByRole('button', { name: '다음 페이지' }).isDisabled(), true)
  await page.goto(new URL('/admin/consultations/TEST-INQ-001', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  assert.equal(await page.getByRole('navigation', { name: '관리자 메뉴' }).getByRole('link', { name: '상담 관리' }).getAttribute('aria-current'), 'page')
  await page.getByRole('button', { name: '모의 저장' }).click()
  assert.match(await page.locator('.admin-inline-message').innerText(), /실제 DB에는 저장되지 않았습니다/)
  await page.getByRole('link', { name: '상담 목록으로' }).click()
  assert.ok(page.url().endsWith('/admin/consultations'))
  await page.getByRole('navigation', { name: '관리자 메뉴' }).getByRole('link', { name: '감사 기록' }).click()
  assert.ok(page.url().endsWith('/admin/audit-log'))

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(new URL('/admin', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  const menuToggle = page.getByRole('button', { name: '업무 메뉴' })
  assert.equal(await menuToggle.getAttribute('aria-expanded'), 'false')
  assert.equal(await page.locator('#admin-menu').isVisible(), false)
  await menuToggle.click()
  assert.equal(await menuToggle.getAttribute('aria-expanded'), 'true')
  assert.equal(await page.locator('#admin-menu a').count(), 10)
  await menuToggle.click()
  assert.equal(await page.locator('#admin-menu').isVisible(), false)
  await menuToggle.click()
  await page.getByRole('navigation', { name: '관리자 메뉴' }).getByRole('link', { name: '감사 기록' }).click()
  assert.ok(page.url().endsWith('/admin/audit-log'))
  assert.equal(await page.getByRole('button', { name: '업무 메뉴' }).getAttribute('aria-expanded'), 'false')

  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1024 })
    for (const route of [...adminRoutes, '/consultation']) {
      await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'domcontentloaded' })
      await page.locator('main h1').waitFor()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
      assert.equal(overflow, false, `Horizontal overflow: ${route} at ${width}px`)
      if (width === 390 && route === '/admin/consultations') {
        const detailLinkFits = await page.locator('.data-table tbody tr:first-child .text-link').evaluate((link) => {
          const linkRect = link.getBoundingClientRect()
          const tableRect = link.closest('.data-table-wrap').getBoundingClientRect()
          return linkRect.left >= tableRect.left && linkRect.right <= tableRect.right
        })
        assert.ok(detailLinkFits, 'Mobile consultation detail link must fit without horizontal scrolling')
      }
    }
  }

  assert.deepEqual(apiRequests, [], 'No Supabase/API request is allowed in STEP 06 test flow')
  assert.deepEqual(pageErrors, [], 'Browser runtime errors')
  console.log(JSON.stringify({
    result: 'PASS',
    publicRoutes: publicRoutes.length,
    adminRoutes: adminRoutes.length,
    consultationValidation: 'PASS',
    localRoleSession: 'PASS',
    localMockSave: 'PASS',
    responsive: 'PASS',
    apiRequests: apiRequests.length,
    pageErrors: pageErrors.length,
  }, null, 2))
} finally {
  await browser.close()
}
