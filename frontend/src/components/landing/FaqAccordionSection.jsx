import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const FAQ_DATA = {
  General: [
    {
      q: 'What is VEXORA, exactly?',
      a: 'VEXORA is a collaborative manufacturing network that matches businesses with verified partner factories holding unused machine capacity.',
    },
    {
      q: 'Is the data shown in this prototype live?',
      a: 'No. Sample factory availability, prices, and the 5,000-unit split are illustrative demo figures so teams and judges can inspect the full workflow cleanly.',
    },
    {
      q: 'Can VEXORA connect directly to our FastAPI backend?',
      a: 'Yes. The frontend API layer reads VITE_API_BASE_URL and automatically switches from sample data to live FastAPI responses when online.',
    },
  ],
  Buyers: [
    {
      q: 'How do I create a manufacturing order?',
      a: 'Open the Business Dashboard, select New Order, enter material, quantity, and deadline, or attach a PDF/DXF/STEP drawing to extract specifications.',
    },
    {
      q: 'Can I compare multiple factories before booking?',
      a: 'Yes. Toggle any recommended factory card to compare match score, per-unit pricing, lead time, available units, and certifications side by side.',
    },
  ],
  Factories: [
    {
      q: 'How do factories list unused machine hours?',
      a: 'Inside the Factory Dashboard, register each CNC or fabrication unit with its weekly capacity and idle hours, then accept or decline matched RFQs.',
    },
    {
      q: 'What happens if a machine goes down mid-batch?',
      a: 'Mark the machine status as Breakdown. VEXORA immediately surfaces disruption alerts and recalculates a revised allocation across standby partners.',
    },
  ],
  Allocation: [
    {
      q: 'How does the order splitting model work?',
      a: 'Orders can be split across multiple qualified factories based on remaining capacity, machine compatibility, distance, cost, and deadline constraints.',
    },
    {
      q: 'How does recovery preserve the target deadline?',
      a: 'In the demo scenario, when Factory A reports a spindle fault, 1,200 remaining units shift to Factory B, Factory C, and standby Factory D within the 15-day window.',
    },
  ],
};

const CATEGORIES = Object.keys(FAQ_DATA);

export default function FaqAccordionSection() {
  const [category, setCategory] = useState('General');
  const [openIdx, setOpenIdx] = useState(0);
  const [ref, visible] = useScrollReveal();

  const items = FAQ_DATA[category];

  return (
    <section
      id="faq"
      ref={ref}
      className={`max-w-6xl mx-auto px-5 sm:px-8 py-20 lg:py-24 reveal ${
        visible ? 'is-visible' : ''
      }`}
    >
      <div className="text-center max-w-xl mx-auto mb-14">
        <span className="inline-block rounded-full bg-vx-surface border border-vx-border px-3.5 py-1 text-[10px] uppercase tracking-[0.18em] text-vx-brass font-semibold">
          FAQ
        </span>
        <h2 className="font-display text-3xl sm:text-5xl font-semibold text-vx-ink mt-4 tracking-tight">
          VEXORA, Explained
        </h2>
        <p className="text-sm text-vx-muted mt-3">
          Everything you need to know about matching, allocation, and breakdown recovery.
        </p>
      </div>

      {/* Split Category Rail + Animated Accordion (Ref 4) */}
      <div className="grid md:grid-cols-12 gap-10 items-start">
        <div className="md:col-span-3 flex flex-col justify-between md:min-h-[280px]">
          <nav className="border-l border-vx-border space-y-1">
            {CATEGORIES.map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setOpenIdx(0);
                  }}
                  className={`block w-full text-left pl-4 py-2 text-sm -ml-[1px] border-l-2 transition-all duration-200 ${
                    active
                      ? 'border-vx-bronze text-vx-ink font-semibold'
                      : 'border-transparent text-vx-muted hover:text-vx-ink'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </nav>

          <div className="mt-10 pt-6 md:pt-0">
            <p className="text-xs text-vx-muted mb-2.5">Ready to try it?</p>
            <Link
              to="/business"
              className="inline-flex items-center justify-center rounded-md bg-vx-sand border border-vx-border px-4 py-2 text-[11px] uppercase tracking-[0.1em] font-medium text-vx-ink hover:bg-vx-bronze hover:text-vx-espresso hover:border-vx-espresso transition-colors"
            >
              Open Live Demo
            </Link>
          </div>
        </div>

        <div className="md:col-span-9 divide-y divide-vx-border border-y border-vx-border">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className={`transition-colors duration-300 ${
                  isOpen ? 'bg-vx-card rounded-xl my-1.5 border border-vx-bronze/35 px-5' : 'px-3'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm sm:text-[15px] font-medium text-vx-ink">
                    {item.q}
                  </span>
                  <span className="shrink-0 text-vx-ink/70 transition-transform duration-300">
                    {isOpen ? (
                      <Minus className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </span>
                </button>

                <div className="accordion-content" data-open={isOpen}>
                  <div className="accordion-inner">
                    <p className="pb-5 text-sm text-vx-muted leading-relaxed pr-8">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
