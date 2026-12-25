import { Outlet } from 'react-router-dom'
import { FloatingAssistant } from '../components/assistant/FloatingAssistant.jsx'

export function AppFrame() {
  return <><Outlet /><FloatingAssistant /></>
}
