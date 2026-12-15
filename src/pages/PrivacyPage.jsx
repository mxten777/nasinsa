import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import SiteLayout from '../components/premium/SiteLayout'
import { Container, EmptyState, PageHero } from '../components/premium/Primitives'

export default function PrivacyPage() {
  useEffect(() => {
    const title = '개인정보처리방침 | 행정사법인 정유'
    const description = '행정사법인 정유의 개인정보 처리 안내를 확인할 수 있습니다.'
    document.title = title
    for (const [selector, attribute, key, content] of [
      ['meta[name="description"]', 'name', 'description', description],
      ['meta[property="og:title"]', 'property', 'og:title', title],
      ['meta[property="og:description"]', 'property', 'og:description', description],
    ]) {
      let element = document.head.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attribute, key)
        document.head.append(element)
      }
      element.content = content
    }
  }, [])

  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero
          eyebrow="PRIVACY"
          title="개인정보처리방침"
          description="개인정보 처리 안내를 확인할 수 있습니다."
          breadcrumbs={[{ label: '개인정보처리방침' }]}
        />
        <section className="section">
          <Container>
            <EmptyState
              title="현재 게시된 개인정보처리방침이 없습니다."
              description="정확한 개인정보 처리 내용을 확인한 뒤 안내하겠습니다."
              action={<Link className="text-link" to="/">홈으로 돌아가기</Link>}
            />
          </Container>
        </section>
      </main>
    </SiteLayout>
  )
}
