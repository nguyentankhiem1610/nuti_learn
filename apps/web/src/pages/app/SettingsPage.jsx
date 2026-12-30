import { zodResolver } from '@hookform/resolvers/zod'
import { accentOptions, goalSchema, profileSchema, sameRegion } from '@nuti/shared'
import { combine, useAuth, useNuti, useSettings, useStats } from '@nuti/shared/react'
import { BookCheck, Clock, Flame, LogOut, Monitor, Moon, Sun, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PasswordForm } from '../../components/PasswordForm.jsx'
import { Avatar, Button, Card, CardHeader, ConfirmDialog, Input, PageHeader, QueryBoundary, Select, SpeakButton, StatTile, Switch, Tabs, Textarea, TextField } from '../../components/ui/index.js'
import { cefrOptions } from '../../constants/options.js'
import { useTheme } from '../../contexts/ThemeContext.jsx'
import { useAction } from '../../hooks/useAction.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { findVoice, getAccent, saveAccent } from '../../services/speech.js'
import { cn } from '../../utils/cn.js'

const tabs = [{ value: 'profile', label: 'Hồ sơ' }, { value: 'goals', label: 'Mục tiêu' }, { value: 'notifications', label: 'Thông báo' }, { value: 'appearance', label: 'Giao diện' }, { value: 'voice', label: 'Giọng đọc' }, { value: 'account', label: 'Tài khoản' }]
const pick = (source, keys) => Object.fromEntries(keys.map((key) => [key, source[key]]))

function ProfileTab({ settings, save }) {
  const { user, auth } = useAuth()
  const { stats } = useStats()
  const { busy, run } = useAction()
  const { register, handleSubmit, formState: { errors, isDirty }, reset } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name, ...pick(settings, ['phone', 'level', 'bio']) } })
  const submit = async ({ name, ...rest }) => {
    const { ok } = await run(async () => { await save(rest); if (name !== user.name) await auth.updateName(name) }, 'Đã lưu hồ sơ')
    if (ok) reset({ name, ...rest })
  }
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatTile icon={Flame} tone="warning" label="Chuỗi ngày học" value={`${stats.streak} ngày`} /><StatTile icon={BookCheck} tone="accent" label="Từ đã thuộc" value={stats.vocabulary.mastered} /><StatTile icon={Clock} label="Thời gian học" value={`${stats.totalMinutes} phút`} /><StatTile icon={Zap} tone="secondary" label="Kinh nghiệm" value={`${stats.xp.toLocaleString('vi-VN')} XP`} /></div>
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-4"><Avatar name={user.name} className="size-16 text-xl" /><div><h2 className="text-lg font-semibold">{user.name}</h2><p className="text-[15px] text-muted">{user.email}</p></div></div>
        <form noValidate onSubmit={handleSubmit(submit)} className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <TextField label="Họ và tên" autoComplete="name" error={errors.name?.message} {...register('name')} />
          <TextField label="Số điện thoại (không bắt buộc)" type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
          <TextField label="Trình độ hiện tại" as={Select} options={cefrOptions} {...register('level')} />
          <TextField label="Giới thiệu" as={Textarea} className="sm:col-span-2" error={errors.bio?.message} {...register('bio')} />
          <div className="sm:col-span-2"><Button type="submit" loading={busy} disabled={!isDirty}>Lưu hồ sơ</Button></div>
        </form>
      </Card>
    </div>
  )
}

function GoalsTab({ settings, save }) {
  const { busy, run } = useAction()
  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(goalSchema), defaultValues: pick(settings, ['dailyMinutes', 'dailyWords', 'targetLevel']) })
  const minutes = Number(watch('dailyMinutes'))
  const submit = async (values) => { if ((await run(() => save(values), 'Đã lưu mục tiêu')).ok) reset(values) }
  return (
    <Card className="p-6"><CardHeader title="Mục tiêu học tập" description="Mục tiêu vừa sức sẽ dễ giữ chuỗi ngày học hơn." />
      <form noValidate onSubmit={handleSubmit(submit)} className="mt-6 max-w-xl space-y-6">
        <div><div className="mb-3 grid grid-cols-4 gap-2">{[10, 20, 30, 60].map((value) => <button key={value} type="button" aria-pressed={minutes === value} onClick={() => setValue('dailyMinutes', value, { shouldDirty: true, shouldValidate: true })} className={cn('rounded-control border py-3 text-[15px] font-semibold', minutes === value ? 'border-primary bg-primary-soft text-primary-ink' : 'border-line-strong hover:bg-sunken')}>{value} phút</button>)}</div>
          <TextField label="Số phút mỗi ngày" type="number" inputMode="numeric" error={errors.dailyMinutes?.message} {...register('dailyMinutes')} /></div>
        <TextField label="Số từ mới mỗi ngày" type="number" inputMode="numeric" error={errors.dailyWords?.message} {...register('dailyWords')} />
        <TextField label="Trình độ muốn đạt" as={Select} options={cefrOptions} {...register('targetLevel')} />
        <Button type="submit" loading={busy} disabled={!isDirty}>Lưu mục tiêu</Button>
      </form>
    </Card>
  )
}

function NotificationsTab({ settings, save }) {
  const { run } = useAction()
  const toggle = (key) => (value) => run(() => save({ [key]: value }))
  return (
    <Card className="max-w-3xl p-6"><CardHeader title="Thông báo" description="Lời nhắc theo giờ được gửi từ ứng dụng Nuti trên Android." />
      <div className="mt-3 divide-y divide-line">
        <Switch label="Nhắc học mỗi ngày" description="Gửi lời nhắc vào giờ bạn chọn" checked={settings.remindDaily} onChange={toggle('remindDaily')} />
        {settings.remindDaily && <label className="flex items-center justify-between gap-4 py-3.5 text-[15px] font-medium text-ink">Giờ nhắc<Input type="time" className="w-36!" defaultValue={settings.remindTime} onBlur={(event) => event.target.value && event.target.value !== settings.remindTime && run(() => save({ remindTime: event.target.value }), 'Đã đổi giờ nhắc')} /></label>}
        <Switch label="Thẻ đến hạn ôn" description="Khi có flashcard cần ôn trong ngày" checked={settings.notifyReview} onChange={toggle('notifyReview')} />
        <Switch label="Khóa học mới" description="Khi có khóa học hoặc bài học mới" checked={settings.notifyCourse} onChange={toggle('notifyCourse')} />
        <Switch label="Tóm tắt hằng tuần qua email" checked={settings.notifyEmail} onChange={toggle('notifyEmail')} />
      </div>
    </Card>
  )
}

function AppearanceTab() {
  const { theme, setTheme } = useTheme()
  const options = [['light', 'Sáng', Sun], ['dark', 'Tối', Moon], ['system', 'Theo thiết bị', Monitor]]
  return (
    <Card className="max-w-3xl p-6"><CardHeader title="Giao diện" description="Áp dụng cho trình duyệt này." />
      <div role="group" aria-label="Chọn giao diện" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">{options.map(([value, label, Icon]) => <button key={value} type="button" aria-pressed={theme === value} onClick={() => setTheme(value)} className={cn('flex flex-col items-center gap-3 rounded-card border p-6 font-medium', theme === value ? 'border-primary bg-primary-soft text-primary-ink' : 'border-line-strong text-ink hover:bg-sunken')}><Icon className="size-7" aria-hidden />{label}</button>)}</div>
    </Card>
  )
}

const voiceSamples = [{ lang: 'en-US', title: 'Tiếng Anh', text: 'Practice makes perfect. How was your day?' }, { lang: 'vi-VN', title: 'Tiếng Việt', text: 'Mỗi ngày học một chút.' }]

function VoiceTab() {
  const [accent, setAccent] = useState(getAccent)
  const [voices, setVoices] = useState(null)
  useEffect(() => {
    let active = true
    Promise.all(voiceSamples.map(({ lang }) => findVoice(lang))).then((found) => active && setVoices(found))
    return () => { active = false }
  }, [accent])
  const change = (value) => { saveAccent(value); setAccent(value) }
  const describe = (voice, lang) => {
    if (!voice) return 'Máy này chưa có giọng đọc cho ngôn ngữ này.'
    const other = lang === 'en-US' && !sameRegion(voice, accent)
    return other ? `${voice.name}. Máy chưa có giọng ${accentOptions.find((item) => item.value === accent).label} nên dùng tạm giọng này.` : voice.name
  }
  return (
    <Card className="max-w-3xl p-6"><CardHeader title="Giọng đọc" description="Nuti tự chọn giọng tự nhiên nhất mà máy này có. Áp dụng cho trình duyệt này." />
      <div role="group" aria-label="Chọn giọng tiếng Anh" className="mt-5 grid grid-cols-2 gap-3">{accentOptions.map(({ value, label }) => <button key={value} type="button" aria-pressed={accent === value} onClick={() => change(value)} className={cn('rounded-card border p-4 font-medium', accent === value ? 'border-primary bg-primary-soft text-primary-ink' : 'border-line-strong text-ink hover:bg-sunken')}>{label}</button>)}</div>
      {voices && <ul className="mt-4 divide-y divide-line">{voiceSamples.map(({ lang, title, text }, index) => <li key={lang} className="flex items-center justify-between gap-4 py-3.5"><div><p className="text-[15px] font-medium text-ink">{title}</p><p className="text-sm text-muted">{describe(voices[index], lang)}</p></div><SpeakButton text={text} lang={lang} label={`Nghe thử ${title}`} /></li>)}</ul>}
    </Card>
  )
}

function AccountTab() {
  const { user, auth, mode } = useAuth()
  const { clearLearningData } = useNuti()
  const { run } = useAction()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const signOut = async () => { if ((await run(() => auth.signOut())).ok) navigate('/') }
  return (
    <div className="max-w-3xl space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-4 p-6"><CardHeader title="Email đăng nhập" description={user.email} /><Button variant="secondary" icon={LogOut} onClick={signOut}>Đăng xuất</Button></Card>
      <Card className="p-6"><CardHeader title="Mật khẩu" description={mode === 'demo' ? 'Bản dùng thử không dùng mật khẩu, nên chưa thể đổi tại đây.' : user.hasPassword === false ? 'Bạn đang đăng nhập bằng Google hoặc Facebook. Đặt mật khẩu nếu muốn đăng nhập thêm bằng email.' : 'Chọn mật khẩu bạn không dùng ở nơi khác.'} />{mode !== 'demo' && <div className="mt-5 max-w-md"><PasswordForm /></div>}</Card>
      <Card className="flex flex-wrap items-center justify-between gap-4 p-6"><CardHeader title="Xóa dữ liệu học" description="Xóa từ vựng, lịch sử và tiến độ. Tài khoản và cài đặt vẫn giữ." /><Button variant="danger" onClick={() => setConfirming(true)}>Xóa dữ liệu</Button></Card>
      {confirming && <ConfirmDialog title="Xóa toàn bộ dữ liệu học?" description="Từ vựng, thư mục, lịch sử dịch, kết quả bài tập và chuỗi ngày học sẽ mất vĩnh viễn." confirmLabel="Xóa vĩnh viễn" success="Đã xóa dữ liệu học" onConfirm={clearLearningData} onClose={() => setConfirming(false)} />}
    </div>
  )
}

export default function SettingsPage() {
  usePageTitle('Cài đặt')
  const [params, setParams] = useSearchParams()
  const { settings, save, ...query } = useSettings()
  const tab = tabs.some((item) => item.value === params.get('tab')) ? params.get('tab') : 'profile'
  const Panel = { profile: ProfileTab, goals: GoalsTab, notifications: NotificationsTab, appearance: AppearanceTab, voice: VoiceTab, account: AccountTab }[tab]
  return (
    <>
      <PageHeader title="Hồ sơ và cài đặt" />
      <Tabs label="Mục cài đặt" options={tabs} value={tab} onChange={(value) => setParams({ tab: value }, { replace: true })} />
      <QueryBoundary query={combine(query)}>{() => <Panel settings={settings} save={save} />}</QueryBoundary>
    </>
  )
}
