import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Search } from 'lucide-react'

export function Container({ children, className = '' }) {
  return <div className={`premium-container ${className}`}>{children}</div>
}

export function PrimaryButton({ to, href, children, className = '', ...props }) {
  const classes = `button button-primary ${className}`
  if (to) return <Link to={to} className={classes} {...props}>{children}<ArrowRight size={16} aria-hidden="true" /></Link>
  if (href) return <a href={href} className={classes} {...props}>{children}<ArrowRight size={16} aria-hidden="true" /></a>
  return <button className={classes} {...props}>{children}</button>
}

export function SecondaryButton({ to, href, children, className = '', ...props }) {
  const classes = `button button-secondary ${className}`
  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>
  if (href) return <a href={href} className={classes} {...props}>{children}</a>
  return <button className={classes} {...props}>{children}</button>
}

export function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  return (
    <div className={`section-heading section-heading-${align}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  )
}

export function Breadcrumb({ items = [] }) {
  return (
    <nav className="breadcrumb" aria-label="현재 위치">
      <Link to="/">홈</Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="breadcrumb-item">
          <span aria-hidden="true">/</span>
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}

export function PageHero({ eyebrow, title, description, breadcrumbs = [], compact = false }) {
  return (
    <section className={`page-hero pd3-page-hero ${compact ? 'page-hero-compact' : ''}`}>
      <Container>
        <Breadcrumb items={breadcrumbs} />
        <div className="page-hero-copy">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
          {description && <p className="page-hero-description">{description}</p>}
        </div>
      </Container>
    </section>
  )
}

export function ServiceCard({ number, title, description, to, icon: Icon }) {
  return (
    <Link to={to} className={`service-card pd3-service-card service-card-${number}`}>
      <div className="service-card-top">
        <span className="service-card-number">{number}</span>
        <span className="service-card-art" aria-hidden="true">{Icon && <Icon size={34} strokeWidth={1.2} />}</span>
      </div>
      <div className="service-card-copy">
        <span className="service-card-title">{title}</span>
        <span className="service-card-description">{description}</span>
      </div>
      <span className="service-card-link">업무 분야 살펴보기 <ArrowRight size={16} aria-hidden="true" /></span>
    </Link>
  )
}

export function ProfessionalCard({ name, role, description, to }) {
  return (
    <article className="professional-card">
      <div className="professional-card-placeholder" aria-hidden="true" />
      <p className="eyebrow">{role}</p>
      <h3>{name}</h3>
      <p>{description}</p>
      {to && <Link className="text-link" to={to}>프로필 보기 <ArrowRight size={16} aria-hidden="true" /></Link>}
    </article>
  )
}

export function InsightCard({ category, title, description, to }) {
  return (
    <Link to={to} className="insight-card">
      <span className="insight-card-category">{category}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="text-link">콘텐츠 보기 <ArrowRight size={16} aria-hidden="true" /></span>
    </Link>
  )
}

export function ConsultationCTA({ title = '상담 전, 필요한 내용을 차분히 살펴보세요.', description = '관심 있는 분야와 상담에 필요한 안내를 먼저 확인해 보세요.' }) {
  return (
    <section className="consultation-cta pd4-consultation-cta">
      <Container className="consultation-cta-inner">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <PrimaryButton to="/consultation">상담 안내 보기</PrimaryButton>
      </Container>
    </section>
  )
}

export function SearchAndFilter({ query, onQueryChange, filter, onFilterChange, options = [] }) {
  return (
    <div className="search-filter">
      <label className="search-input">
        <Search size={18} aria-hidden="true" />
        <span className="visually-hidden">검색어</span>
        <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="검색어를 입력하세요" />
      </label>
      <label className="select-control">
        <span className="visually-hidden">분류 선택</span>
        <select value={filter} onChange={(event) => onFilterChange(event.target.value)}>
          <option value="">전체 분류</option>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    </div>
  )
}

export function FormControl({ label, hint, error, id, children, required = false }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}{required && <span className="required-mark"> 필수</span>}</label>
      {typeof children === 'function' ? children({ id, describedBy, invalid: Boolean(error) }) : children}
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
    </div>
  )
}

export function StatusIndicator({ status, label }) {
  return <span className={`status-indicator status-${status}`}><span aria-hidden="true" />{label}</span>
}

export function DataTable({ columns, rows, rowKey = 'id', emptyMessage = '표시할 데이터가 없습니다.' }) {
  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead><tr>{columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}</tr></thead>
        <tbody>
          {rows.length ? rows.map((row) => (
            <tr key={row[rowKey]}>{columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}</tr>
          )) : <tr><td colSpan={columns.length} className="table-empty">{emptyMessage}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

export function Pagination({ page, pages, onPageChange }) {
  return (
    <nav className="pagination" aria-label="페이지 이동">
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="이전 페이지"><ChevronLeft size={18} /></button>
      <span aria-live="polite">{page} / {pages}</span>
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= pages} aria-label="다음 페이지"><ChevronRight size={18} /></button>
    </nav>
  )
}

export function LoadingState({ label = '내용을 불러오는 중입니다.' }) {
  return <div className="state-panel" role="status" aria-busy="true"><span className="loading-mark" aria-hidden="true" />{label}</div>
}

export function EmptyState({ title, description, action, headingLevel = 2 }) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2'
  return (
    <div className="state-panel empty-state">
      <span className="state-mark" aria-hidden="true">—</span>
      <Heading>{title}</Heading>
      <p>{description}</p>
      {action}
    </div>
  )
}

export function ErrorState({ title = '화면을 불러오지 못했습니다.', description = '잠시 후 다시 시도해 주세요.', onRetry }) {
  return (
    <div className="state-panel error-state" role="alert">
      <h3>{title}</h3><p>{description}</p>
      {onRetry && <button type="button" className="text-link" onClick={onRetry}>다시 시도</button>}
    </div>
  )
}

export function Dialog({ open, onClose, title, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog ref={ref} className="premium-dialog" onClose={onClose} aria-labelledby="dialog-title">
      <div className="dialog-content">
        <div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button type="button" onClick={() => ref.current?.close()} aria-label="닫기">×</button></div>
        {children}
      </div>
    </dialog>
  )
}
