import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routing/AppRoutes'
import { PublicEntrySessionProvider } from '../public-entry/lifecycle/PublicEntrySession.tsx'

function App() {
  return (
    <BrowserRouter basename="/">
      <PublicEntrySessionProvider>
        <AppRoutes />
      </PublicEntrySessionProvider>
    </BrowserRouter>
  )
}

export default App
