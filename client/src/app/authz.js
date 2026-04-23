const roleLabels = {
  admin: 'Admin',
  operator: 'Operator',
  viewer: 'Viewer',
}

function getRoleValue(userOrRole) {
  if (typeof userOrRole === 'string') {
    return userOrRole
  }

  return userOrRole?.role ?? ''
}

export function normalizeUserRole(userOrRole) {
  const normalizedRole = String(getRoleValue(userOrRole) || '')
    .trim()
    .toLowerCase()

  if (normalizedRole === 'internal-admin') {
    return 'admin'
  }

  if (normalizedRole === 'internal-operator') {
    return 'operator'
  }

  if (normalizedRole === 'internal-viewer') {
    return 'viewer'
  }

  if (
    normalizedRole === 'admin' ||
    normalizedRole === 'operator' ||
    normalizedRole === 'viewer'
  ) {
    return normalizedRole
  }

  return 'viewer'
}

export function formatUserRoleLabel(userOrRole) {
  return roleLabels[normalizeUserRole(userOrRole)] ?? roleLabels.viewer
}

export function canUseLauncherActionsForUser(userOrRole) {
  const normalizedRole = normalizeUserRole(userOrRole)

  return normalizedRole === 'admin' || normalizedRole === 'operator'
}

export function isAdminUser(userOrRole) {
  return normalizeUserRole(userOrRole) === 'admin'
}

export function isViewerOnlyRole(userOrRole) {
  return normalizeUserRole(userOrRole) === 'viewer'
}
