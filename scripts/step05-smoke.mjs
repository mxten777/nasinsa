import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const baseUrl = process.argv[2] || 'http://127.0.0.1:4173'
const development = process.argv.includes('--development')
const routes = [
  '/',
  '/about',
  '/about/greeting',
  '/about/location',
  '/services',
  '/services/corporate',
  '/services/land-development',
  '/services/compensation',
  '/services/grievance-appeals',
  '/services/preview',
  '/experts',
  '/experts/preview',
  '/insights',
  '/insights/cases',
  '/insights/cases/preview',
  '/insights/columns',
  '/insights/columns/preview',
  '/insights/administrative-info',
  '/insights/administrative-info/preview',
  '/insights/resources',
  '/insights/resources/preview',
  '/consultation',
  '/contact/phone',
  '/contact/kakao',
  '/faq',
  '/faq/preview',
  '/privacy',
  '/terms',
  '/403',
  '/404',
]
const widths = [320, 360, 390, 430, 768, 1024, 1280, 1440]
const routeSet = new Set([
  ...routes,
  '/insights/preview',
  '/experts/lee-jaecheol',
  '/experts/kim-heegyum',
  '/experts/park-shinhwan',
])
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
const pageErrors = []
const apiRequests = []
page.on('pageerror', (error) => pageErrors.push(error.message))
page.on('request', (request) => {
  if (/supabase|\/rest\/v1|\/functions\/v1/i.test(request.url())) apiRequests.push(request.url())
})

try {
  const routeResults = []
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of routes) {
      await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'domcontentloaded' })
      await page.locator('main h1').waitFor()
      await page.waitForFunction(() => document.querySelector('meta[name="description"]')?.content)
      for (const image of await page.locator('img[loading="lazy"]').all()) {
        await image.scrollIntoViewIfNeeded()
      }
      await page.waitForFunction(() => [...document.images].every((image) => image.complete))
      const state = await page.evaluate(() => ({
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content,
        heading: document.querySelector('main h1')?.innerText,
        documentWidth: document.documentElement.scrollWidth,
        documentHeight: document.documentElement.scrollHeight,
        failedImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.currentSrc || image.src),
        missingAlt: [...document.images].filter((image) => !image.hasAttribute('alt')).map((image) => image.currentSrc || image.src),
        robots: document.querySelector('meta[name="robots"]')?.content,
        openGraphTitle: document.querySelector('meta[property="og:title"]')?.content,
        openGraphDescription: document.querySelector('meta[property="og:description"]')?.content,
        canonicalCount: document.querySelectorAll('link[rel="canonical"]').length,
        structuredDataCount: document.querySelectorAll('script[type="application/ld+json"]').length,
        ids: [...document.querySelectorAll('[id]')].map((element) => element.id),
        internalLinks: [...document.querySelectorAll('#main-content a[href]')].map((link) => link.href).filter((href) => new URL(href).origin === new URL(location.href).origin),
        unsafeExternalLinks: [...document.querySelectorAll('a[target="_blank"]')].filter((link) => !link.rel.includes('noreferrer')).map((link) => link.href),
      }))
      assert.ok(state.heading, `Missing page heading: ${route} at ${width}px`)
      assert.ok(state.title && state.description, `Missing title/description: ${route}`)
      assert.ok(state.openGraphTitle && state.openGraphDescription, `Missing Open Graph fields: ${route}`)
      assert.ok(state.documentWidth <= width, `Horizontal overflow: ${route} at ${width}px`)
      for (const emptyState of await page.locator('main .empty-state').all()) {
        assert.equal(await emptyState.locator('h2').count(), 1, `Empty state heading level on ${route}`)
      }
      if (route === '/about' || route === '/services/corporate') {
        const contrast = await page.locator('.section-soft .section-description').evaluate((element) => {
          const luminance = (color) => {
            const channels = color.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
            if (!channels) throw new Error(`Expected opaque RGB color, got ${color}`)
            const linear = channels.slice(1).map((channel) => {
              const value = Number(channel) / 255
              return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
            })
            return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
          }
          const foreground = luminance(getComputedStyle(element).color)
          const background = luminance(getComputedStyle(element.closest('.section-soft')).backgroundColor)
          return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05)
        })
        assert.ok(contrast >= 4.5, `Insufficient description contrast on ${route} at ${width}px: ${contrast.toFixed(2)}:1`)
      }
      assert.deepEqual(state.failedImages, [], `Image failed to load: ${route} at ${width}px`)
      assert.deepEqual(state.missingAlt, [], `Image missing alt: ${route} at ${width}px`)
      assert.deepEqual(state.unsafeExternalLinks, [], `External link without safe rel: ${route}`)
      assert.equal(state.robots, 'noindex, nofollow', `Unexpected indexing policy: ${route}`)
      assert.equal(state.canonicalCount, 0, `Unexpected canonical without domain approval: ${route}`)
      assert.equal(state.structuredDataCount, 0, `Unverified structured data found: ${route}`)
      if (width === 390) {
        for (const href of state.internalLinks) {
          const target = new URL(href)
          assert.ok(routeSet.has(target.pathname), `Unregistered internal link on ${route}: ${target.pathname}`)
          if (target.hash) assert.ok(state.ids.includes(decodeURIComponent(target.hash.slice(1))), `Broken anchor on ${route}: ${target.hash}`)
        }
        routeResults.push({ route, title: state.title, heading: state.heading, height: state.documentHeight })
      }
    }
  }

  await page.setViewportSize({ width: 720, height: 900 })
  for (const route of routes) {
    await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'domcontentloaded' })
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    assert.ok(width <= 720, `720px reflow-equivalent overflow: ${route}`)
  }

  const memberPhotos = ['lee-jaecheol', 'kim-heegyum', 'park-shinhwan']
  for (const [route, members] of [['/', memberPhotos], ['/experts', memberPhotos], ...memberPhotos.map((slug) => [`/experts/${slug}`, [slug]])]) {
    await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'domcontentloaded' })
    await page.locator('main h1').waitFor()
    assert.equal(await page.locator('img.pd3-member-photo').count(), members.length, `Portraits on ${route}`)
    assert.equal(await page.locator('.pd3-member-photo-private').count(), 0, `Unexpected restricted portrait on ${route}`)
    const sources = await page.locator('img.pd3-member-photo').evaluateAll((images) => images.map((image) => image.src))
    for (const member of members) assert.ok(sources.some((src) => src.includes(`member-${member}`)), `Missing portrait for ${member} on ${route}`)
    for (const selector of ['.site-header-inner', '.site-footer', '.mobile-navigation-dialog']) {
      const logo = page.locator(`${selector} img.brand-logo`)
      assert.equal(await logo.count(), 1, `Logo in ${selector} on ${route}`)
      assert.match(await logo.getAttribute('src'), /jeongyu-logo/)
      await logo.evaluate((element) => element.decode())
      assert.ok(await logo.evaluate((element) => element.naturalWidth > 0), `Logo failed to load in ${selector} on ${route}`)
    }
    assert.equal(await page.locator('.site-header-inner').getByRole('link', { name: '행정사법인 정유貞蕤 홈' }).count(), 1)
    for (const image of await page.locator('img.pd3-member-photo').all()) {
      await image.scrollIntoViewIfNeeded()
      await image.evaluate((element) => element.decode())
      assert.ok(await image.evaluate((element) => element.naturalWidth > 0), `Portrait failed to load on ${route}`)
    }
  }

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(new URL('/', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  await page.locator('.skip-link').focus()
  await page.keyboard.press('Enter')
  assert.ok(page.url().endsWith('#main-content'), 'Skip link did not navigate to main content')

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(new URL('/services', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  assert.equal(await page.locator('.desktop-navigation').getByRole('link', { name: '전문 업무', exact: true }).getAttribute('aria-current'), 'page')
  assert.equal(await page.locator('.jy-service-intro h2').innerText(), '행정의 구조와\n현장을 함께\n살펴봅니다.')

  for (const width of [320, 390, 767]) {
    await page.setViewportSize({ width, height: 844 })
    assert.equal(await page.locator('.jy-service-intro h2').innerText(), '행정의 구조와 현장을 함께 살펴봅니다.')
  }
  await page.setViewportSize({ width: 768, height: 844 })
  assert.equal(await page.locator('.jy-service-intro h2').innerText(), '행정의 구조와\n현장을 함께\n살펴봅니다.')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(new URL('/', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  const menuButton = page.getByRole('button', { name: '메뉴 열기' })
  await menuButton.click()
  assert.equal(await page.locator('.mobile-navigation-dialog').evaluate((dialog) => dialog.open), true)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.mobile-navigation-dialog').evaluate((dialog) => !dialog.open), true)
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), '메뉴 열기')
  await menuButton.click()
  await page.locator('.mobile-navigation-dialog').getByRole('link', { name: '고객센터' }).click()
  assert.ok(page.url().endsWith('/faq'), 'Mobile navigation did not route to customer center')

  await page.goto(new URL('/insights', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  assert.equal(await page.getByRole('group', { name: '콘텐츠 분류' }).count(), 1)
  const caseFilter = page.getByRole('button', { name: /업무사례/ })
  await caseFilter.click()
  assert.equal(await caseFilter.getAttribute('aria-pressed'), 'true')
  await page.getByPlaceholder('검색어를 입력하세요').fill('검증용 검색')
  assert.match(await page.locator('.results-count').innerText(), /검색 결과 0건/)
  await page.getByRole('button', { name: /검색 조건 초기화/ }).click()
  assert.equal(await page.getByPlaceholder('검색어를 입력하세요').inputValue(), '')

  await page.goto(new URL('/faq', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  await page.getByPlaceholder('질문을 검색하세요').fill('상담')
  assert.match(await page.locator('.results-count').innerText(), /검색 결과 0건/)

  await page.goto(new URL('/consultation', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: /입력 항목 확인/ }).click()
  assert.match(await page.locator('#form-status').innerText(), /입력 항목을 확인/)
  await page.locator('#subject').selectOption('corporate')
  await page.locator('#name').fill('검증용')
  await page.locator('#contact').fill('01012345678')
  await page.locator('#message').fill('화면 검증을 위한 입력 예시입니다.')
  await page.locator('#consent').check()
  await page.getByRole('button', { name: /입력 항목 확인/ }).click()
  assert.match(await page.locator('#form-status').innerText(), /저장하거나 외부로 전송하지 않았습니다/)

  await page.goto(new URL('/admin', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  assert.match(await page.locator('main h1').innerText(), development ? /업무 현황/ : /페이지를 찾을 수 없습니다/)
  await page.goto(new URL('/admin/login', baseUrl).toString(), { waitUntil: 'domcontentloaded' })
  assert.match(await page.locator('main h1').innerText(), development ? /관리자 테스트 로그인/ : /페이지를 찾을 수 없습니다/)

  const robotsResponse = await page.request.get(new URL('/robots.txt', baseUrl).toString())
  const sitemapResponse = await page.request.get(new URL('/sitemap.xml', baseUrl).toString())
  assert.equal(robotsResponse.status(), 200)
  assert.match(await robotsResponse.text(), /Sitemap: https:\/\/nasinsa\.vercel\.app\/sitemap\.xml/)
  assert.equal(sitemapResponse.status(), 200)
  const sitemapPaths = [...(await sitemapResponse.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => new URL(url).pathname)
  assert.equal(sitemapPaths.length, 18)
  assert.ok(sitemapPaths.every((route) => !route.startsWith('/admin') && route !== '/consultation' && !route.includes('/preview')))

  assert.deepEqual(apiRequests, [], 'Unexpected Supabase/API request in UI-only flow')
  assert.deepEqual(pageErrors, [], 'Browser runtime errors were reported')
  console.log(JSON.stringify({
    result: 'PASS',
    publicRoutes: routes.length,
    routeViewportChecks: routes.length * widths.length,
    routeChecksAt720CssPixels: routes.length,
    widths,
    routes: routeResults,
    mobileNavigation: 'PASS (open, Escape close, focus return, route)',
    keyboardSkipLink: 'PASS',
    insightSearchAndFilter: 'PASS',
    faqSearch: 'PASS',
    consultationValidation: 'PASS (invalid and local-only valid input)',
    privacySeo: 'PASS (noindex, no canonical, no unverified structured data)',
    adminRoutes: development ? 'PASS (local test screens)' : 'PASS (production blocked)',
    apiRequests: apiRequests.length,
    pageErrors: pageErrors.length,
  }, null, 2))
} finally {
  await browser.close()
}
