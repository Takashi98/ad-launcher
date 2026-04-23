import { createBrowserRouter, Navigate } from 'react-router-dom'
import { PublicOnlyRoute, RequireAuth } from '../components/AuthGate.jsx'
import ProtectedAppShell from '../components/ProtectedAppShell.jsx'
import CampaignsPage from '../pages/CampaignsPage.jsx'
import BrandsPage from '../pages/BrandsPage.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import HistoryPage from '../pages/HistoryPage.jsx'
import LauncherPage from '../pages/LauncherPage.jsx'
import LoginPage from '../pages/LoginPage.jsx'

export const appRouter = createBrowserRouter([
  {
    path: '/login',
    element: (
      <PublicOnlyRoute>
        <LoginPage />
      </PublicOnlyRoute>
    ),
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <ProtectedAppShell />
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        path: 'brands',
        element: <BrandsPage />,
      },
      {
        path: 'campaigns',
        element: <CampaignsPage />,
      },
      {
        path: 'launcher',
        element: <LauncherPage />,
      },
      {
        path: 'history',
        element: <HistoryPage />,
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])
