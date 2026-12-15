export const TEST_AREAS = [
  { slug: 'corporate', name: '기업 행정컨설팅', testId: 'TEST-AREA-001' },
  { slug: 'land-development', name: '토지·개발 인허가', testId: 'TEST-AREA-002' },
  { slug: 'compensation', name: '토지보상', testId: 'TEST-AREA-003' },
  { slug: 'grievance-appeals', name: '고충민원·행정심판', testId: 'TEST-AREA-004' },
]

export const TEST_EXPERTS = [
  { id: 'TEST-EXP-001', name: '테스트 전문가 A', status: 'draft', areas: ['TEST-AREA-001'] },
  { id: 'TEST-EXP-002', name: '테스트 전문가 B', status: 'review', areas: ['TEST-AREA-002', 'TEST-AREA-003'] },
  { id: 'TEST-EXP-003', name: '테스트 전문가 C', status: 'approved', areas: ['TEST-AREA-004'] },
]

export const TEST_ASSIGNEES = [
  { id: 'TEST-USER-001', name: '시스템 테스트 관리자', role: 'system_admin' },
  { id: 'TEST-USER-002', name: '운영 테스트 관리자', role: 'operations_admin' },
  { id: 'TEST-USER-003', name: '담당 테스트 전문가', role: 'consultation_assignee' },
  { id: 'TEST-USER-004', name: '콘텐츠 테스트 관리자', role: 'content_admin' },
]

export const TEST_INQUIRIES = Array.from({ length: 40 }, (_, index) => {
  const number = index + 1
  const statuses = ['received', 'assigned', 'in_progress', 'awaiting_information', 'completed', 'closed']
  return {
    id: `TEST-INQ-${String(number).padStart(3, '0')}`,
    area: TEST_AREAS[index % TEST_AREAS.length].name,
    applicant: `테스트 신청자 ${String(number).padStart(2, '0')}`,
    status: statuses[index % statuses.length],
    assignee: index % 3 === 0 ? '미배정' : TEST_ASSIGNEES[(index % 3) + 1].name,
    receivedAt: `2026-12-${String((index % 28) + 1).padStart(2, '0')} 10:00`,
  }
})

export const TEST_EVENTS = Array.from({ length: 80 }, (_, index) => ({
  id: `TEST-EVT-${String(index + 1).padStart(3, '0')}`,
  inquiryId: `TEST-INQ-${String((index % 40) + 1).padStart(3, '0')}`,
  type: index % 5 === 0 ? 'assigned' : index % 5 === 1 ? 'status_changed' : 'internal_note_added',
  actor: TEST_ASSIGNEES[index % TEST_ASSIGNEES.length].name,
  at: `2026-12-${String((index % 28) + 1).padStart(2, '0')} ${(index % 12) + 8}:00`,
}))

export const TEST_CASES = Array.from({ length: 10 }, (_, index) => ({
  id: `TEST-CASE-${String(index + 1).padStart(3, '0')}`,
  title: `TEST 비식별 업무사례 ${index + 1}`,
  status: ['draft', 'review', 'approved', 'published', 'archived'][index % 5],
  consentConfirmed: index % 4 === 0,
  anonymizationConfirmed: index % 3 === 0,
}))

export const TEST_INSIGHTS = Array.from({ length: 12 }, (_, index) => ({
  id: `TEST-INS-${String(index + 1).padStart(3, '0')}`,
  title: `TEST 인사이트 ${index + 1}`,
  type: ['column', 'administrative_info', 'resource'][index % 3],
  status: ['draft', 'review', 'approved', 'published', 'withdrawn'][index % 5],
}))
