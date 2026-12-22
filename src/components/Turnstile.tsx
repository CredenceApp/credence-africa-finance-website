import { useEffect, useRef } from "react"

type TurnstileApi = {
  ready: (callback: () => void) => void
  render: (container: HTMLElement, options: Record<string, unknown>) => string
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let scriptPromise: Promise<void> | null = null

const loadTurnstile = (): Promise<void> => {
  if (window.turnstile) return Promise.resolve()
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-credence-turnstile]')
    const script = existing ?? document.createElement("script")
    script.addEventListener("load", () => resolve(), { once: true })
    script.addEventListener("error", () => {
      script.remove()
      reject(new Error("Unable to load verification"))
    }, { once: true })
    if (!existing) {
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      script.defer = true
      script.dataset.credenceTurnstile = "true"
      document.head.appendChild(script)
    }
  }).catch((error: unknown) => {
    scriptPromise = null
    throw error
  })

  return scriptPromise
}

export default function Turnstile({
  siteKey,
  action,
  onToken,
  onError,
  resetKey,
}: {
  siteKey: string
  action: "contact_form" | "report_download" | "merchant_connect_2027"
  onToken: (token: string) => void
  onError?: () => void
  resetKey?: number
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(onToken)
  callbackRef.current = onToken
  const errorRef = useRef(onError)
  errorRef.current = onError

  useEffect(() => {
    if (!siteKey || !containerRef.current) return
    let cancelled = false
    let widgetId: string | undefined

    const verifyError = () => {
      if (cancelled) return
      callbackRef.current("")
      errorRef.current?.()
    }

    loadTurnstile()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return
        widgetId = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme: "light",
          size: containerRef.current.clientWidth < 300 ? "compact" : "flexible",
          appearance: "interaction-only",
          callback: (token: string) => callbackRef.current(token),
          "expired-callback": () => callbackRef.current(""),
          "error-callback": verifyError,
        })
      })
      .catch(verifyError)

    return () => {
      cancelled = true
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId)
    }
  }, [action, resetKey, siteKey])

  if (!siteKey) {
    return <p className="event-note">Verification is not configured. Please contact support.</p>
  }

  return <div ref={containerRef} aria-label="Bot verification" />
}
