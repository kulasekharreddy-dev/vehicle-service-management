import { useState, useEffect } from 'react'
import { getComponents, createComponent, deleteComponent } from '../api'

export default function Components() {
  const [components, setComponents] = useState([])
  const [form, setForm] = useState({ name: '', component_type: 'new', price: '', description: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchComponents()
  }, [])

  const fetchComponents = async () => {
    const res = await getComponents()
    setComponents(res.data)
  }

  const handleSubmit = async () => {
    setMessage('')
    setError('')
    if (!form.name || !form.price) {
      setError('Name and price are required.')
      return
    }
    try {
      await createComponent(form)
      setMessage('Component registered successfully.')
      setForm({ name: '', component_type: 'new', price: '', description: '' })
      fetchComponents()
    } catch (err) {
      setError('Failed to register component.')
    }
  }

  const handleDelete = async (id) => {
    await deleteComponent(id)
    fetchComponents()
  }

  return (
    <div className="container">
      <h2>Component Registration</h2>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Register New Component</h3>
        {message && <div className="success-msg">{message}</div>}
        {error && <div className="error-msg">{error}</div>}

        <div className="form-group">
          <label>Component Name</label>
          <input
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Brake Pad"
          />
        </div>

        <div className="form-group">
          <label>Type</label>
          <select
            value={form.component_type}
            onChange={e => setForm({ ...form, component_type: e.target.value })}
          >
            <option value="new">New Part</option>
            <option value="repair">Repair Service</option>
          </select>
        </div>

        <div className="form-group">
          <label>Price (₹)</label>
          <input
            type="number"
            value={form.price}
            onChange={e => setForm({ ...form, price: e.target.value })}
            placeholder="e.g. 500"
          />
        </div>

        <div className="form-group">
          <label>Description (optional)</label>
          <textarea
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="Brief description"
            rows={3}
          />
        </div>

        <button className="btn-primary" onClick={handleSubmit}>Register Component</button>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>All Components</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Price</th>
              <th>Description</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {components.map(c => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td><span className={`badge badge-${c.component_type}`}>{c.component_type}</span></td>
                <td>₹{c.price}</td>
                <td>{c.description || '-'}</td>
                <td>
                  <button className="btn-danger" onClick={() => handleDelete(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {components.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>No components yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}