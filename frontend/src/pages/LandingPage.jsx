import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import Logo from '../components/Logo';
import FanDeckSection from '../components/landing/FanDeckSection';
import InteractiveSplitShowcase from '../components/landing/InteractiveSplitShowcase';
import FaqAccordionSection from '../components/landing/FaqAccordionSection';

import realCncAction from '../assets/real-cnc-action.jpg';
import realLathe from '../assets/real-lathe.jpg';
import realMilling from '../assets/real-milling.jpg';
import realFactoryFloor from '../assets/real-factory-floor.jpg';
import realCncPanel from '../assets/real-cnc-panel.jpg';
import realWelder from '../assets/real-welder.jpg';
import realEngineers from '../assets/real-engineers.jpg';
import realInspector from '../assets/real-inspector.jpg';

const MARQUEE_CARDS = [
  { image: realCncAction, label: 'CNC Machining', to: '/business/orders/new', h: 'h-56 sm:h-64' },
  { image: realLathe, label: 'Metal Turning', to: '/factory', h: 'h-48 sm:h-56' },
  { image: realWelder, label: 'Fabrication', to: '/business/orders/new', h: 'h-60 sm:h-72' },
  { image: realFactoryFloor, label: 'Partner Floors', to: '/factory', h: 'h-52 sm:h-60' },
  { image: realEngineers, label: 'Coordination', to: '/business', h: 'h-56 sm:h-64' },
  { image: realMilling, label: 'Precision Milling', to: '/business/orders/new', h: 'h-48 sm:h-56' },
  { image: realCncPanel, label: 'Live Controls', to: '/production', h: 'h-60 sm:h-68' },
  { image: realInspector, label: 'Quality Check', to: '/business', h: 'h-52 sm:h-60' },
];

const PROCESS_CARDS = [
  {
    title: 'CNC Turning',
    detail: 'Shafts, housings, threaded parts',
    image: realLathe,
  },
  {
    title: 'CNC Milling',
    detail: 'Aluminium, steel, precision brackets',
    image: realMilling,
  },
  {
    title: 'Welding & Fabrication',
    detail: 'Frames, enclosures, structural steel',
    image: realWelder,
  },
  {
    title: 'Inspection & QA',
    detail: 'Floor verification and batch tracking',
    image: realInspector,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-vx-canvas text-vx-ink overflow-x-hidden">
      {/* Crisp Dark Glass Navigation */}
      <header className="sticky top-0 z-30 bg-vx-canvas/85 backdrop-blur-md border-b border-vx-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-6">
          <Link to="/">
            <Logo compact />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-vx-muted">
            <a href="#network" className="hover:text-vx-ink transition-colors">
              Network
            </a>
            <a href="#allocation" className="hover:text-vx-ink transition-colors">
              Allocation
            </a>
            <a href="#processes" className="hover:text-vx-ink transition-colors">
              Processes
            </a>
            <a href="#faq" className="hover:text-vx-ink transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden sm:inline-flex text-[13px] font-medium text-vx-ink hover:text-vx-brass transition-colors px-3 py-2"
            >
              Sign In
            </Link>
            <Link to="/register" className="btn-bronze py-2 px-5 text-xs">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* HERO — Warm Obsidian Editorial + Real Full-Color Filmstrip */}
      <section className="pt-14 sm:pt-20 pb-14 relative overflow-hidden">
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[340px] rounded-full bg-vx-bronze/14 blur-[110px]" />

        <div className="max-w-4xl mx-auto px-5 text-center relative animate-fade-up">
          <span className="inline-block rounded-full bg-vx-surface border border-vx-bronze/40 px-4 py-1 text-[11px] font-medium text-vx-brass tracking-[0.06em] mb-6">
            Collaborative Manufacturing Network
          </span>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-[66px] font-semibold leading-[1.06] tracking-tight text-vx-ink">
            Turn idle machines into{' '}
            <span className="relative inline-block italic font-normal text-vx-brass">
              active output.
              <svg
                viewBox="0 0 320 20"
                fill="none"
                className="w-full h-4 -mt-1.5 overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M4 13C88 2 224 3 316 12"
                  stroke="#DF8B4D"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className="animate-draw-stroke"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-5 max-w-xl mx-auto text-sm sm:text-[15px] text-vx-muted leading-relaxed">
            VEXORA connects businesses needing manufacturing work with partner factories that have the right machines and open capacity.
          </p>

          <svg
            viewBox="0 0 80 60"
            fill="none"
            className="hidden lg:block w-16 h-12 text-vx-bronze/70 absolute right-2 top-36 animate-float-slow"
            aria-hidden="true"
          >
            <path
              d="M6 6C38 8 58 24 62 52M62 52L52 44M62 52L70 43"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Full-Color Real Photography Marquee Strip */}
        <div className="marquee-wrapper mt-12 sm:mt-14 w-full overflow-hidden py-4">
          <div className="marquee-track items-center gap-4 sm:gap-5 px-2">
            {[...MARQUEE_CARDS, ...MARQUEE_CARDS].map((card, i) => (
              <Link
                key={`${card.label}-${i}`}
                to={card.to}
                className={`group relative shrink-0 w-44 sm:w-56 ${card.h} rounded-2xl overflow-hidden border border-vx-border bg-vx-espresso shadow-card transition-all duration-300 hover:-translate-y-2 hover:border-vx-bronze/70 hover:shadow-editorial`}
              >
                <img
                  src={card.image}
                  alt={card.label}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <span className="absolute bottom-3.5 left-3.5 text-xs font-medium text-vx-ink tracking-wide">
                  {card.label}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4 px-5">
          <Link to="/register" className="btn-bronze shadow-glow">
            Start a Request
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/production" className="btn-outline-dark">
            Explore Allocation
          </Link>
        </div>
      </section>

      {/* PAGE 2 — Interactive Fanned Card Deck */}
      <FanDeckSection />

      {/* PAGE 3 — Interactive Split Concept Demo */}
      <InteractiveSplitShowcase />

      {/* Core Manufacturing Processes */}
      <section id="processes" className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="flex items-end justify-between border-b border-vx-border pb-3 mb-7">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-vx-bronze font-semibold">
              Supported Work
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-vx-ink mt-1">
              Core manufacturing processes
            </h2>
          </div>
          <Link
            to="/business/orders/new"
            className="text-xs font-medium text-vx-ink hover:text-vx-brass inline-flex items-center gap-1 transition-colors"
          >
            Submit drawing
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROCESS_CARDS.map((item, idx) => (
            <Link
              key={item.title}
              to="/business/orders/new"
              className={`group bg-vx-surface border border-vx-border rounded-xl p-3 flex flex-col justify-between shadow-card card-lift animate-fade-up stagger-${
                idx + 1
              }`}
            >
              <div className="aspect-[4/3] rounded-lg overflow-hidden bg-vx-espresso mb-3.5">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover brightness-95 transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-end justify-between gap-3 px-1 pb-1">
                <div>
                  <h3 className="font-display text-lg font-semibold text-vx-ink">
                    {item.title}
                  </h3>
                  <p className="text-xs text-vx-muted mt-0.5">{item.detail}</p>
                </div>
                <span className="h-8 w-8 shrink-0 rounded-full bg-vx-bronze text-vx-espresso flex items-center justify-center transition-all duration-300 group-hover:bg-vx-brass group-hover:rotate-90">
                  <Plus className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PAGE 4 — Categorized Animated FAQ */}
      <FaqAccordionSection />

      {/* Clean Footer */}
      <footer className="border-t border-vx-border bg-vx-espresso">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <Logo compact />
            <p className="text-xs text-vx-muted mt-2 max-w-md">
              Turning idle factory capacity into productive opportunity.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-vx-muted">
            <Link to="/business" className="hover:text-vx-ink transition-colors">
              Business
            </Link>
            <Link to="/factory" className="hover:text-vx-ink transition-colors">
              Factory
            </Link>
            <Link to="/production" className="hover:text-vx-ink transition-colors">
              Production
            </Link>
            <Link to="/login" className="hover:text-vx-ink transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
