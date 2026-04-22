export const navigationItems = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    description: 'Campaign health, launch visibility, and operator context start here.',
  },
  {
    to: '/brands',
    label: 'Brands',
    description: 'Brand selection and account context will live here before any ad work begins.',
  },
  {
    to: '/campaigns',
    label: 'Campaigns',
    description: 'Active campaign discovery and read-only performance review will be managed here.',
  },
  {
    to: '/launcher',
    label: 'Launcher',
    description: 'Ad set selection, assets, copy, and launch safeguards will be assembled here.',
  },
  {
    to: '/history',
    label: 'History',
    description: 'Launch logs, statuses, and operator audit trails will be surfaced here.',
  },
]

export function getActiveNavigationItem(pathname) {
  return (
    navigationItems.find(
      (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
    ) ?? navigationItems[0]
  )
}
