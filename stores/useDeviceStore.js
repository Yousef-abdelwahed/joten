import { defineStore } from 'pinia'

export const useDeviceStore = defineStore('device', {
  state: () => ({
    device_id: '',
    device_type: '',
  }),

  actions: {
    async getDeviceIP() {
      const res = await fetch('https://api.ipify.org?format=json')
      const data = await res.json()
      return data.ip
    },

    getDeviceType() {
        const ua = navigator.userAgent.toLowerCase()
      
        if (/android/.test(ua)) return 'android'
        if (/iphone|ipad|ipod/.test(ua)) return 'ios'
        if (/windows|macintosh|linux/.test(ua)) return 'web'
      
        return 'web'
      },      

    async fetchDeviceDetails() {
      const { getBrowserToken } = useFirebaseNotifications()
      const notificationToken = await getBrowserToken().catch(() => null)
      this.device_id = notificationToken || await this.getDeviceIP().catch(() => 'web')
      this.device_type = this.getDeviceType()
      return {
        device_id: this.device_id,
        device_type: this.device_type,
      }
    },

    async enableBrowserNotifications() {
      const { getBrowserToken } = useFirebaseNotifications()
      const notificationToken = await getBrowserToken({ askPermission: true }).catch(() => null)

      if (notificationToken) {
        this.device_id = notificationToken
      } else if (!this.device_id) {
        this.device_id = await this.getDeviceIP().catch(() => 'web')
      }

      this.device_type = this.getDeviceType()
      return {
        device_id: this.device_id,
        device_type: this.device_type,
        notificationToken,
      }
    },
  },
})
