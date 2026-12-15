import { useState } from 'react'
const INIT = { name:'', phone:'', service_type:'', message:'', consent:false }
export function useContactForm() {
  const [formData, setFormData] = useState(INIT)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (error) setError(null)
  }
  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError(null)
    if (!formData.name.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setError('이름, 연락처, 문의내용은 필수 항목입니다.'); setLoading(false); return
    }
    const phoneClean = formData.phone.replace(/[^0-9]/g, '')
    if (!/^0[0-9]{8,10}$/.test(phoneClean)) {
      setError('올바른 연락처 형식으로 입력해주세요.'); setLoading(false); return
    }
    if (!formData.consent) {
      setError('개인정보 수집·이용 동의가 필요합니다.'); setLoading(false); return
    }
    setError('현재 상담 접수는 운영 승인이 완료되지 않아 저장되지 않습니다.')
    setLoading(false)
  }
  return { formData, loading, success, error, handleChange, handleSubmit, resetSuccess:()=>setSuccess(false) }
}
