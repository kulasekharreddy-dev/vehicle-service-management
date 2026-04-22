import { useState, useEffect } from 'react'
import { getVehicles, getServiceRecords, calculateService, payServiceRecord } from '../api'

export default function Billing() {
  const [vehicles, setVehicles] = useState([])
  const [records, setRecords] = useState([])
  const [form, setForm] = useState({ vehicle_id: '', labor_charge: 0 })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    const [vehiclesRes, recordsRes] = await Promise.all([
      getVehicles(), getServiceRecords()
    ])
    setVehicles(vehiclesRes.data)
    setRecords(recordsRes.data)
  }

  const handleCalculate = async () => {
    setMessage('')
    setError('')
    if (!form.vehicle_id) {
      setError('Please select a vehicle.')
      return
    }
    try {
      await calculateService(form)
      setMessage('Service record created. Proceed to payment below.')
      setForm({ vehicle_id: '', labor_charge: 0 })
      fetchAll()
    } catch (err) {
      setError('Failed to calculate service.')
    }
  }

  const handlePay = async (id) => {
    try {
      await payServiceRecord(id)
      setMessage('Payment successful!')
      fetchAll()
    } catch (err) {
      setError('Payment failed.')
    }
  }

  return (
    <div className="container">
      <h2>Billing & Payment</h2>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Calculate Service Bill</h3>
        {message && <div className="success-msg">{message}</div>}
        {error && <div className="error-msg">{error}</div>}

        <div className="form-group">
          <label>Select Vehicle</label>
          <select
            value={form.vehicle_id}
            onChange={e => setForm({ ...form, vehicle_id: e.target.value })}
          >
            <option value="">-- Select Vehicle --</option>
            {vehicles.map(v => (
              <option key={v.id} value={v.id}>{v.vehicle_number} - {v.owner_name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Labor Charge (₹)</label>
          <input
            type="number"
            min="0"
            value={form.labor_charge}
            onChange={e => setForm({ ...form, labor_charge: e.target.value })}
            placeholder="e.g. 200"
          />
        </div>

        <button className="btn-primary" onClick={handleCalculate}>Calculate & Generate Bill</button>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Service Records</h3>
        <table>
          <thead>
            <tr>
              <th>Vehicle</th>
              <th>Components Total</th>
              <th>Labor</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id}>
                <td>{r.vehicle_number}</td>
                <td>₹{(r.total_amount - r.labor_charge).toFixed(2)}</td>
                <td>₹{r.labor_charge}</td>
                <td><strong>₹{r.total_amount}</strong></td>
                <td><span className={`badge badge-${r.payment_status}`}>{r.payment_status}</span></td>
                <td>
                  {r.payment_status === 'pending' ? (
                    <button className="btn-success" onClick={() => handlePay(r.id)}>
                      Pay Now
                    </button>
                  ) : (
                    <span style={{ color: '#27ae60', fontWeight: 600 }}>✓ Paid</span>
                  )}
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: 'center', color: '#999' }}>No records yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}