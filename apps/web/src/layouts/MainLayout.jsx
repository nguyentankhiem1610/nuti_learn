import { AccountMenu } from '../components/navigation/AccountMenu.jsx'
import { BottomNav } from '../components/navigation/BottomNav.jsx'
import { NotificationMenu } from '../components/navigation/NotificationMenu.jsx'
import { StatPills } from '../components/navigation/StatPills.jsx'
import { WordSearch } from '../components/navigation/WordSearch.jsx'
import { learnerNav } from '../constants/navigation.js'
import { Shell } from './Shell.jsx'

export function MainLayout() {
  return (
    <Shell nav={learnerNav} navLabel="Học tập" home="/app"
      topbar={<><WordSearch className="min-w-0 max-w-sm flex-1" /><div className="ml-auto flex items-center gap-1"><StatPills /><NotificationMenu /><AccountMenu /></div></>}
      bottom={(openMenu) => <BottomNav onMore={openMenu} />} />
  )
}
