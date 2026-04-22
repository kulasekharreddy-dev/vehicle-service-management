import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Components from './pages/Components'
import Vehicles from './pages/Vehicles'
import Issues from './pages/Issues'
import Billing from './pages/Billing'
import Revenue from './pages/Revenue'

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <span className="brand">🔧 Vehicle Service Management</span>
        <NavLink to="/">Components</NavLink>
        <NavLink to="/vehicles">Vehicles</NavLink>
        <NavLink to="/issues">Issues</NavLink>
        <NavLink to="/billing">Billing</NavLink>
        <NavLink to="/revenue">Revenue</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<Components />} />
        <Route path="/vehicles" element={<Vehicles />} />
        <Route path="/issues" element={<Issues />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/revenue" element={<Revenue />} />
      </Routes>
    </BrowserRouter>
  )
}