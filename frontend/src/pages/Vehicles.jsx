import { useState, useEffect } from 'react'
import { getVehicles, createVehicle, deleteVehicle } from '../api'

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([])
  const [form, setForm] = useState({ vehicle_number: '', owner_name: '', phone: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchVehicles()
  }, [])

  const fetchVehicles = async () => {
    const res = await getVehicles()
    setVehicles(res.data)
  }

  const handleSubmit = async () => {
    setMessage('')
    setError('')
    if (!form.vehicle_number || !form.owner_name || !form.phone) {
      setError('All fields are required.')
      return
    }
    try {
      await createVehicle(form)
      setMessage('Vehicle registered successfully.')
      setForm({ vehicle_number: '', owner_name: '', phone: '' })
      fetchVehicles()
    } catch (err) {
      setError('Failed to register vehicle. Vehicle number may already exist.')
    }
  }

  const handleDelete = async (id) => {
    await deleteVehicle(id)
    fetchVehicles()
  }

  return (
    <div className="container">
      <h2>Vehicle Management</h2>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Register New Vehicle</h3>
        {message && <div className="success-msg">{message}</div>}
        {error && <div className="error-msg">{error}</div>}

        <div className="form-group">
          <label>Vehicle Number</label>
          <input
            value={form.vehicle_number}
            onChange={e => setForm({ ...form, vehicle_number: e.target.value })}
            placeholder="e.g. TS09AB1234"
          />
        </div>

        <div className="form-group">
          <label>Owner Name</label>
          <input
            value={form.owner_name}
            onChange={e => setForm({ ...form, owner_name: e.target.value })}
            placeholder="e.g. Ravi Kumar"
          />
        </div>

        <div className="form-group">
          <label>Phone Number</label>
          <input
            value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
            placeholder="e.g. 9876543210"
          />
        </div>

        <button className="btn-primary" onClick={handleSubmit}>Register Vehicle</button>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>All Vehicles</h3>
        <table>
          <thead>
            <tr>
              <th>Vehicle Number</th>
              <th>Owner Name</th>
              <th>Phone</th>
              <th>Registered On</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map(v => (
              <tr key={v.id}>
                <td>{v.vehicle_number}</td>
                <td>{v.owner_name}</td>
                <td>{v.phone}</td>
                <td>{new Date(v.created_at).toLocaleDateString()}</td>
                <td>
                  <button className="btn-danger" onClick={() => handleDelete(v.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>No vehicles yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}