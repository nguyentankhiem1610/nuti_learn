import { AccountMenu } from '../components/navigation/AccountMenu.jsx'
import { BottomNav } from '../components/navigation/BottomNav.jsx'
import { NotificationMenu } from '../components/navigation/NotificationMenu.jsx'
import { StreakCard } from '../components/navigation/StreakCard.jsx'
import { WordSearch } from '../components/navigation/WordSearch.jsx'
import { learnerNav } from '../constants/navigation.js'
import { Shell } from './Shell.jsx'

export function MainLayout() {
  return (
    <Shell nav={learnerNav} navLabel="Học tập" home="/app" aside={<StreakCard />}
      topbar={<><WordSearch className="max-w-md flex-1" /><div className="ml-auto flex items-center gap-1"><NotificationMenu /><AccountMenu /></div></>}
      bottom={(openMenu) => <BottomNav onMore={openMenu} />} />
  )
}
