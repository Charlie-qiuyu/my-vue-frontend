import { useUserStore } from '@/stores/user'

export function usePermission() {
  const userStore = useUserStore()

  function hasPermission(permission) {
    return userStore.hasPermission(permission)
  }

  function hasRole(role) {
    return userStore.role === role || userStore.role === 'ADMIN'
  }

  function hasAnyRole(roles) {
    if (!roles || roles.length === 0) return true
    return roles.includes(userStore.role) || userStore.role === 'ADMIN'
  }

  function isAdmin() {
    return userStore.role === 'ADMIN'
  }

  function isHR() {
    return userStore.role === 'HR'
  }

  function isManager() {
    return userStore.role === 'MANAGER'
  }

  function isEmployee() {
    return userStore.role === 'EMPLOYEE'
  }

  return {
    hasPermission,
    hasRole,
    hasAnyRole,
    isAdmin,
    isHR,
    isManager,
    isEmployee
  }
}