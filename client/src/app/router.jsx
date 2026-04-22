import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import CampaignsPage from '../pages/CampaignsPage.jsx'
import BrandsPage from '../pages/BrandsPage.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import HistoryPage from '../pages/HistoryPage.jsx'
import LauncherPage from '../pages/LauncherPage.jsx'

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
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
        element: <Navigate to="/dashboard" replace />,
      },
    ],
  },
])
