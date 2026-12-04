import AppFooter from './components/AppFooter'
import AppNavbar from './components/AppNavbar'
import BottomNav from './components/BottomNav'
import ScrollToTop from './components/ScrollToTop'
import AppRoutes from './routes/AppRoutes'

function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <a className="ml-skip-link" href="#main">
        Skip to content
      </a>

      <ScrollToTop />
      <AppNavbar />

      <main id="main" className="flex-grow-1">
        <AppRoutes />
      </main>

      <AppFooter />
      <BottomNav />
    </div>
  )
}

export default App
