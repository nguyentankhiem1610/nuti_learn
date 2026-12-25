import { Component } from 'react'
import { Button, EmptyState } from './ui/index.js'

export class ErrorCatcher extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <EmptyState mood="sleep" title="Trang này gặp sự cố" description="Dữ liệu học của bạn vẫn an toàn. Tải lại trang để tiếp tục.">
        <Button onClick={() => window.location.reload()}>Tải lại trang</Button>
      </EmptyState>
    )
  }
}
