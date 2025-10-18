import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuthStore } from '../../stores/auth'
import { useAffiliateStore } from '../../stores/affiliates'
import Screen from '../../components/Screen'
import Card from '../../components/Card'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { FiUser, FiHash, FiDollarSign, FiSmartphone, FiUpload, FiFileText, FiCreditCard } from 'react-icons/fi'

export default function AffiliateSignup() {
  const navigate = useNavigate()
  const { user, token } = useAuthStore()
  const { create } = useAffiliateStore()

  const [step, setStep] = useState(0) // 0: Datos, 1: Documentos, 2: Términos
  const [dni, setDni] = useState('')
  const [bank, setBank] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [yape, setYape] = useState('')
  const [dniDocument, setDniDocument] = useState('')
  const [additionalDocsText, setAdditionalDocsText] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [termsDocument, setTermsDocument] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    setLoading(true)
    try {
      if (!token) return
      const additionalDocuments = additionalDocsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      await create({
        affiliateId: user?.userId,
        dni,
        dniDocument: dniDocument || undefined,
        additionalDocuments: additionalDocuments.length ? additionalDocuments : undefined,
        bankAccount: bank || accountNumber ? { bank, number: accountNumber } : undefined,
        yapePhone: yape || undefined,
        termsAccepted,
        termsDocument: termsDocument || undefined,
      })
      navigate('/affiliate/dashboard')
    } catch (e) {
      // toast en store
    } finally {
      setLoading(false)
    }
  }

  return (
    <Screen title="Registro Afiliado" subtitle="Completa tus datos, documentos y acepta los términos.">
      <div className="steptabs">
        <button className={`steptab ${step === 0 ? 'active' : ''}`} onClick={() => setStep(0)}>
          <FiUser className="icon" /> Datos
        </button>
        <button className={`steptab ${step === 1 ? 'active' : ''}`} onClick={() => setStep(1)}>
          <FiUpload className="icon" /> Documentos
        </button>
        <button className={`steptab ${step === 2 ? 'active' : ''}`} onClick={() => setStep(2)}>
          <FiFileText className="icon" /> Términos
        </button>
      </div>

      {step === 0 && (
        <Card>
          <div className="stack">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiHash className="icon" />
              <Input placeholder="DNI" value={dni} onChange={(e) => setDni(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiCreditCard className="icon" />
              <Input placeholder="Banco" value={bank} onChange={(e) => setBank(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiDollarSign className="icon" />
              <Input placeholder="N° de cuenta" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiSmartphone className="icon" />
              <Input placeholder="Teléfono Yape / Plin" value={yape} onChange={(e) => setYape(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button variant="secondary" onClick={() => setStep(1)}>Siguiente</Button>
            </div>
          </div>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <div className="stack">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiUpload className="icon" />
              <Input placeholder="URL Documento DNI (opcional)" value={dniDocument} onChange={(e) => setDniDocument(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <FiUpload className="icon" />
              <textarea className="input" placeholder="URLs de documentos adicionales, separadas por coma" value={additionalDocsText} onChange={(e) => setAdditionalDocsText(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
              <Button variant="secondary" onClick={() => setStep(0)}>Atrás</Button>
              <Button variant="secondary" onClick={() => setStep(2)}>Siguiente</Button>
            </div>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <div className="stack">
            <p className="subtitle">Lee y acepta los términos para continuar. Puedes revisar el documento completo en el enlace.</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiFileText className="icon" />
              <Input placeholder="URL documento de términos (opcional)" value={termsDocument} onChange={(e) => setTermsDocument(e.target.value)} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} />
              Acepto los términos y condiciones
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
              <Button variant="secondary" onClick={() => setStep(1)}>Atrás</Button>
              <Button disabled={loading || !dni || !termsAccepted} onClick={handleSubmit}>{loading ? 'Guardando...' : 'Finalizar y continuar'}</Button>
            </div>
          </div>
        </Card>
      )}
    </Screen>
  )
}