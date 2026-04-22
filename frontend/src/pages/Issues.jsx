import { useState, useEffect } from 'react'
import { getIssues, createIssue, getVehicles, getComponents, addComponentToIssue, updateIssue } from '../api'

export default function Issues() {
  const [issues, setIssues] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [components, setComponents] = useState([])
  const [form, setForm] = useState({ vehicle: '', description: '', status: 'open' })
  const [selectedIssue, setSelectedIssue] = useState(null)
  const [componentForm, setComponentForm] = useState({ component_id: '', quantity: 1 })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    const [issuesRes, vehiclesRes, componentsRes] = await Promise.all([
      getIssues(), getVehicles(), getComponents()
    ])
    setIssues(issuesRes.data)
    setVehicles(vehiclesRes.data)
    setComponents(componentsRes.data)
  }

  const handleSubmit = async () => {
    setMessage('')
    setError('')
    if (!form.vehicle || !form.description) {
      setError('Vehicle and description are required.')
      return
    }
    try {
      await createIssue(form)
      setMessage('Issue reported successfully.')
      setForm({ vehicle: '', description: '', status: 'open' })
      fetchAll()
    } catch (err) {
      setError('Failed to create issue.')
    }
  }

  const handleAddComponent = async () => {
    setMessage('')
    setError('')
    if (!componentForm.component_id) {
      setError('Please select a component.')
      return
    }
    try {
      await addComponentToIssue(selectedIssue.id, componentForm)
      setMessage('Component added to issue.')
      setComponentForm({ component_id: '', quantity: 1 })
      fetchAll()
    } catch (err) {
      setError('Failed to add component.')
    }
  }

  const handleStatusUpdate = async (id, status) => {
    await updateIssue(id, { status })
    fetchAll()
  }

  return (
    <div className="container">
      <h2>Issue Reporting</h2>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Report New Issue</h3>
        {message && <div className="success-msg">{message}</div>}
        {error && <div className="error-msg">{error}</div>}

        <div className="form-group">
          <label>Vehicle</label>
          <select
            value={form.vehicle}
            onChange={e => setForm({ ...form, vehicle: e.target.value })}
          >
            <option value="">-- Select Vehicle --</option>
            {vehicles.map(v => (
              <option key={v.id} value={v.id}>{v.vehicle_number} - {v.owner_name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Issue Description</label>
          <textarea
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the issue..."
            rows={3}
          />
        </div>

        <button className="btn-primary" onClick={handleSubmit}>Report Issue</button>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>All Issues</h3>
        <table>
          <thead>
            <tr>
              <th>Vehicle</th>
              <th>Description</th>
              <th>Status</th>
              <th>Components</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {issues.map(issue => (
              <tr key={issue.id}>
                <td>{vehicles.find(v => v.id === issue.vehicle)?.vehicle_number || issue.vehicle}</td>
                <td>{issue.description}</td>
                <td><span className={`badge badge-${issue.status}`}>{issue.status}</span></td>
                <td>
                  {issue.issue_components.length > 0
                    ? issue.issue_components.map(ic => (
                        <div key={ic.id}>{ic.component_name} x{ic.quantity} (₹{ic.subtotal})</div>
                      ))
                    : <span style={{ color: '#999' }}>None</span>
                  }
                </td>
                <td style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    className="btn-primary"
                    onClick={() => setSelectedIssue(selectedIssue?.id === issue.id ? null : issue)}
                  >
                    {selectedIssue?.id === issue.id ? 'Close' : 'Add Part'}
                  </button>
                  {issue.status === 'open' && (
                    <button className="btn-success" onClick={() => handleStatusUpdate(issue.id, 'in_progress')}>
                      Start
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {issues.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>No issues yet</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedIssue && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Add Component to Issue #{selectedIssue.id}</h3>
          <div className="form-group">
            <label>Component</label>
            <select
              value={componentForm.component_id}
              onChange={e => setComponentForm({ ...componentForm, component_id: e.target.value })}
            >
              <option value="">-- Select Component --</option>
              {components.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.component_type}) - ₹{c.price}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Quantity</label>
            <input
              type="number"
              min="1"
              value={componentForm.quantity}
              onChange={e => setComponentForm({ ...componentForm, quantity: e.target.value })}
            />
          </div>
          <button className="btn-success" onClick={handleAddComponent}>Add Component</button>
        </div>
      )}
    </div>
  )
}