import type { FirebaseApp } from "firebase/app";
import type { Messaging, MessagePayload } from "firebase/messaging";
import { dispatchOrderNotificationRefresh } from "~/composables/useOrderNotificationRefresh";

let firebaseApp: FirebaseApp | null = null;
let firebaseMessaging: Messaging | null = null;
let supportPromise: Promise<boolean> | null = null;
let foregroundListenerStarted = false;

const getFirebaseConfig = () => {
  const config = useRuntimeConfig();
  const publicConfig = config.public;

  return {
    apiKey: publicConfig.firebaseApiKey,
    authDomain: publicConfig.firebaseAuthDomain,
    projectId: publicConfig.firebaseProjectId,
    storageBucket: publicConfig.firebaseStorageBucket,
    messagingSenderId: publicConfig.firebaseMessagingSenderId,
    appId: publicConfig.firebaseAppId,
    measurementId: publicConfig.firebaseMeasurementId,
  };
};

const hasFirebaseConfig = () => {
  const config = getFirebaseConfig();
  return Boolean(
    config.apiKey &&
      config.projectId &&
      config.messagingSenderId &&
      config.appId,
  );
};

const getNotificationTitle = (payload: MessagePayload) =>
  payload.notification?.title ||
  payload.data?.title ||
  payload.data?.name ||
  "New notification";

const getNotificationBody = (payload: MessagePayload) =>
  payload.notification?.body ||
  payload.data?.body ||
  payload.data?.message ||
  payload.data?.desc ||
  "";

export const useFirebaseNotifications = () => {
  const getSupport = () => {
    if (!import.meta.client) return Promise.resolve(false);
    supportPromise ||= import("firebase/messaging").then(({ isSupported }) =>
      isSupported().catch(() => false),
    );
    return supportPromise;
  };

  const initMessaging = async () => {
    if (!import.meta.client) return null;
    if (!(await getSupport())) return null;
    if (!hasFirebaseConfig()) return null;

    const [{ initializeApp, getApps }, { getMessaging }] = await Promise.all([
      import("firebase/app"),
      import("firebase/messaging"),
    ]);

    firebaseApp ||= getApps()[0] || initializeApp(getFirebaseConfig());
    firebaseMessaging ||= getMessaging(firebaseApp);
    return firebaseMessaging;
  };

  const registerServiceWorker = async () => {
    if (!import.meta.client || !("serviceWorker" in navigator)) return null;

    return navigator.serviceWorker.register("/firebase-messaging-sw.js");
  };

  const requestPermission = async () => {
    if (!import.meta.client || !("Notification" in window)) return "unsupported";

    if (Notification.permission === "granted") return "granted";
    if (Notification.permission === "denied") return "denied";

    return Notification.requestPermission();
  };

  const getBrowserToken = async ({ askPermission = false } = {}) => {
    if (!import.meta.client) return null;

    const permission = askPermission
      ? await requestPermission()
      : "Notification" in window
        ? Notification.permission
        : "unsupported";

    if (permission !== "granted") return null;

    const messaging = await initMessaging();
    if (!messaging) return null;

    const config = useRuntimeConfig();
    const registration = await registerServiceWorker();
    const { getToken } = await import("firebase/messaging");
    const token = await getToken(messaging, {
      vapidKey: config.public.firebaseVapidKey,
      serviceWorkerRegistration: registration || undefined,
    });

    return token || null;
  };

  const startForegroundListener = async () => {
    if (foregroundListenerStarted) return;

    const messaging = await initMessaging();
    if (!messaging) return;

    foregroundListenerStarted = true;
    const { onMessage } = await import("firebase/messaging");
    const { customToast } = toastMsg();
    const authStore = useAuthStore();
    const langCookie = useCookie("lang");

    onMessage(messaging, (payload) => {
      dispatchOrderNotificationRefresh(payload.data || {});
      authStore.updateNotificationCount++;

      const activeLocale =
        getPathLocale(window.location.pathname) || langCookie.value || "ar";
      const toastBody =
        activeLocale === "en"
          ? payload.data?.body_en
          : payload.data?.body_ar;

      if (toastBody) {
        customToast(String(toastBody), "info");
      }

      if (!("Notification" in window) || Notification.permission !== "granted") {
        return;
      }

      const title = getNotificationTitle(payload);
      const body = getNotificationBody(payload);

      new Notification(title, {
        body,
        icon: "/Logo.svg",
        data: payload.data || {},
      });
    });
  };

  return {
    getBrowserToken,
    getSupport,
    requestPermission,
    startForegroundListener,
  };
};
