export default defineNuxtPlugin((nuxtApp) => {
  const { trackPageView } = useTracking()
  const router = useRouter()

  const GTM_ID = "GTM-PLW2G9RF"
  const META_PIXEL_ID = "1066579622596823"
  let isFirstNavigation = true

  const runWhenIdle = (callback: () => void) => {
    const run = () => {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(callback, { timeout: 2500 })
        return
      }

      window.setTimeout(callback, 1200)
    }

    if (document.readyState === "complete") {
      run()
      return
    }

    window.addEventListener("load", run, { once: true })
  }

  const appendScript = (src: string, id: string) => {
    if (document.getElementById(id)) return
    const script = document.createElement("script")
    script.id = id
    script.async = true
    script.src = src
    document.head.appendChild(script)
  }

  const loadGoogleTagManager = () => {
    const w = window as Window & { dataLayer?: Record<string, unknown>[] }
    w.dataLayer = w.dataLayer || []
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" })
    appendScript(
      `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`,
      "gtm-script",
    )
  }

  const loadMetaPixel = () => {
    const w = window as Window & {
      fbq?: (...args: unknown[]) => void
      _fbq?: (...args: unknown[]) => void
    }

    if (!w.fbq) {
      const fbq = function (...args: unknown[]) {
        ;(fbq as any).callMethod
          ? (fbq as any).callMethod.apply(fbq, args)
          : (fbq as any).queue.push(args)
      } as any

      fbq.push = fbq
      fbq.loaded = true
      fbq.version = "2.0"
      fbq.queue = []
      w.fbq = fbq
      w._fbq = fbq
    }

    appendScript("https://connect.facebook.net/en_US/fbevents.js", "meta-pixel")
    w.fbq("init", META_PIXEL_ID)
    w.fbq("track", "PageView")
  }

  if (process.client) {
    runWhenIdle(() => {
      loadGoogleTagManager()
      loadMetaPixel()
    })

    router.afterEach(() => {
      if (isFirstNavigation) {
        isFirstNavigation = false
        return
      }
      // SPA navigations only: browser PageView, no CAPI.
      setTimeout(() => {
        trackPageView()
      }, 0)
    })
  }

  nuxtApp.provide("tracking", useTracking())
})
