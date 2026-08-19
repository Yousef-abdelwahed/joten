// Give the service worker access to Firebase Messaging.
// Note that you can only use Firebase Messaging here. Other Firebase libraries
// are not available in the service worker.
importScripts('https://www.gstatic.com/firebasejs/12.15.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/12.15.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
firebase.initializeApp({
  apiKey: "AIzaSyB1wvHlEQ1MawQdu4Hk2bADe08rPBwDy4Y",
  authDomain: "sharakuh-alasbagh.firebaseapp.com",
  projectId: "sharakuh-alasbagh",
  storageBucket: "sharakuh-alasbagh.firebasestorage.app",
  messagingSenderId: "1074444586554",
  appId: "1:1074444586554:web:734507138355e492fc6f03",
  measurementId: "G-XCKT7CL6VP"
  });

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log(
      '[firebase-messaging-sw.js] Received background message ',
      payload
    );
    // Customize notification here
    const notificationTitle = payload.notification?.title || 'New notification';
    const notificationOptions = {
      body: payload.notification?.body || '',
      icon: '/Logo.svg'
    };
  
    self.registration.showNotification(notificationTitle, notificationOptions);
  });

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(self.location.origin));
  });
