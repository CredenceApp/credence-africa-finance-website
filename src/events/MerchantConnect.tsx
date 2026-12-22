import { useEffect, useRef, useState, type FormEvent } from "react"
import logo from "../assets/credence-logo.png"
import Turnstile from "../components/Turnstile"

const apiBase = (import.meta.env.VITE_PUBLIC_API_URL || "https://credence-backend-0fqz.onrender.com").replace(/\/+$/, "")
const registrationEndpoint = apiBase + "/api/v1/events/merchant-connect-2027/registrations"
const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY ||
  (import.meta.env.DEV ? "1x00000000000000000000AA" : "0x4AAAAAAFinhYg3XDn1_kZI")

const sessionTopics = [
  "What Credence learned from financing trades in 2026",
  "2027 financing options and how to apply",
  "Merchant onboarding, required documents and common delays",
  "Live Q&A with Trade Desk and Compliance",
]

const fieldClass = "event-field"

function RegistrationForm() {
  const [token, setToken] = useState("")
  const [verificationFailed, setVerificationFailed] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [status, setStatus] = useState<"idle" | "sending" | "submitted">("idle")
  const [error, setError] = useState("")
  const confirmationRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (status === "submitted") confirmationRef.current?.focus()
  }, [status])

  function restartVerification() {
    setToken("")
    setVerificationFailed(false)
    setResetKey((value) => value + 1)
  }

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || status !== "idle") return

    const data = new FormData(event.currentTarget)
    setStatus("sending")
    setError("")
    try {
      const response = await fetch(registrationEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          fullName: data.get("fullName"),
          email: data.get("email"),
          company: data.get("company"),
          attendeeType: data.get("attendeeType"),
          question: data.get("question"),
          website: data.get("website") || "",
          turnstileToken: token,
        }),
        signal: AbortSignal.timeout(15000),
      })

      if (response.ok) {
        setStatus("submitted")
        return
      }

      if (response.status === 400) {
        setError("We couldn’t verify the submission. Check your details and try again.")
      } else if (response.status === 429) {
        setError("Too many attempts. Please wait a few minutes before trying again.")
      } else {
        setError("We couldn’t save your registration. Please try again.")
      }
    } catch {
      setError("We couldn’t reach the registration service. Check your connection and try again.")
    }
    restartVerification()
    setStatus("idle")
  }

  if (status === "submitted") {
    return (
      <div className="event-confirmation">
        <h2 ref={confirmationRef} tabIndex={-1} className="confirmation-heading">
          Registration received
        </h2>
        <p className="event-copy">
          Thank you for registering for Merchant Connect 2027. The Trade Desk will use the email you provided for event updates.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submitRegistration} aria-busy={status === "sending"} aria-labelledby="registration-heading">
      <h2 id="registration-heading" className="event-section-title">
        Register for the event
      </h2>
      <fieldset disabled={status === "sending"} className="event-fieldset">
        <div className="event-honeypot" aria-hidden="true">
          <label>
            Leave this field blank
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <div className="event-fields">
          <label className="event-label">
            Full name
            <input className={fieldClass} name="fullName" autoComplete="name" maxLength={100} required />
          </label>
          <label className="event-label">
            Work email
            <input className={fieldClass} name="email" type="email" autoComplete="email" maxLength={254} required />
          </label>
          <label className="event-label">
            Company or organisation
            <input className={fieldClass} name="company" autoComplete="organization" maxLength={150} required />
          </label>
          <label className="event-label">
            I’m attending as
            <select className={fieldClass} name="attendeeType" defaultValue="" required>
              <option value="" disabled>Select an option</option>
              <option value="EXISTING_MERCHANT">Existing Credence merchant</option>
              <option value="PROSPECTIVE_MERCHANT">Prospective merchant</option>
              <option value="TRADE_PARTNER">Trade partner</option>
              <option value="OTHER">Other attendee</option>
            </select>
          </label>
        </div>
        <label className="event-label">
          Question for the speakers <span className="event-optional">(optional)</span>
          <textarea name="question" className={fieldClass} rows={3} maxLength={600} />
        </label>
      </fieldset>

      <p className="event-note">
        We’ll use your details to manage your registration and share event updates. <a href="mailto:compliance@credenceapp.co">Privacy questions</a>
      </p>
      <div className="event-verification">
        <Turnstile
          action="merchant_connect_2027"
          siteKey={turnstileSiteKey}
          resetKey={resetKey}
          onToken={(value) => {
            setToken(value)
            if (value) setVerificationFailed(false)
          }}
          onError={() => setVerificationFailed(true)}
        />
        {verificationFailed && (
          <p role="status" className="event-note">
            The security check didn’t load.{" "}
            <button type="button" onClick={restartVerification} className="event-retry">Retry the check</button>
          </p>
        )}
        {!token && !verificationFailed && <p role="status" className="event-note">Completing the security check…</p>}
      </div>
      {error && <p role="alert" className="event-error">{error}</p>}
      <button type="submit" disabled={!token || status === "sending"} className="event-button event-submit">
        {status === "sending" ? "Submitting…" : "Register my interest"}
      </button>
    </form>
  )
}

export default function MerchantConnect() {
  return (
    <>
      <header className="event-header">
        <nav className="event-wrap event-nav" aria-label="Primary">
          <a className="event-brand" href="/" aria-label="Credence home">
            <img src={logo} alt="" />
            <span>Credence</span>
          </a>
          <a className="event-home-link" href="/">Main website</a>
        </nav>
      </header>
      <main>
        <section className="event-hero" aria-labelledby="event-title">
          <div className="event-wrap">
            <p className="event-eyebrow">Virtual event</p>
            <h1 id="event-title">Credence Merchant Connect 2027</h1>
            <p className="event-theme">Reflecting on 2026. Unlocking trade opportunities in 2027.</p>
            <p className="event-date">
              Proposed date <strong>7 January 2027</strong> <span>(to be confirmed)</span>
            </p>
            <a className="event-button event-jump" href="#registration">Go to registration</a>
          </div>
        </section>
        <div className="event-wrap event-details">
          <section aria-labelledby="agenda-heading">
            <h2 id="agenda-heading" className="event-section-title">What we’ll cover</h2>
            <p className="event-copy">
              Join Credence’s Trade Desk and Compliance Desk for a practical session for merchants and trade partners.
            </p>
            <ul className="event-agenda">
              {sessionTopics.map((topic) => <li key={topic}>{topic}</li>)}
            </ul>
          </section>
          <section id="registration" className="event-registration" aria-label="Event registration">
            <RegistrationForm />
          </section>
        </div>
      </main>
      <footer className="event-footer">
        <div className="event-wrap">
          <span>Credence Charter Limited</span>
          <a href="/#contact">Contact Credence</a>
        </div>
      </footer>
    </>
  )
}
