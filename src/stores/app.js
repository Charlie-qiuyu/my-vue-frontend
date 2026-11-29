import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebar = ref({
    opened: localStorage.getItem('sidebarStatus') !== 'closed',
    withoutAnimation: false
  })
  
  const device = ref('desktop')

  const toggleSidebar = () => {
    sidebar.value.opened = !sidebar.value.opened
    sidebar.value.withoutAnimation = false
    if (sidebar.value.opened) {
      localStorage.setItem('sidebarStatus', 'opened')
    } else {
      localStorage.setItem('sidebarStatus', 'closed')
    }
  }

  const closeSidebar = () => {
    sidebar.value.opened = false
    sidebar.value.withoutAnimation = false
    localStorage.setItem('sidebarStatus', 'closed')
  }

  const toggleDevice = (val) => {
    device.value = val
  }

  return {
    sidebar,
    device,
    toggleSidebar,
    closeSidebar,
    toggleDevice
  }
})