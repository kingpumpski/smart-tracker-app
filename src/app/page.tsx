import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  ChevronRight,
  Clock3,
  Globe2,
  Headphones,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Warehouse,
} from "lucide-react";

const benefits = [
  {
    icon: MapPin,
    title: "Every milestone, visible",
    description:
      "Follow your package from warehouse check-in to your doorstep, with clear updates along the way.",
  },
  {
    icon: Warehouse,
    title: "A smoother warehouse journey",
    description:
      "Keep your shipment details and repacking requests together in one place, ready whenever you need them.",
  },
  {
    icon: ShieldCheck,
    title: "Your shipments stay yours",
    description:
      "Private account access helps keep your package information and shipment activity secure.",
  },
];

const steps = [
  ["01", "Shop globally", "Send your purchase to your P.O.G warehouse address."],
  ["02", "Track with ease", "See when your package is received and prepared to ship."],
  ["03", "Receive with confidence", "Follow its journey until it arrives at your door."],
];

export default function Home() {
  return (
    <main className="marketing-page">
      <header className="marketing-header">
        <Link className="brand-lockup" href="/" aria-label="P.O.G Logistics home">
          <span className="brand-symbol" aria-hidden="true">
            <Box size={23} strokeWidth={2.2} />
          </span>
          <span className="brand-copy">
            <strong>P.O.G LOGISTICS</strong>
            <span>Quality is our hallmark</span>
          </span>
        </Link>
        <nav className="marketing-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#why-pog">Why P.O.G</a>
        </nav>
        <div className="header-actions">
          <Link className="text-link" href="/auth">Sign in</Link>
          <Link className="button button-small button-dark" href="/auth?mode=register">
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-photo" aria-hidden="true" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-content">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-dot" />
            INTERNATIONAL SHIPPING, MADE CLEAR
          </div>
          <h1>Your world,<br />closer than ever.</h1>
          <p className="hero-description">
            From the moment your package reaches us to the day it reaches you,
            follow every step with confidence.
          </p>
          <div className="hero-actions">
            <Link className="button button-accent" href="/auth?mode=register">
              Start tracking <ArrowRight size={18} />
            </Link>
            <a className="hero-secondary-link" href="#how-it-works">
              See how it works <ArrowDownRight size={17} />
            </a>
          </div>
          <div className="hero-assurance">
            <span className="assurance-icon"><ShieldCheck size={17} /></span>
            <span>Personal, secure shipment tracking</span>
          </div>
        </div>
        <div className="hero-note">
          <span className="hero-note-icon"><Globe2 size={18} /></span>
          <span><strong>Across the miles</strong><small>Closer to what matters</small></span>
          <ArrowUpRight size={17} className="hero-note-arrow" />
        </div>
        <div className="hero-scroll" aria-hidden="true"><span /> Scroll to explore</div>
      </section>

      <section className="trust-strip" aria-label="Service highlights">
        <div><span className="trust-icon"><PackageCheck size={18} /></span><span>Shipment visibility, at every step</span></div>
        <span className="trust-divider" />
        <div><span className="trust-icon"><Clock3 size={18} /></span><span>Updates when you need them</span></div>
        <span className="trust-divider" />
        <div><span className="trust-icon"><Headphones size={18} /></span><span>Support that’s here to help</span></div>
      </section>

      <section className="benefits-section page-section" id="why-pog">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> THE P.O.G DIFFERENCE</div>
            <h2>Shipping that feels<br className="desktop-break" /> a little more <span>personal.</span></h2>
          </div>
          <p>International shipping has enough moving parts. We bring your package journey into one simple, dependable place.</p>
        </div>
        <div className="benefit-grid">
          {benefits.map(({ icon: Icon, title, description }, index) => (
            <article className="benefit-card" key={title}>
              <div className="benefit-topline"><span className="benefit-icon"><Icon size={21} /></span><span className="benefit-number">0{index + 1}</span></div>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="benefit-link">Made for your peace of mind <ChevronRight size={15} /></span>
            </article>
          ))}
        </div>
      </section>

      <section className="journey-section" id="how-it-works">
        <div className="journey-photo" aria-hidden="true" />
        <div className="journey-content">
          <div className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> A JOURNEY YOU CAN FOLLOW</div>
          <h2>From “order placed”<br />to “right at home.”</h2>
          <p>One account keeps your package details, shipment progress and repacking requests close at hand.</p>
          <div className="journey-steps">
            {steps.map(([number, title, description]) => (
              <div className="journey-step" key={number}>
                <span className="step-number">{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
                <Check size={17} className="step-check" />
              </div>
            ))}
          </div>
          <Link className="button button-accent" href="/auth?mode=register">
            Create your account <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="cta-section page-section">
        <div className="cta-card">
          <div className="cta-orbit cta-orbit-one" aria-hidden="true" />
          <div className="cta-orbit cta-orbit-two" aria-hidden="true" />
          <div className="cta-icon"><Sparkles size={22} /></div>
          <div className="cta-copy">
            <span className="eyebrow eyebrow-light">YOUR NEXT DELIVERY STARTS HERE</span>
            <h2>Let’s bring it closer.</h2>
            <p>Create an account to start following your shipments.</p>
          </div>
          <Link className="button button-accent cta-button" href="/auth?mode=register">
            Get started <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="marketing-footer">
        <Link className="brand-lockup" href="/" aria-label="P.O.G Logistics home">
          <span className="brand-symbol"><Box size={21} /></span>
          <span className="brand-copy"><strong>P.O.G LOGISTICS</strong><span>Quality is our hallmark</span></span>
        </Link>
        <p>Moving what matters, closer to you.</p>
        <div><span>© {new Date().getFullYear()} P.O.G Logistics</span><Link href="/auth">Customer sign in <ArrowRight size={14} /></Link></div>
      </footer>
    </main>
  );
}
