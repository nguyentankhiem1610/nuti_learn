import { tabBar, tabBarPath } from '@nuti/design-system'
import { Menu } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { learnerNav, mobileTabs } from '../../constants/navigation.js'
import { cn } from '../../utils/cn.js'

const item = 'relative flex min-w-0 flex-1 flex-col items-center justify-end gap-[3px] rounded-control pb-2 text-xs font-bold leading-4'
const center = 2

/** Thanh điều hướng nổi, lõm cong ở giữa. Mục chính giữa là nút tròn nhô lên. */
export function BottomNav({ onMore }) {
  const nav = useRef(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const measure = () => setWidth(nav.current.offsetWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(nav.current)
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-linear-to-t from-canvas from-55% to-transparent lg:hidden" style={{ height: `calc(${tabBar.clearance}px + env(safe-area-inset-bottom))` }} />
      <nav ref={nav} aria-label="Điều hướng nhanh" className="fixed inset-x-3 z-20 mx-auto flex px-1.5 lg:hidden"
        style={{ bottom: `calc(${tabBar.margin}px + env(safe-area-inset-bottom))`, height: tabBar.height, maxWidth: tabBar.maxWidth }}>
        {width > 0 && <svg aria-hidden width={width} height={tabBar.height} className="absolute left-0 top-0"><path d={tabBarPath(width)} className="fill-sunken stroke-line" strokeWidth={2} /></svg>}
        {mobileTabs.map((path, index) => {
          const { to, short, label, icon: Icon, end, color, fill } = learnerNav.find((entry) => entry.to === path)
          return (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => cn(item, isActive ? 'text-primary-ink' : 'text-muted')}>
              {({ isActive }) => <>
                {index === center
                  ? <span className={cn('absolute left-1/2 flex -translate-x-1/2 items-center justify-center rounded-full border-3 border-primary', isActive ? 'bg-primary-soft' : 'bg-surface')} style={{ top: -tabBar.rise, width: tabBar.circle, height: tabBar.circle }}><Icon className={cn('size-[30px]', color, fill)} strokeWidth={2.4} aria-hidden /></span>
                  : <Icon className={cn('size-[27px]', color, fill)} strokeWidth={2.4} aria-hidden />}
                {short ?? label}
              </>}
            </NavLink>
          )
        })}
        <button type="button" onClick={onMore} className={cn(item, 'text-muted')}><Menu className="size-[27px]" strokeWidth={2.4} aria-hidden />Thêm</button>
      </nav>
    </>
  )
}
