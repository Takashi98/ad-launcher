import { isAdminUser } from './authz.js'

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
  {
    to: '/admin/users',
    label: 'Admin users',
    description: 'Internal user roles, brand access, and active state are managed here.',
    requiresAdmin: true,
  },
  {
    to: '/admin/brands',
    label: 'Admin brands',
    description: 'Brand records and Meta ad account mappings are managed here.',
    requiresAdmin: true,
  },
  {
    to: '/admin/brand-diagnostics',
    label: 'Brand diagnostics',
    description:
      'Read-only inspection of Pages, Instagram accounts, and lead forms per brand.',
    requiresAdmin: true,
  },
]

export function getNavigationItemsForUser(user) {
  return navigationItems.filter(
    (item) => !item.requiresAdmin || isAdminUser(user),
  )
}

export function getActiveNavigationItem(pathname, user) {
  const availableNavigationItems = getNavigationItemsForUser(user)
  const matchedNavigationItem = navigationItems.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  )

  return (
    matchedNavigationItem ??
    availableNavigationItems[0] ??
    navigationItems[0]
  )
}
