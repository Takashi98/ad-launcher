import { BrandProvider } from '../app/brand-context.jsx'
import { CampaignProvider } from '../app/campaign-context.jsx'
import { AdSetProvider } from '../app/adset-context.jsx'
import { LauncherFormProvider } from '../app/launcher-form-context.jsx'
import AppShell from './AppShell.jsx'

function ProtectedAppShell() {
  return (
    <BrandProvider>
      <CampaignProvider>
        <AdSetProvider>
          <LauncherFormProvider>
            <AppShell />
          </LauncherFormProvider>
        </AdSetProvider>
      </CampaignProvider>
    </BrandProvider>
  )
}

export default ProtectedAppShell
