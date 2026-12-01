import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

export default function AppFooter() {
  return (
    <footer className="ml-footer">
      <div className="container">
        <div className="row g-4 align-items-start">
          <div className="col-md-5">
            <p className="ml-brand-text mb-2">
              MAKAN<span className="ml-brand-accent">LAAH!</span>
            </p>
            <p className="small mb-0">
              Find food. Compare journeys. Choose your makan. Built for Malaysia, one
              walking / driving / transit decision at a time.
            </p>
          </div>

          <div className="col-6 col-md-3">
            <p className="ml-footer-heading">Explore</p>
            <ul className="list-unstyled small mb-0">
              <li className="mb-1">
                <Link to="/discover" className="link-dark">
                  Discover food
                </Link>
              </li>
              <li className="mb-1">
                <Link to="/saved" className="link-dark">
                  Saved places
                </Link>
              </li>
              <li className="mb-1">
                <Link to="/#how-it-works" className="link-dark">
                  How it works
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-md-4">
            <p className="ml-footer-heading">Project</p>
            <ul className="list-unstyled small mb-0">
              <li className="mb-1">
                <a
                  href="https://github.com/Xiaowei-419/MAKAN-LAAH"
                  className="link-dark"
                  target="_blank"
                  rel="noreferrer"
                >
                  Source on GitHub
                  <i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i>
                </a>
              </li>
              <li className="mb-1">IlmuCode Hackathon 2026</li>
              <li className="mb-0">Guest-first · No account needed to discover</li>
            </ul>
          </div>
        </div>

        <div className="ml-footer-bottom">
          <span>© {CURRENT_YEAR} MAKAN LAAH!</span>
          <span>Restaurant data will be served by the Spring Boot API.</span>
        </div>
      </div>
    </footer>
  )
}
