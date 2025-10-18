import { useState } from 'react'
import Screen from '../../components/Screen'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { FiUser, FiPhone, FiSave } from 'react-icons/fi'

export default function EditProfile() {
  const [name, setName] = useState('Juan')
  const [phone, setPhone] = useState('')
  return (
    <Screen title="Editar perfil">
      <div className="stack">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiUser className="icon" />
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiPhone className="icon" />
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Teléfono" />
        </div>
        <Button><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FiSave className="icon" />Guardar</span></Button>
      </div>
    </Screen>
  )
}