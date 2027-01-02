import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routing/AppRoutes'
import { PublicEntrySessionProvider } from '../public-entry/lifecycle/PublicEntrySession.tsx'
import { AuthProvider } from '../shared/features/auth/frontend/AuthProvider.tsx'

function App() {
  return (
    <BrowserRouter basename="/">
      <PublicEntrySessionProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </PublicEntrySessionProvider>
    </BrowserRouter>
  )
}

export default App
