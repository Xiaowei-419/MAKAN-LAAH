import AppNavbar from './components/AppNavbar'
import AppRoutes from './routes/AppRoutes'

function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <a className="ml-skip-link" href="#main">
        Skip to content
      </a>

      <AppNavbar />

      <main id="main" className="flex-grow-1">
        <AppRoutes />
      </main>

      <footer className="ml-footer">
        <div className="container d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
          <p className="mb-0 small">MAKAN LAAH! · IlmuCode Hackathon 2026</p>
          <a
            className="small link-dark"
            href="https://github.com/Xiaowei-419/MAKAN-LAAH"
            target="_blank"
            rel="noreferrer"
          >
            View source on GitHub
            <i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i>
          </a>
        </div>
      </footer>
    </div>
  )
}

export default App
