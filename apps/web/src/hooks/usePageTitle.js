import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Nuti` : 'Nuti | Học tiếng Anh mỗi ngày'
  }, [title])
}
