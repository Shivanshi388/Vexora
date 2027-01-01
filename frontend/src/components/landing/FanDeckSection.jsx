import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

import realCncAction from '../../assets/real-cnc-action.jpg';
import realLathe from '../../assets/real-lathe.jpg';
import realMilling from '../../assets/real-milling.jpg';
import realWelder from '../../assets/real-welder.jpg';
import realEngineers from '../../assets/real-engineers.jpg';

const DECK_CARDS = [
  {
    id: 'lathe',
    tag: 'CNC Turning',
    title: 'Active Turning Shops',
    desc: 'Connect open lathe capacity directly with buyers who need turned metal batches.',
    image: realLathe,
    to: '/factory',
  },
  {
    id: 'milling',
    tag: 'Precision Milling',
    title: 'Multi-Axis Tooling',
    desc: 'Match component geometry, materials, and tolerances to qualified machining units.',
    image: realMilling,
    to: '/business/orders/new',
  },
  {
    id: 'cnc-action',
    tag: 'Live Production',
    title: 'Split Across Partners',
    desc: 'Divide larger production runs across multiple factories so deadlines stay realistic.',
    image: realCncAction,
    to: '/production',
  },
  {
    id: 'engineers',
    tag: 'Coordination',
    title: 'Teams Stay Aligned',
    desc: 'Buyers and plant managers track order milestones, specs, and handoffs together.',
    image: realEngineers,
    to: '/business',
  },
  {
    id: 'welder',
    tag: 'Fabrication',
    title: 'Welding & Sheet Work',
    desc: 'Discover nearby fabrication workshops with open floor space for urgent jobs.',
    image: realWelder,
    to: '/business/orders/new',
  },
];

export default function FanDeckSection() {
  const [activeIdx, setActiveIdx] = useState(2);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [ref, visible] = useScrollReveal();

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const activeCard = DECK_CARDS[activeIdx];
  const prev = () => setActiveIdx((i) => (i - 1 + DECK_CARDS.length) % DECK_CARDS.length);
  const next = () => setActiveIdx((i) => (i + 1) % DECK_CARDS.length);

  return (
    <section
      id="network"
      ref={ref}
      className={`max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24 reveal ${
        visible ? 'is-visible' : ''
      }`}
    >
      <div className="text-center max-w-2xl mx-auto mb-14 relative">
        <p className="text-[11px] uppercase tracking-[0.2em] text-vx-bronze font-semibold mb-3">
          Connected Network
        </p>
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-vx-ink leading-[1.08] tracking-tight">
          Real machines,{' '}
          <span className="italic font-normal text-vx-bronze">shared smartly.</span>
        </h2>

        <span className="hidden md:inline-flex items-center rounded-full bg-vx-surface border border-vx-bronze/40 text-vx-brass px-4 py-1.5 text-[11px] font-medium shadow-editorial absolute -left-8 -bottom-7 animate-float-slow">
          Turning &amp; Milling
          <span className="absolute -bottom-1 right-4 h-2.5 w-2.5 bg-vx-surface border-r border-b border-vx-bronze/40 rotate-45" />
        </span>
        <span className="hidden md:inline-flex items-center rounded-full bg-vx-bronze text-vx-espresso px-4 py-1.5 text-[11px] font-semibold shadow-editorial absolute -right-6 -bottom-5 animate-float-alt">
          Fabrication
          <span className="absolute -bottom-1 left-4 h-2.5 w-2.5 bg-vx-bronze rotate-45" />
        </span>
      </div>

      {/* Interactive Overlapping Fanned Card Deck */}
      <div
        className="relative h-[300px] sm:h-[360px] flex items-center justify-center select-none"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {DECK_CARDS.map((card, idx) => {
          const offset = idx - activeIdx;
          const absOffset = Math.abs(offset);
          const spreadX = isHovered ? offset * 150 : offset * 108;
          const mobileSpread = isHovered ? offset * 85 : offset * 62;
          const rotate = offset * (isHovered ? 5.5 : 7.5);
          const translateY = absOffset * (isHovered ? 12 : 18);
          const scale = offset === 0 ? 1.08 : Math.max(0.82, 1 - absOffset * 0.08);
          const zIndex = 30 - absOffset * 5;
          const opacity = absOffset > 2 ? 0 : 1 - absOffset * 0.12;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              style={{
                transform: `translate3d(${isMobile ? mobileSpread : spreadX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                zIndex,
                opacity,
                transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease, box-shadow 0.4s ease',
              }}
              className={`absolute w-[185px] sm:w-[245px] lg:w-[265px] aspect-[4/4.3] rounded-2xl overflow-hidden border-2 bg-vx-espresso text-left group ${
                offset === 0
                  ? 'border-vx-bronze shadow-[0_30px_70px_-18px_rgba(0,0,0,0.75)]'
                  : 'border-vx-border shadow-[0_20px_42px_-16px_rgba(0,0,0,0.58)]'
              }`}
            >
              <img
                src={card.image}
                alt={card.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                <span className="inline-block rounded-full bg-vx-bronze/90 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.06em] uppercase mb-1.5">
                  {card.tag}
                </span>
                <p className="font-display text-sm sm:text-base font-semibold leading-snug">
                  {card.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="max-w-xl mx-auto mt-10 text-center">
        <div key={activeCard.id} className="animate-fade-up">
          <p className="text-sm sm:text-[15px] text-vx-muted leading-relaxed">
            {activeCard.desc}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous card"
            className="h-10 w-10 rounded-full border border-vx-border bg-vx-surface flex items-center justify-center text-vx-ink hover:border-vx-bronze hover:bg-vx-bronze hover:text-vx-espresso transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <Link to={activeCard.to} className="btn-espresso py-2.5 px-6 text-xs">
            Explore {activeCard.tag}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={next}
            aria-label="Next card"
            className="h-10 w-10 rounded-full border border-vx-border bg-vx-surface flex items-center justify-center text-vx-ink hover:border-vx-bronze hover:bg-vx-bronze hover:text-vx-espresso transition-all duration-200"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
