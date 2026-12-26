import { Component } from 'react'
import type { ReactNode } from 'react'
import GlassButton from '../shared/components/glass/GlassButton'

type Props = {
  children: ReactNode
}

type State = {
  hasError: boolean
  message: string
}

/**
 * App-wide error boundary. Previously, any render error inside <App/>
 * unmounted the React tree before StartupApp's effect could run, trapping
 * the user on the static loading screen with no way forward.
 */
class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: unknown): State {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unexpected application error.',
    }
  }

  componentDidCatch(error: unknown) {
    // Keep the original error available for local debugging.
    console.error('[CheckmaîtréX] Rendering failed:', error)
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <main className="glass-panel" style={{ margin: '48px auto', maxWidth: 560, padding: 28 }}>
        <h1 style={{ marginTop: 0 }}>An unexpected error occurred</h1>
        <p>
          The application could not be initialized. Your saved local games and
          preferences remain intact. Reloading the page typically resolves this
          issue.
        </p>
        <p style={{ opacity: 0.75, wordBreak: 'break-word' }}>{this.state.message}</p>
        <GlassButton
          variant="primary"
          onClick={() => window.location.reload()}
        >
          Reload page
        </GlassButton>
      </main>
    )
  }
}

export default ErrorBoundary
