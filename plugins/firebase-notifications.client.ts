export default defineNuxtPlugin({
  name: "firebase-notifications",
  dependsOn: ["i18n"],
  async setup() {
    const { startForegroundListener, getBrowserToken } =
      useFirebaseNotifications();
    const authStore = useAuthStore();

    await startForegroundListener();

    const token = await getBrowserToken().catch(() => null);
    if (token) {
      authStore.notificationToken = token;
      authStore.device_id = token;
    }
  },
});
