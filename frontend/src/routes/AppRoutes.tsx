import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import PageLoader from '../components/PageLoader'
import RequireAuth from '../components/RequireAuth'
import HomePage from '../pages/HomePage'

const DiscoverPage = lazy(() => import('../pages/DiscoverPage'))
const ResultsPage = lazy(() => import('../pages/ResultsPage'))
const RestaurantDetailsPage = lazy(() => import('../pages/RestaurantDetailsPage'))
const SavedPlacesPage = lazy(() => import('../pages/SavedPlacesPage'))
const LoginPage = lazy(() => import('../pages/LoginPage'))
const SignupPage = lazy(() => import('../pages/SignupPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

function RouteFallback() {
  return (
    <section className="ml-page">
      <div className="container">
        <PageLoader label="Opening the menu…" />
      </div>
    </section>
  )
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/restaurants/:placeId" element={<RestaurantDetailsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Personal pages: guests are redirected to /login with a safe next path. */}
        <Route element={<RequireAuth />}>
          <Route path="/saved" element={<SavedPlacesPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
