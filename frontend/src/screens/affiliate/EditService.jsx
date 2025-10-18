import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'

export default function EditService() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [title, setTitle] = useState('Servicio ejemplo')
  const [category, setCategory] = useState('Plomería')
  const [price, setPrice] = useState('50')
  const [description, setDescription] = useState('Descripción...')
  return (
    <div className="screen">
      <h1 className="title">Editar Servicio #{id}</h1>
      <div className="stack">
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className="input" value={category} onChange={(e) => setCategory(e.target.value)} />
        <input className="input" value={price} onChange={(e) => setPrice(e.target.value)} />
        <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button className="btn" onClick={() => navigate('/affiliate/dashboard')}>Guardar</button>
      </div>
    </div>
  )
}