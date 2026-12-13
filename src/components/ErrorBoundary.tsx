import { Component, type ErrorInfo, type ReactNode } from 'react'

/** Last-resort fallback so a customer never sees a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[SABROSO] render error', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', background: '#0a0a0b', color: '#f6f3ef', fontFamily: 'system-ui' }}>
        <div>
          <p style={{ fontSize: 20, fontWeight: 700 }}>Something went wrong.</p>
          <p style={{ opacity: 0.7, marginTop: 8 }}>Please refresh the page.</p>
          <button onClick={() => window.location.reload()} style={{ marginTop: 16, background: '#c8141e', color: '#fff', border: 0, borderRadius: 999, padding: '12px 22px', fontWeight: 700 }}>
            Refresh
          </button>
        </div>
      </main>
    )
  }
}
