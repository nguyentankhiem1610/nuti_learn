import { formatDate, userSchema } from '@nuti/shared'
import { useAuth } from '@nuti/shared/react'
import { CrudPage } from '../../components/admin/CrudPage.jsx'
import { Avatar, Badge } from '../../components/ui/index.js'
import { cefrOptions, labelOf, roleOptions, userStatusOptions } from '../../constants/options.js'

export default function ManageUsersPage() {
  const { mode, user } = useAuth()
  const demo = mode === 'demo'
  const isSelf = (item) => item.email === user.email
  return (
    <CrudPage title="Người dùng" name="users" noun="người dùng" schema={demo ? userSchema : userSchema.pick({ role: true, status: true, level: true })}
      description={demo ? 'Phân quyền và quản lý trạng thái tài khoản.' : 'Phân quyền và tạm khóa tài khoản. Người dùng mới tự đăng ký hoặc được mời từ Supabase.'}
      canCreate={demo} canRemove={(item) => demo && !isSelf(item)} searchKeys={['name', 'email']}
      filters={[{ key: 'role', label: 'Mọi vai trò', options: roleOptions }, { key: 'status', label: 'Mọi trạng thái', options: userStatusOptions }]}
      beforeSave={(values, item) => {
        if (item && isSelf(item) && (values.role !== 'admin' || values.status !== 'active')) throw new Error('Bạn không thể tự hạ quyền hoặc khóa chính mình.')
        return values
      }}
      fields={[
        ...(demo ? [{ name: 'name', label: 'Họ và tên' }, { name: 'email', label: 'Email' }] : []),
        { name: 'role', label: 'Vai trò', type: 'select', options: roleOptions, default: 'learner' }, { name: 'status', label: 'Trạng thái', type: 'select', options: userStatusOptions, default: 'active' },
        { name: 'level', label: 'Trình độ', type: 'select', options: cefrOptions, default: 'A1' },
      ]}
      columns={[
        { label: 'Người dùng', render: (item) => <div className="flex items-center gap-3"><Avatar name={item.name} /><div><div>{item.name}</div><div className="text-sm font-normal text-muted">{item.email}</div></div></div> },
        { label: 'Vai trò', render: (item) => labelOf(roleOptions, item.role) }, { label: 'Trình độ', render: (item) => item.level },
        { label: 'Tham gia', render: (item) => formatDate(item.createdAt) },
        { label: 'Trạng thái', render: (item) => <Badge tone={item.status === 'active' ? 'accent' : 'danger'}>{labelOf(userStatusOptions, item.status)}</Badge> },
      ]} />
  )
}
