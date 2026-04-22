import { RouterProvider } from 'react-router-dom'
import { BrandProvider } from './app/brand-context.jsx'
import { CampaignProvider } from './app/campaign-context.jsx'
import { AdSetProvider } from './app/adset-context.jsx'
import { LauncherFormProvider } from './app/launcher-form-context.jsx'
import { appRouter } from './app/router.jsx'

function App() {
  return (
    <BrandProvider>
      <CampaignProvider>
        <AdSetProvider>
          <LauncherFormProvider>
            <RouterProvider router={appRouter} />
          </LauncherFormProvider>
        </AdSetProvider>
      </CampaignProvider>
    </BrandProvider>
  )
}

export default App
