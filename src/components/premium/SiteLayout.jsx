import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Container } from './Primitives'
import officialLogo from '../../assets/official/jeongyu-logo.png'

const NAV_ITEMS = [
  { label: '법인소개', to: '/about' },
  { label: '전문 업무', to: '/services' },
  { label: '전문가', to: '/experts' },
  { label: '인사이트', to: '/insights' },
  { label: '고객센터', to: '/faq' },
]

function BrandLink({ officialLogo: useOfficialLogo = false }) {
  return (
    <Link className={`brand-link${useOfficialLogo ? ' brand-link-official' : ''}`} to="/" aria-label="행정사법인 정유貞蕤 홈">
      {useOfficialLogo
        ? <img className="brand-logo" src={officialLogo} alt="행정사법인 貞蕤" />
        : <span className="brand-name">행정사법인 <strong>정유</strong><span className="brand-ideograph">貞蕤</span></span>}
    </Link>
  )
}

function DesktopNavigation() {
  return (
    <nav className="desktop-navigation" aria-label="주 메뉴">
      {NAV_ITEMS.map((item) => <NavLink key={item.to} to={item.to} className={({ isActive }) => isActive ? 'nav-link is-active' : 'nav-link'}>{item.label}</NavLink>)}
    </nav>
  )
}

function MobileNavigation({ open, onClose, officialLogo }) {
  const dialogRef = useRef(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog ref={dialogRef} className="mobile-navigation-dialog" onClose={onClose} aria-label="모바일 메뉴">
      <div className="mobile-navigation-panel">
        <div className="mobile-navigation-top"><BrandLink officialLogo={officialLogo} /><button type="button" className="icon-button" onClick={() => dialogRef.current?.close()} aria-label="메뉴 닫기"><X /></button></div>
        <nav aria-label="모바일 주 메뉴">
          {NAV_ITEMS.map((item) => <NavLink key={item.to} to={item.to} onClick={() => dialogRef.current?.close()}>{item.label}<ArrowUpRight size={18} aria-hidden="true" /></NavLink>)}
        </nav>
        <Link className="button button-primary mobile-consult-link" to="/consultation" onClick={() => dialogRef.current?.close()}>상담 안내 보기<ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
    </dialog>
  )
}

export function Header({ officialLogo = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="site-header">
      <Container className="site-header-inner">
        <BrandLink officialLogo={officialLogo} />
        <DesktopNavigation />
        <Link to="/consultation" className="header-consult-link">상담 안내 <ArrowUpRight size={15} aria-hidden="true" /></Link>
        <button type="button" className="icon-button mobile-menu-trigger" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-label="메뉴 열기"><Menu /></button>
      </Container>
      <MobileNavigation open={menuOpen} onClose={() => setMenuOpen(false)} officialLogo={officialLogo} />
    </header>
  )
}

export function Footer({ officialLogo = false }) {
  return (
    <footer className="site-footer">
      <Container>
        <div className="footer-main">
          <div className="footer-brand">
            <BrandLink officialLogo={officialLogo} />
            <p>행정의 현장과 제도를 함께 살펴봅니다.</p>
          </div>
          <div className="footer-nav">
            <span className="footer-label">둘러보기</span>
            {NAV_ITEMS.map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}
          </div>
          <div className="footer-nav">
            <span className="footer-label">고객 안내</span>
            <Link to="/consultation">상담 안내</Link>
            <Link to="/privacy">개인정보처리방침</Link>
            <Link to="/terms">이용약관</Link>
            <a href="https://jeongyu.com/contacts" target="_blank" rel="noreferrer">공식 홈페이지 상담문의 <ArrowUpRight size={13} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} 행정사법인 정유</span>
          <span>고객 시연용 MVP · 개인정보 미수집·미저장·미전송</span>
          <span>행정의 현장과 제도를 함께 살핍니다.</span>
        </div>
      </Container>
    </footer>
  )
}

export default function SiteLayout({ children, officialLogo = true }) {
  return <><a className="skip-link" href="#main-content">본문으로 건너뛰기</a><Header officialLogo={officialLogo} />{children}<Footer officialLogo={officialLogo} /></>
}
