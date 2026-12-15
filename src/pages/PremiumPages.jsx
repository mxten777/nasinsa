import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, ChevronRight, Compass, FileText, Filter, Inbox, Landmark, LayoutDashboard, MapPinned, Search, Settings2, ShieldCheck, UsersRound } from 'lucide-react'
import SiteLayout from '../components/premium/SiteLayout'
import {
  Breadcrumb,
  ConsultationCTA,
  Container,
  DataTable,
  EmptyState,
  FormControl,
  PageHero,
  PrimaryButton,
  SearchAndFilter,
  SectionHeading,
  ServiceCard,
  StatusIndicator,
} from '../components/premium/Primitives'
import '../premium.css'
import '../premium-design-3.css'
import { OFFICIAL_ABOUT, OFFICIAL_MEMBERS, OFFICIAL_WELCOME } from '../data/officialContent'

const SERVICES = [
  {
    slug: 'corporate',
    number: '01',
    title: '기업 행정컨설팅',
    description: '기업 활동 과정에서 발생하는 행정규제와 인허가 문제를 분석하고 현실적인 대응방안을 모색합니다.',
    focus: ['기업 고충민원', '공장설립', '산업단지 입주', '각종 인허가', '환경·건축 관련 행정문제', '행정규제 검토', '정부지원사업', '기업 행정자문'],
    icon: Compass,
  },
  {
    slug: 'land-development',
    number: '02',
    title: '토지·개발 인허가',
    description: '토지의 개발과 이용에 적용되는 관계 법령과 도시계획, 관계기관 협의를 종합적으로 검토합니다.',
    focus: ['개발행위허가', '토지이용 관련 인허가', '공장 및 사업시설 인허가', '국·공유지 관련 업무', '복합민원'],
    icon: MapPinned,
  },
  {
    slug: 'compensation',
    number: '03',
    title: '토지보상',
    description: '공익사업에 따른 토지·건축물·지장물 및 영업보상 자료와 관계 법령을 검토합니다.',
    focus: ['토지보상', '지장물·영업보상', '보상협의', '수용재결', '이의재결', '보상 관련 의견서'],
    icon: Landmark,
  },
  {
    slug: 'grievance-appeals',
    number: '04',
    title: '고충민원·행정심판',
    description: '행정기관 처분이나 장기간 해결되지 않는 민원을 사실관계와 관계 법령을 기준으로 검토합니다.',
    focus: ['고충민원', '행정심판 관련 서류', '처분 관련 의견서', '행정기관 제출서류', '복합민원', '권익구제'],
    icon: FileText,
  },
]

function usePageTitle(title, description = '행정사법인 정유의 공식 업무 분야와 공개 안내를 확인하세요.') {
  useEffect(() => {
    const pageTitle = title === '홈'
      ? '행정사법인 정유 | 기업 행정컨설팅·토지·개발 인허가·토지보상·행정심판'
      : `${title} | 행정사법인 정유`
    document.title = pageTitle
    const setMeta = (selector, attribute, key, content) => {
      let element = document.head.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attribute, key)
        document.head.append(element)
      }
      element.content = content
    }
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[name="robots"]', 'name', 'robots', 'noindex, nofollow')
    setMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
  }, [title, description])
}

function OfficialPortrait({ member, variant = 'card' }) {
  return import.meta.env.DEV
    ? <img className={`pd3-member-photo pd3-member-photo-${variant}`} src={member.imageSource} alt={`${member.name} ${member.title}`} loading="lazy" />
    : <div className={`pd3-member-photo pd3-member-photo-${variant} pd3-member-photo-private`} aria-label="공식 사진 공개 승인 대기"><span>공식 사진<br />공개 승인 후 게시</span></div>
}

function ServiceGrid({ cards = SERVICES }) {
  return <div className="service-grid">{cards.map((service) => <ServiceCard key={service.slug} number={service.number} title={service.title} description={service.description} icon={service.icon} to={`/services/${service.slug}`} />)}</div>
}

function HomeHero() {
  return (
    <>
      <section className="home-hero pd3-home-hero">
        <figure className="pd3-hero-photo">
          {import.meta.env.DEV && import.meta.env.VITE_LOCAL_HERO_AVAILABLE
            ? <><img src="/__local-review/hero.jpg" alt="도심의 현대적인 업무용 건물과 하늘" fetchPriority="high" /><figcaption>도시·건축 참고 이미지</figcaption></>
            : <><svg className="pd3-hero-illustration" viewBox="0 0 640 640" fill="none" aria-hidden="true">
                <path className="architecture-shadow" d="M75 550 250 104 525 240 640 550Z" />
                <path className="architecture-outer" d="M90 550 250 105 525 240 610 550M250 105v445M525 240v310" />
                <path className="architecture-inner" d="M135 550 270 170 480 270 548 550M180 550l115-320 142 68 52 252" />
                <path className="architecture-floor" d="M127 450h456M151 383h415M176 316h372M202 248h319" />
                <path className="architecture-axis" d="M30 550h610M250 65v510" />
              </svg><figcaption>건축에서 영감을 얻은 그래픽</figcaption></>}
        </figure>
        <Container className="home-hero-inner pd3-home-hero-inner">
          <div className="hero-copy pd3-hero-copy">
            <p className="eyebrow eyebrow-light">행정의 구조와 현장을 이해하는 행정사법인</p>
            <h1>복잡한 행정 문제,<br /><span>맥락과 방향을 함께 읽습니다.</span></h1>
            <p className="hero-description">기업과 국민이 마주한 사안을 행정의 구조와 현장에서 차분히 검토하고, 필요한 다음 절차를 분명하게 안내합니다.</p>
            <div className="hero-actions"><PrimaryButton to="/services">전문 분야 살펴보기</PrimaryButton><Link to="/consultation" className="hero-text-link">상담 안내 <ArrowRight size={16} /></Link></div>
          </div>
        </Container>
      </section>
      <section className="pd3-practice-strip" aria-label="핵심 전문 분야">
        <Container>
          <nav className="pd3-practice-index" aria-label="전문 분야 바로가기">
          {SERVICES.map((service) => (
            <Link key={service.slug} to={`/services/${service.slug}`}>
              <span>{service.number}</span><strong>{service.title}</strong><ArrowRight size={15} aria-hidden="true" />
            </Link>
          ))}
          </nav>
        </Container>
      </section>
    </>
  )
}

function HomeServices() {
  return (
    <section id="expertise" className="section section-services">
      <Container>
        <SectionHeading eyebrow="AREAS OF PRACTICE" title="행정의 여러 지점, 네 가지 전문 분야" description="기업 활동부터 토지·개발, 보상과 권익구제까지 분야별로 살펴봅니다." />
        <ServiceGrid />
      </Container>
    </section>
  )
}

function HomeAbout() {
  return (
    <section className="section section-about">
      <Container className="about-layout">
        <div className="about-mark pd3-about-mark" aria-hidden="true"><span>행정과 국민 사이</span><strong>신뢰받는 가교</strong></div>
        <div className="about-copy">
          <SectionHeading eyebrow="ABOUT JEONGYU" title="행정의 현장과 제도를 함께 살핍니다." description="기업과 국민이 마주한 행정 문제의 구조를 이해하고, 현실적인 선택지를 찾습니다." />
          <div className="principle-list">
            <div><span>01</span><p><strong>중앙과 지방을 잇는 행정 경험</strong><br />다양한 행정 현장에서 쌓은 경험을 바탕으로 사안을 바라봅니다.</p></div>
            <div><span>02</span><p><strong>정책과 현장의 조건을 함께</strong><br />제도뿐 아니라 실제 상황과 관계기관의 맥락을 살핍니다.</p></div>
            <div><span>03</span><p><strong>분야별 경험을 모아</strong><br />서로 다른 관점과 전문성을 연결해 해결 방향을 검토합니다.</p></div>
          </div>
          <Link to="/about" className="text-link">법인소개 보기 <ArrowRight size={16} /></Link>
        </div>
      </Container>
    </section>
  )
}

function HomeExperts() {
  return (
    <section className="section section-experts">
      <Container>
        <div className="section-heading-row">
          <SectionHeading eyebrow="PEOPLE" title="정유의 구성원" description="행정 현장에서 쌓은 경험과 분야별 전문성을 살펴봅니다." />
          <Link to="/experts" className="text-link">전체 보기 <ArrowRight size={16} /></Link>
        </div>
        <div className="official-member-home-list pd3-member-home-list">
          {OFFICIAL_MEMBERS.map((member) => (
            <Link className="official-member-home pd3-member-home" to={`/experts/${member.slug}`} key={member.slug}>
              <OfficialPortrait member={member} variant="home" />
              <span className="pd3-member-home-copy"><span>{member.name}</span>
                <strong>{member.title}</strong>
                <small>{member.areas.slice(0, 3).join(' · ')}</small>
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </Container>
    </section>
  )
}

function HomeInsights() {
  const categories = [
    { number: '01', title: '업무사례', note: '사례와 쟁점' },
    { number: '02', title: '전문가 칼럼', note: '현장의 관점' },
    { number: '03', title: '행정정보', note: '제도와 절차' },
  ]
  return (
    <section className="section section-insights">
      <Container>
        <div className="section-heading-row">
          <SectionHeading eyebrow="INSIGHTS" title="행정의 흐름을 읽는 지식" description="업무사례와 현장의 관점, 행정정보를 한곳에서 살펴보는 콘텐츠 플랫폼입니다." />
          <Link to="/insights" className="text-link">인사이트 전체 보기 <ArrowRight size={16} /></Link>
        </div>
        <Link className="insight-feature" to="/insights">
          <span className="insight-feature-index">J / 01</span>
          <span className="insight-feature-copy"><span className="eyebrow">THE JOURNAL</span><strong>현재 공개된 인사이트가 없습니다.</strong><span>공개된 글은 이 영역에서 확인하실 수 있습니다.</span></span>
          <span className="insight-feature-art" aria-hidden="true"><span>知</span><i /><i /><i /></span>
        </Link>
        <div className="insight-category-grid">
          {categories.map((item) => <Link to="/insights" className="insight-category" key={item.number}><span>{item.number}</span><h3>{item.title}</h3><p>{item.note}</p><ArrowRight size={18} aria-hidden="true" /></Link>)}
        </div>
      </Container>
    </section>
  )
}

function HomeConsultation() {
  return (
    <section className="section section-consultation">
      <Container>
        <SectionHeading eyebrow="HOW TO START" title="상담 전, 필요한 내용부터 확인하세요." description="상담 가능 여부와 제출할 내용은 구체적인 사실관계에 따라 달라집니다. 민감한 식별정보나 원본 서류는 입력하지 마세요." />
        <div className="consult-steps">
          <div><span>01</span><h3>분야를 살펴봅니다</h3><p>관심 있는 업무 분야와 안내를 먼저 확인합니다.</p></div>
          <div><span>02</span><h3>필요한 내용만 정리합니다</h3><p>사건 개요 위주로, 민감정보 없이 요점을 정리합니다.</p></div>
          <div><span>03</span><h3>상담 안내를 확인합니다</h3><p>상담 절차와 필요한 안내를 확인합니다.</p></div>
        </div>
        <PrimaryButton to="/consultation">상담 화면 보기</PrimaryButton>
      </Container>
    </section>
  )
}

export function LandingPage() {
  usePageTitle('홈', '기업 행정컨설팅, 토지·개발 인허가, 토지보상, 고충민원·행정심판 분야를 안내합니다.')
  return <SiteLayout><main id="main-content"><HomeHero /><HomeServices /><HomeAbout /><HomeExperts /><HomeInsights /><HomeConsultation /><ConsultationCTA /></main></SiteLayout>
}

export function AboutPage() {
  usePageTitle('법인소개', '행정사법인 정유의 소개와 행정 문제를 살피는 접근을 확인하세요.')
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="ABOUT JEONGYU" title={<>행정의 현장과 제도를<br />함께 이해합니다.</>} description="행정사법인 정유는 중앙정부와 지방자치단체 등 다양한 행정 현장에서 쌓은 경험을 바탕으로 기업과 국민의 행정 문제를 살펴봅니다." breadcrumbs={[{ label: '법인소개' }]} />
        <section className="section">
          <Container className="about-detail-layout">
            <div className="about-detail-lead"><p className="eyebrow">OUR APPROACH</p><h2>행정을 아는 것을 넘어,<br />움직이는 방식을 이해합니다.</h2><span className="about-detail-seal" aria-hidden="true">貞蕤</span></div>
            <div className="about-detail-copy">
              <p>{OFFICIAL_ABOUT.lead}</p>
              <p>중앙정부와 지방자치단체의 정책수립과 집행 경험을 바탕으로 법령 검토를 넘어 정책의 취지와 현장의 여건을 함께 살펴 현실적인 해결방안을 모색합니다.</p>
              <a className="source-reference" href="https://jeongyu.com/about" target="_blank" rel="noreferrer">공식 법인소개에서 더 알아보기 <ArrowRight size={15} aria-hidden="true" /></a>
            </div>
          </Container>
        </section>
        <section className="section section-soft">
          <Container>
            <SectionHeading eyebrow="OUR PERSPECTIVE" title="정유가 살펴보는 세 가지 관점" description="공식 법인소개에서 강조하는 행정 경험과 현장 이해, 분야 간 협업을 바탕으로 구성했습니다." />
            <div className="principle-grid">
              {[
                ['01', '중앙과 지방을 아우르는 행정 경험'],
                ['02', '정책의 취지와 현장의 여건'],
                ['03', '분야별 경험을 결합하는 협업'],
              ].map(([number, text]) => <article key={number}><span>{number}</span><h3>{text}</h3></article>)}
            </div>
          </Container>
        </section>
        <ConsultationCTA />
      </main>
    </SiteLayout>
  )
}

export function ServicesPage() {
  usePageTitle('전문 업무', '기업 행정컨설팅, 토지·개발 인허가, 토지보상, 고충민원·행정심판 분야를 살펴보세요.')
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="AREAS OF PRACTICE" title="전문 업무" description="기업 행정컨설팅부터 토지·개발 인허가, 토지보상, 고충민원·행정심판까지 주요 분야를 살펴봅니다." breadcrumbs={[{ label: '전문 업무' }]} />
        <section className="section">
          <Container><ServiceGrid /></Container>
        </section>
        <section className="section section-soft">
          <Container className="scope-note-layout"><div><p className="eyebrow">HOW WE WORK</p><h2>사안의 맥락을<br />먼저 살펴봅니다.</h2></div><div><p>행정 절차는 사실관계와 관계 법령, 기관별 기준에 따라 달라질 수 있습니다. 해당 분야의 업무 내용과 적용 가능한 절차를 구체적인 상황에 맞춰 검토합니다.</p><p>표시된 주요 분야는 공식 홈페이지의 업무 소개를 바탕으로 정리했습니다. 실제 가능 업무와 진행 방식은 개별 상담을 통해 확인할 수 있습니다.</p></div></Container>
        </section>
        <ConsultationCTA />
      </main>
    </SiteLayout>
  )
}

export function ServiceDetailPage() {
  const { slug } = useParams()
  const service = SERVICES.find((item) => item.slug === slug)
  usePageTitle(service?.title ?? '세부 업무 안내', service?.description ?? '현재 공개된 세부 업무 안내와 주요 분야를 확인하세요.')
  if (!service && slug === 'preview') {
    return (
      <SiteLayout>
        <main id="main-content">
          <PageHero eyebrow="AREAS OF PRACTICE" title="세부 업무 안내" description="개별 업무의 공개 범위와 안내를 확인할 수 있습니다." breadcrumbs={[{ label: '전문 업무', to: '/services' }, { label: '세부 업무' }]} compact />
          <section className="section"><Container><EmptyState title="공개된 세부 업무가 없습니다." description="확인된 주요 업무 분야를 먼저 살펴보세요." action={<Link className="text-link" to="/services">전문 업무 전체 보기 <ArrowRight size={16} aria-hidden="true" /></Link>} /></Container></section>
        </main>
      </SiteLayout>
    )
  }
  if (!service) return <NotFoundPage />
  const Icon = service.icon
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow={`AREAS OF PRACTICE / ${service.number}`} title={service.title} description={service.description} breadcrumbs={[{ label: '전문 업무', to: '/services' }, { label: service.title }]} compact />
        <section className="section pd3-service-detail-section">
          <Container className="service-detail-layout">
            <div className="service-detail-aside"><span className="service-detail-number">{service.number}</span><span className="service-detail-icon"><Icon size={38} strokeWidth={1.2} /></span><span>{service.number} / FOUR PRACTICE AREAS</span><p>행정의 맥락을 살피는 분야별 전문성</p></div>
            <div className="service-detail-content">
              <p className="eyebrow">PRACTICE OVERVIEW</p><h2>사안의 조건과 절차를<br />함께 살펴봅니다.</h2>
              <p>{service.description} 아래 항목은 공식 홈페이지에 소개된 주요 분야를 읽기 쉽게 요약한 것으로, 구체적인 검토 범위는 개별 상황에 따라 달라집니다.</p>
              <div className="service-focus-list">
                {service.focus.map((item, index) => <div key={item}><span>0{index + 1}</span><strong>{item}</strong><ArrowRight size={15} aria-hidden="true" /></div>)}
              </div>
              <p className="content-disclaimer">진행 가능 여부와 필요한 절차는 구체적인 사실관계를 확인한 후 안내합니다.</p>
              <div className="service-detail-actions"><PrimaryButton to="/consultation">상담 안내 보기</PrimaryButton><Link className="text-link" to="/services">다른 업무 분야 <ArrowRight size={16} aria-hidden="true" /></Link></div>
            </div>
          </Container>
        </section>
        <section className="section section-soft"><Container><SectionHeading eyebrow="RELATED SERVICES" title="함께 살펴볼 수 있는 분야" description="분야 간 실제 연계 여부는 개별 검토가 필요합니다." /><ServiceGrid cards={SERVICES.filter((item) => item.slug !== service.slug).slice(0, 3)} /></Container></section>
      </main>
    </SiteLayout>
  )
}

export function ExpertsPage() {
  usePageTitle('전문가', '행정사법인 정유의 공개 구성원 소개를 확인하세요.')
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="PEOPLE" title="구성원 소개" description="중앙정부와 지방자치단체 현장에서 쌓은 행정 경험과 전문분야를 확인합니다." breadcrumbs={[{ label: '구성원 소개' }]} />
        <section className="section pd3-experts-section">
          <Container>
            <div className="official-member-grid pd3-member-grid">
              {OFFICIAL_MEMBERS.map((member) => (
                <article className="official-member-card pd3-member-card" key={member.slug}>
                  <OfficialPortrait member={member} />
                  <div className="official-member-copy">
                    <p className="eyebrow">{member.title}</p>
                    <h2>{member.name}</h2>
                    <blockquote>{member.quote}</blockquote>
                    <p>{member.summary}</p>
                    <div className="official-member-areas">{member.areas.map((area) => <span key={area}>{area}</span>)}</div>
                    <Link className="text-link" to={`/experts/${member.slug}`}>프로필 상세 <ArrowRight size={16} aria-hidden="true" /></Link>
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>
        <ConsultationCTA />
      </main>
    </SiteLayout>
  )
}

export function ExpertDetailPage() {
  const { slug } = useParams()
  const member = OFFICIAL_MEMBERS.find((item) => item.slug === slug)
  usePageTitle('전문가 프로필', '공개된 구성원 프로필과 담당 업무 분야를 확인하세요.')
  if (slug === 'preview') {
    return <SiteLayout><main id="main-content"><PageHero eyebrow="PEOPLE" title="구성원 프로필" description="정유의 구성원과 담당 분야를 소개합니다." breadcrumbs={[{ label: '구성원 소개', to: '/experts' }, { label: '프로필' }]} compact /><section className="section"><Container><EmptyState title="추가 구성원 프로필은 공개 승인 후 안내합니다." description="현재는 공식 홈페이지에 공개된 구성원 정보를 확인할 수 있습니다." action={<Link className="text-link" to="/experts">구성원 목록으로 <ArrowRight size={16} aria-hidden="true" /></Link>} /></Container></section></main></SiteLayout>
  }
  if (!member) return <NotFoundPage />
  return (
    <SiteLayout>
      <main id="main-content">
        <section className="pd3-profile-hero">
          <Container>
            <Breadcrumb items={[{ label: '구성원 소개', to: '/experts' }, { label: member.name }]} />
            <div className="official-profile-layout pd3-profile-layout">
              <OfficialPortrait member={member} variant="profile" />
              <article className="official-profile-copy">
                <p className="eyebrow">{member.title}</p>
                <h1 className="pd3-profile-name">{member.name}</h1>
                <blockquote>{member.quote}</blockquote>
                <p>{member.summary}</p>
                <h2>주요 전문분야</h2>
                <div className="official-member-areas">{member.areas.map((area) => <span key={area}>{area}</span>)}</div>
                <h2>주요 경력</h2>
                <ul>{member.careers.map((career) => <li key={career}>{career}</li>)}</ul>
                <h2>학력</h2>
                <ul>{member.education.map((education) => <li key={education}>{education}</li>)}</ul>
              </article>
            </div>
          </Container>
        </section>
        <ConsultationCTA />
      </main>
    </SiteLayout>
  )
}

export function InsightsPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const hasFilters = Boolean(query.trim() || filter)
  usePageTitle('인사이트', '업무사례, 전문가 칼럼, 행정정보와 자료실의 공개 콘텐츠를 검색하세요.')
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="THE JOURNAL" title="정유 인사이트" description="업무사례와 전문가의 관점, 행정정보를 통해 행정의 흐름을 살펴봅니다." breadcrumbs={[{ label: '인사이트' }]} />
        <section className="section">
          <Container>
            <div className="insight-editorial-hero"><div><p className="eyebrow">EDITORIAL / 01</p><h2>행정의 흐름을<br />읽는 지식과 관점.</h2><p>업무와 제도를 이해하는 데 필요한 콘텐츠를 한곳에서 살펴보세요.</p></div><div className="insight-editorial-mark" aria-hidden="true"><span>知</span><i /><i /><i /></div></div>
            <div className="insight-topic-list" aria-label="콘텐츠 분류">
              {['업무사례', '전문가 칼럼', '행정정보'].map((category, index) => <button key={category} type="button" className={filter === category ? 'is-active' : ''} aria-pressed={filter === category} onClick={() => setFilter(filter === category ? '' : category)}><span>0{index + 1}</span>{category}</button>)}
            </div>
            <SearchAndFilter query={query} onQueryChange={setQuery} filter={filter} onFilterChange={setFilter} options={['업무사례', '전문가 칼럼', '행정정보', '자료실']} />
            <p className="results-count" aria-live="polite">{hasFilters ? '검색 결과 0건' : '게시된 콘텐츠 0건'}</p>
            <EmptyState title={hasFilters ? '조건에 맞는 콘텐츠가 없습니다.' : '현재 게시된 콘텐츠가 없습니다.'} description={hasFilters ? '검색어를 지우거나 분류를 바꿔 다시 확인해 주세요.' : '새로운 콘텐츠를 준비 중입니다.'} action={hasFilters && <button type="button" className="text-link" onClick={() => { setQuery(''); setFilter('') }}>검색 조건 초기화 <ArrowRight size={16} /></button>} />
          </Container>
        </section>
      </main>
    </SiteLayout>
  )
}

export function InsightDetailPage() {
  const { pathname } = useLocation()
  const category = pathname.split('/')[2]
  const categoryInfo = CONTENT_CATEGORIES.find((item) => item.slug === category)
  const categoryTitle = categoryInfo?.title ?? '인사이트'
  usePageTitle(`${categoryTitle} 상세`, `${categoryTitle}의 공개 콘텐츠와 관련 업무 분야를 확인하세요.`)
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="THE JOURNAL" title={categoryTitle} description="공개 콘텐츠와 관련 안내를 확인할 수 있습니다." breadcrumbs={[{ label: '인사이트', to: '/insights' }, { label: categoryTitle, to: categoryInfo?.path ?? '/insights' }, { label: '상세' }]} compact />
        <section className="section">
          <Container className="insight-detail-layout">
            <article className="insight-detail-article">
              <p className="eyebrow">{categoryTitle}</p>
              <h2>현재 공개된 콘텐츠가 없습니다.</h2>
              <p>이 페이지에서 확인할 수 있는 공개 글이 없습니다.</p>
              <Link className="text-link" to={categoryInfo?.path ?? '/insights'}>{categoryTitle} 목록으로 <ArrowRight size={16} aria-hidden="true" /></Link>
            </article>
            <aside className="insight-related-services"><p className="eyebrow">EXPLORE PRACTICE</p><h3>전문 업무 둘러보기</h3>{SERVICES.map((service) => <Link to={`/services/${service.slug}`} key={service.slug}>{service.title}<ArrowRight size={15} aria-hidden="true" /></Link>)}</aside>
          </Container>
        </section>
      </main>
    </SiteLayout>
  )
}

const CONTENT_CATEGORIES = [
  { slug: 'cases', title: '업무사례', path: '/insights/cases' },
  { slug: 'columns', title: '전문가 칼럼', path: '/insights/columns' },
  { slug: 'administrative-info', title: '행정정보', path: '/insights/administrative-info' },
  { slug: 'resources', title: '자료실', path: '/insights/resources' },
]

export function ContentCategoryPage() {
  const { pathname } = useLocation()
  const category = CONTENT_CATEGORIES.find((item) => item.path === pathname) ?? CONTENT_CATEGORIES[0]
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const hasFilters = Boolean(query.trim() || filter)
  usePageTitle(category.title, `${category.title}의 공개 자료를 검색하고 확인하세요.`)
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="JEONGYU INSIGHTS" title={category.title} description="공개된 콘텐츠를 검색하고 분류별로 살펴봅니다." breadcrumbs={[{ label: '인사이트', to: '/insights' }, { label: category.title }]} />
        <section className="section">
          <Container>
            <SearchAndFilter query={query} onQueryChange={setQuery} filter={filter} onFilterChange={setFilter} options={CONTENT_CATEGORIES.map((item) => item.title)} />
            <p className="results-count" aria-live="polite">{hasFilters ? '검색 결과 0건' : '게시된 콘텐츠 0건'}</p>
            <EmptyState
              title={hasFilters ? '조건에 맞는 콘텐츠가 없습니다.' : '현재 공개된 콘텐츠가 없습니다.'}
              description={hasFilters ? '검색어를 지우거나 분류를 바꿔 다시 확인해 주세요.' : '공개된 글이 등록되면 이 목록에서 확인할 수 있습니다.'}
              action={hasFilters
                ? <button type="button" className="text-link" onClick={() => { setQuery(''); setFilter('') }}>검색 조건 초기화 <ArrowRight size={16} aria-hidden="true" /></button>
                : <Link className="text-link" to="/insights">인사이트 전체 보기 <ArrowRight size={16} aria-hidden="true" /></Link>}
            />
          </Container>
        </section>
      </main>
    </SiteLayout>
  )
}

export function PublicInfoPage() {
  const { pathname } = useLocation()
  const pages = {
    '/about/greeting': {
      title: '대표인사말',
      description: '행정사법인 정유의 대표인사말과 소개를 확인할 수 있습니다.',
      emptyTitle: OFFICIAL_WELCOME.title,
      emptyDescription: OFFICIAL_WELCOME.quote,
      external: { href: 'https://jeongyu.com/welcome', label: '공식 홈페이지 인사말 보기' },
    },
    '/about/location': {
      title: '오시는 길',
      description: '행정사법인 정유의 위치와 방문 안내를 확인할 수 있습니다.',
      emptyTitle: '현재 공개된 위치 안내가 없습니다.',
      emptyDescription: '정확한 주소와 방문 정보를 공식 홈페이지에서 확인해 주세요.',
      external: { href: 'https://jeongyu.com/contacts', label: '공식 홈페이지 연락 안내 보기' },
    },
    '/contact/phone': {
      title: '전화 상담 안내',
      description: '공식 전화 상담 채널과 안내를 확인할 수 있습니다.',
      emptyTitle: '이 홈페이지에는 전화번호가 안내되어 있지 않습니다.',
      emptyDescription: '정확한 연락 방법은 공식 홈페이지의 문의 안내에서 확인해 주세요.',
      external: { href: 'https://jeongyu.com/contacts', label: '공식 문의 안내 보기' },
    },
    '/contact/kakao': {
      title: '공식 카카오 상담 안내',
      description: '공식 온라인 상담 채널 안내를 확인할 수 있습니다.',
      emptyTitle: '확인된 카카오 상담 링크가 없습니다.',
      emptyDescription: '공식 채널 주소는 공식 홈페이지의 문의 안내에서 확인해 주세요.',
      external: { href: 'https://jeongyu.com/contacts', label: '공식 문의 안내 보기' },
    },
    '/terms': {
      title: '이용약관',
      description: '행정사법인 정유 홈페이지의 이용약관을 확인할 수 있습니다.',
      emptyTitle: '현재 게시된 이용약관이 없습니다.',
      emptyDescription: '이용약관을 확인할 수 있을 때 이 페이지에 안내하겠습니다.',
    },
    '/403': {
      title: '접근 안내',
      description: '요청한 페이지에 접근할 수 없을 때 안내하는 페이지입니다.',
      emptyTitle: '이 페이지에 접근할 수 없습니다.',
      emptyDescription: '공개된 홈페이지 메뉴에서 원하는 정보를 찾아보세요.',
    },
  }
  const page = pages[pathname] ?? pages['/403']
  usePageTitle(page.title, page.description)
  const breadcrumbs = pathname.startsWith('/about')
    ? [{ label: '법인소개', to: '/about' }, { label: page.title }]
    : pathname.startsWith('/contact')
      ? [{ label: '고객센터', to: '/faq' }, { label: page.title }]
      : [{ label: page.title }]
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="JEONGYU" title={page.title} description={page.description} breadcrumbs={breadcrumbs} />
        <section className="section">
          <Container>
            {pathname === '/about/greeting'
              ? (
                <article className="official-greeting">
                  <p className="eyebrow">정유의 약속</p>
                  <h2>{OFFICIAL_WELCOME.quote}</h2>
                  {OFFICIAL_WELCOME.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  <p className="official-greeting-closing">{OFFICIAL_WELCOME.closing}</p>
                  <a className="text-link" href={OFFICIAL_WELCOME.sourceUrl} target="_blank" rel="noreferrer">공식 홈페이지 원문 보기 <ArrowRight size={15} aria-hidden="true" /></a>
                </article>
              )
              : (
                <EmptyState
                  title={page.emptyTitle}
                  description={page.emptyDescription}
                  action={page.external
                    ? <a className="text-link" href={page.external.href} target="_blank" rel="noreferrer">{page.external.label} <ArrowRight size={16} aria-hidden="true" /></a>
                    : pathname === '/terms'
                      ? <Link className="text-link" to="/privacy">개인정보처리방침 보기 <ArrowRight size={16} aria-hidden="true" /></Link>
                      : <Link className="text-link" to="/">홈으로 돌아가기 <ArrowRight size={16} aria-hidden="true" /></Link>}
                />
              )}
          </Container>
        </section>
      </main>
    </SiteLayout>
  )
}

export function FaqPage() {
  const [query, setQuery] = useState('')
  usePageTitle('자주 묻는 질문', '상담과 업무에 관해 공개된 자주 묻는 질문을 검색하세요.')
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="CUSTOMER CENTER" title="자주 묻는 질문" description="공개된 질문과 답변을 검색할 수 있습니다." breadcrumbs={[{ label: '고객센터', to: '/faq' }, { label: '자주 묻는 질문' }]} />
        <section className="section">
          <Container>
            <label className="search-input faq-search">
              <Search size={18} aria-hidden="true" />
              <span className="visually-hidden">자주 묻는 질문 검색</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="질문을 검색하세요" />
            </label>
            <p className="results-count" aria-live="polite">{query.trim() ? '검색 결과 0건' : '게시된 질문 0건'}</p>
            <EmptyState
              title={query.trim() ? '검색 결과가 없습니다.' : '현재 공개된 질문이 없습니다.'}
              description={query.trim() ? '검색어를 바꾸어 다시 확인해 주세요.' : '상담 안내를 통해 확인 가능한 업무 분야를 살펴보세요.'}
              action={query.trim()
                ? <button type="button" className="text-link" onClick={() => setQuery('')}>검색어 지우기 <ArrowRight size={16} aria-hidden="true" /></button>
                : <Link className="text-link" to="/consultation">상담 안내 보기 <ArrowRight size={16} aria-hidden="true" /></Link>}
            />
          </Container>
        </section>
      </main>
    </SiteLayout>
  )
}

export function FaqDetailPage() {
  usePageTitle('질문 상세', '자주 묻는 질문과 관련 업무 안내를 확인하세요.')
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="CUSTOMER CENTER" title="질문 상세" description="자주 묻는 질문과 관련 안내를 확인할 수 있습니다." breadcrumbs={[{ label: '자주 묻는 질문', to: '/faq' }, { label: '질문 상세' }]} compact />
        <section className="section"><Container><EmptyState title="현재 공개된 답변이 없습니다." description="질문 목록에서 공개된 안내를 확인하거나 전문 업무를 살펴보세요." action={<Link className="text-link" to="/faq">자주 묻는 질문으로 돌아가기 <ArrowRight size={16} aria-hidden="true" /></Link>} /></Container></section>
        <section className="section section-soft"><Container><SectionHeading eyebrow="RELATED" title="전문 업무 살펴보기" /><ServiceGrid cards={SERVICES.slice(0, 2)} /></Container></section>
      </main>
    </SiteLayout>
  )
}

export function ConsultationPage() {
  const [form, setForm] = useState({ subject: '', name: '', channel: 'phone', contact: '', message: '', consent: false })
  const [notice, setNotice] = useState('')
  const [errors, setErrors] = useState({})
  usePageTitle('상담 안내', '상담 전에 개인정보 안내와 입력 항목을 확인하세요. 온라인 상담 제출은 저장되거나 전송되지 않습니다.')
  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
    setNotice('')
  }
  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.subject) nextErrors.subject = '상담 분야를 선택해 주세요.'
    if (!form.name.trim()) nextErrors.name = '이름을 입력해 주세요.'
    if (!form.contact.trim()) nextErrors.contact = '연락 가능한 수단을 입력해 주세요.'
    if (form.channel === 'email' && form.contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact)) nextErrors.contact = '이메일 형식을 확인해 주세요.'
    if (form.channel === 'phone' && form.contact && !/^[0-9+()\-\s]{7,20}$/.test(form.contact)) nextErrors.contact = '전화번호 형식을 확인해 주세요.'
    if (form.message.trim().length < 10) nextErrors.message = '내용을 10자 이상 입력해 주세요.'
    if (!form.consent) nextErrors.consent = '시안 동의 문안을 확인해 주세요.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setNotice('입력 항목을 확인해 주세요.')
      const firstInvalid = Object.keys(nextErrors)[0]
      document.getElementById(firstInvalid)?.focus()
      return
    }
    setNotice('입력 형식을 확인했습니다. 이 시안은 상담 정보를 저장하거나 외부로 전송하지 않았습니다.')
  }
  return (
    <SiteLayout>
      <main id="main-content">
        <PageHero eyebrow="CONSULTATION" title="상담 안내" description="상담 전에 궁금한 분야와 필요한 내용을 살펴보세요." breadcrumbs={[{ label: '상담 안내' }]} />
        <section className="section consultation-page">
          <Container className="consultation-layout">
            <aside className="consultation-aside">
              <p className="eyebrow">BEFORE YOU START</p><h2>민감한 정보는<br />입력하지 마세요.</h2>
              <p>주민등록번호, 금융·건강 정보, 상세 사건자료, 제3자의 개인정보 및 원본 문서를 입력하지 마십시오.</p>
              <div className="consultation-notice"><ShieldCheck size={20} /><span>이 화면은 입력 검증용이며 정보가 저장되거나 전송되지 않습니다. 민감한 식별정보나 원본 문서는 입력하지 마세요.</span></div>
              <p className="policy-link-note"><Link to="/privacy">개인정보처리방침 보기 <ArrowRight size={14} /></Link></p>
            </aside>
            <form className="consultation-form" onSubmit={handleSubmit} noValidate aria-describedby="form-status">
              <div className="form-title"><h2>상담 항목 입력 시안</h2><span>* 필수 입력</span></div>
              <FormControl id="subject" label="상담 분야" required error={errors.subject}>
                {({ id, describedBy, invalid }) => <select id={id} value={form.subject} onChange={(event) => update('subject', event.target.value)} aria-invalid={invalid} aria-describedby={describedBy}><option value="">분야 선택</option>{SERVICES.map(({ slug, title }) => <option value={slug} key={slug}>{title}</option>)}</select>}
              </FormControl>
              <FormControl id="name" label="이름" required error={errors.name} hint="상담에 필요한 최소한의 이름만 입력해 주세요.">
                {({ id, describedBy, invalid }) => <input id={id} value={form.name} onChange={(event) => update('name', event.target.value)} maxLength={100} autoComplete="name" aria-invalid={invalid} aria-describedby={describedBy} />}
              </FormControl>
              <FormControl id="contact" label="연락 가능한 수단" required error={errors.contact}>
                {({ id, describedBy, invalid }) => <div className="contact-input-group"><select aria-label="연락 수단 선택" value={form.channel} onChange={(event) => update('channel', event.target.value)}><option value="phone">전화</option><option value="email">이메일</option></select><input id={id} type={form.channel === 'email' ? 'email' : 'tel'} value={form.contact} onChange={(event) => update('contact', event.target.value)} autoComplete={form.channel === 'email' ? 'email' : 'tel'} aria-invalid={invalid} aria-describedby={describedBy} /></div>}
              </FormControl>
              <FormControl id="message" label="상담 내용" required error={errors.message} hint="사안의 개요만 작성해 주세요. 첨부파일은 지원하지 않습니다.">
                {({ id, describedBy, invalid }) => <textarea id={id} rows={5} value={form.message} onChange={(event) => update('message', event.target.value)} maxLength={3000} aria-invalid={invalid} aria-describedby={describedBy} />}
              </FormControl>
              <label className="consent-control"><input id="consent" type="checkbox" checked={form.consent} onChange={(event) => update('consent', event.target.checked)} aria-invalid={Boolean(errors.consent)} /><span><strong>개인정보 수집·이용 동의 (문안 시안)</strong><br />실제 수집 항목·목적·보유기간·거부 시 영향은 운영 정책 승인 후 고지합니다. 이 체크는 화면 검토용이며 실제 동의로 처리되지 않고, 입력 정보는 저장·전송되지 않습니다.</span></label>
              {errors.consent && <p className="field-error" role="alert">{errors.consent}</p>}
              <div id="form-status" className="form-status" aria-live="polite">{notice}</div>
              <button type="submit" className="button button-primary form-submit">입력 항목 확인 <ArrowRight size={16} /></button>
            </form>
          </Container>
        </section>
      </main>
    </SiteLayout>
  )
}

export function AdminDashboardPage() {
  usePageTitle('관리자', '관리자 접근 안내.')
  if (!import.meta.env.DEV) return <NotFoundPage />
  const columns = [{ key: 'id', label: '접수 번호' }, { key: 'subject', label: '분야' }, { key: 'status', label: '상태' }, { key: 'updated', label: '최근 변경' }]
  const navigation = [
    { label: '대시보드', icon: LayoutDashboard, active: true },
    { label: '상담 관리', icon: Inbox },
    { label: '콘텐츠 관리', icon: BookOpen },
    { label: '전문가 관리', icon: UsersRound },
    { label: '설정·권한', icon: Settings2 },
  ]
  return (
    <div className="admin-shell">
      <header className="admin-header"><Link to="/" className="brand-name">행정사법인 <strong>정유</strong><span className="brand-ideograph">貞蕤</span></Link><span className="admin-environment"><i /> LOCAL PREVIEW · 데이터 미연결</span></header>
      <div className="admin-body">
        <aside className="admin-sidebar"><p className="eyebrow">WORKSPACE</p><nav aria-label="관리자 메뉴">{navigation.map(({ label, icon: Icon, active }) => <span key={label} className={active ? 'admin-nav-active' : ''} aria-current={active ? 'page' : undefined}><Icon size={17} aria-hidden="true" />{label}{!active && <small>준비 중</small>}</span>)}</nav><p className="admin-sidebar-note">현재는 비운영 디자인 검토 화면입니다.</p></aside>
        <main className="admin-main">
          <div className="admin-preview-banner"><ShieldCheck size={18} /><span><strong>로컬 UI 시안</strong> — 실제 인증이나 운영 데이터에 연결되지 않습니다.</span><StatusIndicator status="warning" label="UI 전용" /></div>
          <div className="admin-page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>업무 현황</h1><p><CalendarDays size={14} aria-hidden="true" /> {new Date().toLocaleDateString('ko-KR')} 기준 · 데이터 미연결</p></div><button type="button" className="button button-secondary" disabled>현황 내보내기 <ChevronRight size={15} /></button></div>
          <div className="admin-metrics">
            {['신규 상담', '진행 중', '콘텐츠 검토', '공개 구성원'].map((label, index) => <article key={label}><span>{label}</span><strong>—</strong><small><i aria-hidden="true" />{index === 0 ? '연결 전' : '데이터 미연결'}</small></article>)}
          </div>
          <section className="admin-table-section"><div className="admin-section-heading"><div><p className="eyebrow">CONSULTATION</p><h2>최근 상담</h2></div><button type="button" disabled className="button button-secondary">전체 보기 <ChevronRight size={15} /></button></div>
            <div className="admin-table-tools"><label className="admin-search"><Search size={16} aria-hidden="true" /><input aria-label="상담 검색" placeholder="이름 또는 접수 번호 검색" disabled /></label><label className="admin-filter"><Filter size={15} aria-hidden="true" /><select aria-label="상담 상태 필터" disabled><option>전체 상태</option></select></label><span>검색·필터는 데이터 연결 후 사용 가능</span></div>
            <DataTable columns={columns} rows={[]} emptyMessage="표시할 상담 내역이 없습니다." /></section>
          <section className="admin-table-section admin-approval-section"><div className="admin-section-heading"><div><p className="eyebrow">CONTENT REVIEW</p><h2>콘텐츠 검토</h2></div><span className="admin-data-state">데이터 미연결</span></div><EmptyState title="표시할 검토 항목이 없습니다." description="게시물과 구성원 정보가 연동되면 이 영역에서 검토합니다." /></section>
        </main>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  usePageTitle('페이지를 찾을 수 없습니다', '요청한 주소를 찾을 수 없습니다. 홈에서 원하는 정보를 찾아보세요.')
  return <SiteLayout><main id="main-content" className="not-found"><Container><p className="eyebrow">404 · PAGE NOT FOUND</p><h1>페이지를 찾을 수 없습니다.</h1><p>주소를 확인하거나 정유 홈페이지에서 원하는 정보를 찾아보세요.</p><PrimaryButton to="/">홈으로 돌아가기</PrimaryButton></Container></main></SiteLayout>
}
