import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { BoutiquesSection } from '../components/BoutiquesSection';

const CONCIERGE_FAQS = [
  {
    q: 'How does Maison Vaucluse keep tourbillon and chronograph prices under $10,000?',
    a: 'Every Vaucluse timepiece is sold directly from our Geneva manufacture and flagship salons without third-party wholesale markups, keeping our full range between $1,650 and $9,450.',
  },
  {
    q: 'What is covered under the 8-year Geneva Manufacture Warranty?',
    a: 'All mechanical defects, amplitude drift beyond observatory tolerances, and waterproof gasket integrity are covered for eight years from date of delivery.',
  },
  {
    q: 'How are orders shipped internationally?',
    a: 'All timepieces ship complimentary via insured armoured courier from Geneva, requiring recipient signature verification on arrival.',
  },
  {
    q: 'Can I request a custom strap length or caseback engraving?',
    a: 'Yes. Note your wrist circumference or engraving inscription during your private salon appointment or contact your preferred boutique directly.',
  },
];

export const BoutiquesPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <BoutiquesSection />

      {/* Collector Concierge FAQ */}
      <section className="bg-[#ECEFF5] py-16 lg:py-20 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-6">
          <p className="text-xs tracking-[0.18em] text-[#174B87] font-semibold">
            Client Concierge
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-[#0F141D]">
            Acquisition & Service Questions
          </h2>

          <div className="mt-8 space-y-3">
            {CONCIERGE_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-medium text-[#0F141D]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#174B87] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </motion.div>
  );
};
