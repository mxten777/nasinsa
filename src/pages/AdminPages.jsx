import { useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import {
  ScrollText, BookOpen, ChevronDown, ChevronLeft, ChevronRight, Inbox, LayoutDashboard, LogOut, Settings2,
  ShieldCheck, UserCog, UsersRound,
} from 'lucide-react'
import { Pagination } from '../components/premium/Primitives'
import { TEST_ASSIGNEES, TEST_CASES, TEST_EXPERTS, TEST_INQUIRIES, TEST_INSIGHTS } from '../data/step06Fixtures'
import '../admin-premium.css'

const STATUS_LABELS = {
  received: '신규 접수',
  assigned: '담당자 지정',
  in_progress: '상담 진행',
  awaiting_information: '추가 정보 요청',
  completed: '처리 완료',
  closed: '종결',
}

const DISPLAY_LABELS = {
  draft: '초안',
  review: '검토 중',
  approved: '승인',
  published: '게시',
  archived: '보관',
  withdrawn: '게시 중단',
  column: '칼럼',
  administrative_info: '행정정보',
  resource: '자료실',
  system_admin: '시스템 관리자',
  operations_admin: '운영 관리자',
  consultation_assignee: '상담 담당자',
  content_admin: '콘텐츠 관리자',
}

function isDevAdminMode() {
  return import.meta.env.DEV
}

export function AdminLoginPage() {
  const [role, setRole] = useState('operations_admin')
  const [message, setMessage] = useState('')
  if (!isDevAdminMode()) return <Navigate to="/404" replace />
  const login = (event) => {
    event.preventDefault()
    sessionStorage.setItem('jeongyu_step06_demo_role', role)
    sessionStorage.setItem('jeongyu_step06_demo_session', 'LOCAL_TEST_ONLY')
    setMessage('로컬 테스트 세션이 생성되었습니다. 실제 인증·운영 접속과 무관합니다.')
  }
  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <div className="admin-login-brand"><img src="/src/assets/official/jeongyu-logo.png" alt="행정사법인 정유 貞蕤" /></div>
        <p className="eyebrow">LOCAL TEST ONLY</p>
        <h1 id="admin-login-title">관리자 테스트 로그인</h1>
        <p>실제 Supabase 계정이나 운영 권한을 생성하지 않는 격리형 화면입니다.</p>
        <form onSubmit={login}>
          <label htmlFor="demo-role">테스트 역할</label>
          <select id="demo-role" value={role} onChange={(event) => setRole(event.target.value)}>
            {TEST_ASSIGNEES.map((user) => <option key={user.role} value={user.role}>{DISPLAY_LABELS[user.role]} · {user.name}</option>)}
          </select>
          <button className="button button-primary" type="submit">로컬 세션 시작</button>
        </form>
        <div className="admin-login-message" aria-live="polite">{message}</div>
        {message && <Link className="text-link" to="/admin">대시보드로 이동 <ChevronRight size={15} /></Link>}
        <Link className="text-link" to="/">공개 홈페이지로 돌아가기</Link>
      </section>
    </main>
  )
}

const NAV_ITEMS = [
  { to: '/admin', label: '운영 대시보드', icon: LayoutDashboard },
  { to: '/admin/consultations', label: '상담 관리', icon: Inbox },
  { to: '/admin/experts', label: '전문가 관리', icon: UsersRound },
  { to: '/admin/services', label: '전문 업무', icon: BookOpen },
  { to: '/admin/cases', label: '업무사례', icon: ShieldCheck },
  { to: '/admin/insights', label: '인사이트', icon: ScrollText },
  { to: '/admin/faqs', label: 'FAQ 관리', icon: BookOpen },
  { to: '/admin/settings', label: '홈페이지 설정', icon: Settings2 },
  { to: '/admin/users', label: '관리자·권한', icon: UserCog },
  { to: '/admin/audit-log', label: '감사 기록', icon: ScrollText },
]

export function AdminShell({ title, eyebrow, children }) {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  if (!isDevAdminMode()) return <Navigate to="/404" replace />
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <Link to="/" className="brand-name">행정사법인 <strong>정유</strong></Link>
        <span className="admin-environment"><i /> 로컬 테스트 · 운영 데이터 미연결</span>
        <button className="admin-logout" type="button" onClick={() => {
          sessionStorage.removeItem('jeongyu_step06_demo_role')
          sessionStorage.removeItem('jeongyu_step06_demo_session')
          window.location.assign('/admin/login')
        }}><LogOut size={15} /> 로그아웃</button>
      </header>
      <div className="admin-body">
        <aside className="admin-sidebar">
          <p className="eyebrow">업무 메뉴</p>
          <button className="admin-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="admin-menu" onClick={() => setMenuOpen((open) => !open)}>
            업무 메뉴 <ChevronDown size={18} aria-hidden="true" />
          </button>
          <nav id="admin-menu" className={menuOpen ? 'is-open' : ''} aria-label="관리자 메뉴">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to || (to === '/admin/consultations' && location.pathname.startsWith(`${to}/`))
              return <Link key={to} to={to} onClick={() => setMenuOpen(false)} className={active ? 'admin-nav-active' : ''} aria-current={active ? 'page' : undefined}><Icon size={17} aria-hidden="true" />{label}</Link>
            })}
          </nav>
          <p className="admin-sidebar-note">테스트 식별자만 사용합니다. 운영 데이터·외부 발송을 연결하지 않습니다.</p>
        </aside>
        <main className="admin-main">
          <div className="admin-preview-banner"><ShieldCheck size={18} aria-hidden="true" /><span><strong>로컬 테스트 화면</strong> — 실제 인증 및 운영 데이터에 연결되지 않습니다.</span></div>
          <div className="admin-page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div></div>
          {children}
        </main>
      </div>
    </div>
  )
}

export function AdminDashboardPage() {
  return (
    <AdminShell title="업무 현황" eyebrow="OVERVIEW">
      <div className="admin-metrics">
        {[['신규 접수', '7'], ['진행 중', '12'], ['검토 대기', '8'], ['미배정', '4']].map(([label, value]) => (
          <article key={label}><span>{label}</span><strong>{value}</strong><small>시연 데이터</small></article>
        ))}
      </div>
      <section className="admin-table-section">
        <div className="admin-section-heading"><div><p className="eyebrow">CONSULTATION</p><h2>최근 상담 테스트 목록</h2></div></div>
        <InquiryTable rows={TEST_INQUIRIES.slice(0, 8)} />
      </section>
    </AdminShell>
  )
}

function InquiryTable({ rows }) {
  return (
    <div className="data-table-wrap" role="region" aria-label="상담 목록" tabIndex={0}>
      <table className="data-table">
        <thead><tr><th>접수 번호</th><th>분야</th><th>상태</th><th>담당자</th><th>상세</th></tr></thead>
        <tbody>{rows.map((row) => (
          <tr key={row.id}>
            <td data-label="접수 번호">{row.id}</td><td data-label="분야">{row.area}</td><td data-label="상태"><span className={`admin-status admin-status-${row.status}`}>{STATUS_LABELS[row.status]}</span></td><td data-label="담당자">{row.assignee}</td>
            <td data-label="상세"><Link className="text-link" to={`/admin/consultations/${row.id}`}>열기</Link></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

export function ConsultationListPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const rows = useMemo(() => TEST_INQUIRIES.filter((row) =>
    (!query || `${row.id} ${row.applicant}`.includes(query)) && (!status || row.status === status)
  ), [query, status])
  const pages = Math.max(1, Math.ceil(rows.length / 10))
  const pageRows = rows.slice((page - 1) * 10, page * 10)
  return (
    <AdminShell title="상담 관리" eyebrow="CONSULTATIONS">
      <section className="admin-table-section admin-consultation-list">
        <div className="admin-table-tools">
          <label className="admin-search"><Inbox size={16} aria-hidden="true" /><input aria-label="접수 번호 또는 이름 검색" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="TEST 접수번호 또는 이름" /></label>
          <label className="admin-filter"><select aria-label="상태 필터" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}><option value="">전체 상태</option>{Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        </div>
        <p className="admin-result-count" aria-live="polite">총 {rows.length}건</p>
        <InquiryTable rows={pageRows} />
        {rows.length === 0 && <p className="admin-empty">조건에 맞는 상담이 없습니다.</p>}
        <Pagination page={page} pages={pages} onPageChange={setPage} />
      </section>
    </AdminShell>
  )
}

export function ConsultationDetailPage() {
  const { id } = useParams()
  const inquiry = TEST_INQUIRIES.find((item) => item.id === id) ?? TEST_INQUIRIES[0]
  const [status, setStatus] = useState(inquiry.status)
  const [assignee, setAssignee] = useState(inquiry.assignee)
  const [message, setMessage] = useState('')
  return (
    <AdminShell title="상담 상세" eyebrow={id}>
      <Link to="/admin/consultations" className="admin-back-link"><ChevronLeft size={17} aria-hidden="true" />상담 목록으로</Link>
      <div className="admin-detail-grid">
        <section className="admin-detail-card"><p className="eyebrow">TEST RECORD</p><h2>{inquiry.id}</h2><dl><dt>신청자</dt><dd>{inquiry.applicant}</dd><dt>분야</dt><dd>{inquiry.area}</dd><dt>접수 시각</dt><dd>{inquiry.receivedAt}</dd><dt>연락처</dt><dd>TEST 번호 미보유</dd></dl></section>
        <section className="admin-detail-card"><p className="eyebrow">WORKFLOW</p>
          <label>담당자<select value={assignee} onChange={(event) => setAssignee(event.target.value)}><option>미배정</option>{TEST_ASSIGNEES.map((item) => <option key={item.id}>{item.name}</option>)}</select></label>
          <label>상태<select value={status} onChange={(event) => setStatus(event.target.value)}>{Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          <button type="button" className="button button-primary" onClick={() => setMessage('로컬 모의 변경이 처리되었습니다. 실제 DB에는 저장되지 않았습니다.')}>모의 저장</button>
          <p className="admin-inline-message" aria-live="polite">{message}</p>
        </section>
      </div>
    </AdminShell>
  )
}

function GenericAdminPage({ title, eyebrow, columns, rows }) {
  return (
    <AdminShell title={title} eyebrow={eyebrow}>
      <section className="admin-table-section"><InquiryTableLike title={title} columns={columns} rows={rows} /></section>
    </AdminShell>
  )
}

function InquiryTableLike({ title, columns, rows }) {
  return (
    <div className="data-table-wrap" role="region" aria-label={`${title} 목록`} tabIndex={0}><table className="data-table"><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex} data-label={columns[cellIndex]}>{columns[cellIndex].includes('상태') ? <span className={`admin-status${DISPLAY_LABELS[cell] ? ` admin-status-${cell}` : ''}`}>{DISPLAY_LABELS[cell] ?? cell}</span> : DISPLAY_LABELS[cell] ?? cell}</td>)}</tr>)}</tbody></table></div>
  )
}

export function ExpertAdminPage() {
  return <GenericAdminPage title="전문가 관리" eyebrow="EXPERTS" columns={['TEST ID', '이름', '상태', '분야']} rows={TEST_EXPERTS.map((item) => [item.id, item.name, item.status, item.areas.join(', ')])} />
}
export function ServiceAdminPage() {
  return <GenericAdminPage title="전문 업무 관리" eyebrow="SERVICES" columns={['TEST ID', '분야', '노출 상태']} rows={[['TEST-AREA-001','기업 행정컨설팅','draft'],['TEST-AREA-002','토지·개발 인허가','draft'],['TEST-AREA-003','토지보상','draft'],['TEST-AREA-004','고충민원·행정심판','draft']]} />
}
export function CaseAdminPage() {
  return <GenericAdminPage title="업무사례 관리" eyebrow="CASES" columns={['TEST ID', '제목', '상태', '동의', '비식별']} rows={TEST_CASES.map((item) => [item.id,item.title,item.status,item.consentConfirmed?'확인':'미확인',item.anonymizationConfirmed?'확인':'미확인'])} />
}
export function InsightAdminPage() {
  return <GenericAdminPage title="인사이트 관리" eyebrow="INSIGHTS" columns={['TEST ID', '제목', '유형', '상태']} rows={TEST_INSIGHTS.map((item) => [item.id,item.title,item.type,item.status])} />
}
export function FaqAdminPage() {
  return <GenericAdminPage title="FAQ 관리" eyebrow="FAQ" columns={['TEST ID', '질문', '상태']} rows={[['TEST-FAQ-001','TEST 공개 자문 검토 질문','draft']]} />
}
export function SettingsAdminPage() {
  return <GenericAdminPage title="홈페이지 설정" eyebrow="SETTINGS" columns={['SETTING', '승인 상태', '값']} rows={[['로고','미승인','미설정'],['공식 연락처','미승인','미설정'],['카카오 채널','미승인','미설정'],['브랜드 문구','검토 필요','승인된 공개 문구만 사용']]} />
}
export function UsersAdminPage() {
  return <GenericAdminPage title="관리자 계정·권한" eyebrow="USERS" columns={['TEST ID', '계정', '역할', '활성']} rows={TEST_ASSIGNEES.map((item) => [item.id,item.name,item.role,'테스트 전용'])} />
}
export function AuditAdminPage() {
  return <GenericAdminPage title="감사 기록" eyebrow="AUDIT" columns={['TEST EVENT', '대상', '행위', '시각']} rows={[['TEST-EVT-001','TEST-INQ-001','status_changed','2026-12-15 12:00'],['TEST-EVT-002','TEST-CASE-001','publish_denied','2026-12-15 12:01']]} />
}
