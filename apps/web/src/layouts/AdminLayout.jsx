import { useAuth } from '@nuti/shared/react'
import { ArrowLeft } from 'lucide-react'
import { AccountMenu } from '../components/navigation/AccountMenu.jsx'
import { Badge, Button } from '../components/ui/index.js'
import { adminNav } from '../constants/navigation.js'
import { Shell } from './Shell.jsx'

export function AdminLayout() {
  const { user } = useAuth()
  const nav = adminNav.filter((item) => !item.adminOnly || user.role === 'admin')
  return (
    <Shell nav={nav} navLabel="Quản trị" home="/admin" badge={<Badge tone="secondary">Quản trị</Badge>}
      topbar={<><Button to="/app" variant="ghost" size="sm" icon={ArrowLeft}>Giao diện học</Button><div className="ml-auto"><AccountMenu inAdmin /></div></>} />
  )
}
