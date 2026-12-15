import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import ScrollManager from './components/ScrollManager'
import {
  AboutPage,
  ContentCategoryPage,
  ConsultationPage,
  FaqDetailPage,
  FaqPage,
  ExpertDetailPage,
  ExpertsPage,
  InsightDetailPage,
  InsightsPage,
  LandingPage,
  NotFoundPage,
  PublicInfoPage,
  ServiceDetailPage,
  ServicesPage,
} from './pages/PremiumPages'
import PrivacyPage from './pages/PrivacyPage'

const devAdminRoutes = import.meta.env.DEV
  ? (() => {
      const load = (name) => lazy(() =>
        import('./pages/AdminPages').then((module) => ({ default: module[name] }))
      )
      const AdminLoginPage = load('AdminLoginPage')
      const AdminDashboardPage = load('AdminDashboardPage')
      const ConsultationListPage = load('ConsultationListPage')
      const ConsultationDetailPage = load('ConsultationDetailPage')
      const ExpertAdminPage = load('ExpertAdminPage')
      const ServiceAdminPage = load('ServiceAdminPage')
      const CaseAdminPage = load('CaseAdminPage')
      const InsightAdminPage = load('InsightAdminPage')
      const FaqAdminPage = load('FaqAdminPage')
      const SettingsAdminPage = load('SettingsAdminPage')
      const UsersAdminPage = load('UsersAdminPage')
      const AuditAdminPage = load('AuditAdminPage')
      return (
        <>
          <Route path="/admin/login" element={<Suspense fallback={<main className="admin-login-page"><div className="admin-login-card">로컬 관리자 화면을 여는 중입니다.</div></main>}><AdminLoginPage /></Suspense>} />
          <Route path="/admin" element={<Suspense fallback={null}><AdminDashboardPage /></Suspense>} />
          <Route path="/admin/consultations" element={<Suspense fallback={null}><ConsultationListPage /></Suspense>} />
          <Route path="/admin/consultations/:id" element={<Suspense fallback={null}><ConsultationDetailPage /></Suspense>} />
          <Route path="/admin/experts" element={<Suspense fallback={null}><ExpertAdminPage /></Suspense>} />
          <Route path="/admin/services" element={<Suspense fallback={null}><ServiceAdminPage /></Suspense>} />
          <Route path="/admin/cases" element={<Suspense fallback={null}><CaseAdminPage /></Suspense>} />
          <Route path="/admin/insights" element={<Suspense fallback={null}><InsightAdminPage /></Suspense>} />
          <Route path="/admin/faqs" element={<Suspense fallback={null}><FaqAdminPage /></Suspense>} />
          <Route path="/admin/settings" element={<Suspense fallback={null}><SettingsAdminPage /></Suspense>} />
          <Route path="/admin/users" element={<Suspense fallback={null}><UsersAdminPage /></Suspense>} />
          <Route path="/admin/audit-log" element={<Suspense fallback={null}><AuditAdminPage /></Suspense>} />
        </>
      )
    })()
  : null

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about/greeting" element={<PublicInfoPage />} />
        <Route path="/about/location" element={<PublicInfoPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServiceDetailPage />} />
        <Route path="/experts" element={<ExpertsPage />} />
        <Route path="/experts/:slug" element={<ExpertDetailPage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/insights/preview" element={<InsightDetailPage />} />
        <Route path="/insights/cases" element={<ContentCategoryPage />} />
        <Route path="/insights/cases/:slug" element={<InsightDetailPage />} />
        <Route path="/insights/columns" element={<ContentCategoryPage />} />
        <Route path="/insights/columns/:slug" element={<InsightDetailPage />} />
        <Route path="/insights/administrative-info" element={<ContentCategoryPage />} />
        <Route path="/insights/administrative-info/:slug" element={<InsightDetailPage />} />
        <Route path="/insights/resources" element={<ContentCategoryPage />} />
        <Route path="/insights/resources/:slug" element={<InsightDetailPage />} />
        <Route path="/consultation" element={<ConsultationPage />} />
        <Route path="/contact/phone" element={<PublicInfoPage />} />
        <Route path="/contact/kakao" element={<PublicInfoPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/faq/:slug" element={<FaqDetailPage />} />
        {devAdminRoutes}
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<PublicInfoPage />} />
        <Route path="/403" element={<PublicInfoPage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
