import { useState, useEffect } from 'react'
import { getRevenue } from '../api'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend
} from 'recharts'

export default function Revenue() {
  const [period, setPeriod] = useState('daily')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchRevenue()
  }, [period])

  const fetchRevenue = async () => {
    setLoading(true)
    try {
      const res = await getRevenue(period)
      setData(res.data)
    } catch (err) {
      setData([])
    }
    setLoading(false)
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    if (period === 'daily') return date.toLocaleDateString()
    if (period === 'monthly') return date.toLocaleString('default', { month: 'short', year: 'numeric' })
    if (period === 'yearly') return date.getFullYear().toString()
    return dateStr
  }

  const chartData = data.map(item => ({
    date: formatDate(item.date),
    revenue: item.revenue
  }))

  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0)

  return (
    <div className="container">
      <h2>Revenue Dashboard</h2>

      <div className="card">
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          {['daily', 'monthly', 'yearly'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={period === p ? 'btn-primary' : 'btn-success'}
              style={{ textTransform: 'capitalize' }}
            >
              {p}
            </button>
          ))}
        </div>

        <div style={{ marginBottom: '16px' }}>
          <strong>Total Revenue ({period}):</strong> ₹{totalRevenue.toFixed(2)}
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : data.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#999', padding: '40px' }}>
            No revenue data yet. Complete some payments first.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={v => `₹${v}`} />
              <Tooltip formatter={v => `₹${v}`} />
              <Legend />
              <Bar dataKey="revenue" fill="#4a90e2" name="Revenue (₹)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}