import { formatNumber } from '@nuti/shared'
import { platformStats } from '@nuti/shared/data'
import { Clock, TrendingUp, Users } from 'lucide-react'
import { BarList, TrendChart } from '../../components/charts/Charts.jsx'
import { SampleNote } from '../../components/admin/SampleNote.jsx'
import { Card, CardHeader, PageHeader, StatTile } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function StatisticsPage() {
  usePageTitle('Thống kê học tập')
  const { weeklyLearners, minutesByFeature, retention, totalLearners } = platformStats
  const latest = weeklyLearners.at(-1).value
  const growth = Math.round(((latest - weeklyLearners[0].value) / weeklyLearners[0].value) * 100)
  const minutes = minutesByFeature.reduce((sum, item) => sum + item.value, 0)
  return (
    <>
      <PageHeader title="Thống kê học tập" description="Mức độ hoạt động trên toàn nền tảng." /><SampleNote />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3"><StatTile icon={Users} label="Tổng học viên" value={formatNumber(totalLearners)} /><StatTile icon={TrendingUp} tone="accent" label="Tăng trưởng 12 tuần" value={`+${growth}%`} /><StatTile icon={Clock} tone="secondary" label="Phút học tuần này" value={formatNumber(minutes)} /></div>
      <Card className="mt-5 p-6"><CardHeader title="Học viên hoạt động mỗi tuần" description="12 tuần gần đây" /><div className="mt-4"><TrendChart data={weeklyLearners} unit="học viên" title="Học viên hoạt động mỗi tuần" /></div></Card>
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="p-6"><CardHeader title="Phút học theo tính năng" description="Tuần này" className="mb-5" /><BarList data={minutesByFeature} /></Card>
        <Card className="p-6"><CardHeader title="Tỷ lệ quay lại" description="Học viên còn học sau ngày đăng ký" className="mb-5" /><BarList data={retention} unit="%" max={100} /></Card>
      </div>
    </>
  )
}
