import React from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, Box } from 'lucide-react';
import { CALIBRE_BENCHMARKS } from '../data/watches';
import { PageRoute } from './Header';

interface HeroSectionProps {
  onNavigate: (page: PageRoute) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  return (
    <section className="bg-[#0F141D] text-[#F8FAFC] overflow-hidden">
      {/* Split Hero Frame */}
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left Editorial Column */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 flex flex-col justify-center"
        >
          <p className="text-xs tracking-[0.2em] text-[#E8AD38] font-medium">
            Geneva Manufacture · Est. 1924
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.06] tracking-tight text-balance">
            Mechanical Poise, Sculpted in Gold and Time.
          </h1>
          <p className="mt-5 text-base text-slate-300 leading-relaxed max-w-md">
            Every Vaucluse calibre is regulated by hand in six positions inside our Rue du Rhône atelier—offered direct from Geneva between $1,650 and $9,450.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('collection')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#E8AD38] text-[#0F141D] rounded-md hover:bg-[#F3BF52] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <span>Explore 9 Models</span>
              <ArrowDownRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('atelier')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#F8FAFC] border border-white/25 rounded-md hover:border-[#E8AD38] hover:text-[#E8AD38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Box className="w-4 h-4" />
              <span>Open 3D Atelier</span>
            </button>
          </div>
        </motion.div>

        {/* Right Hero Photography */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 relative rounded-xl overflow-hidden border border-white/12 min-h-[300px] sm:min-h-[420px]"
        >
          <img
            src="/src/assets/images/hero_luxury_watch_1796831267224.jpg"
            alt="Vaucluse 18k rose gold skeleton tourbillon wristwatch on carved slate"
            className="w-full h-full lg:h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F141D]/85 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-100 font-mono-tabular">
            <span>Calibre V-01 Skeleton Tourbillon</span>
            <span className="text-[#E8AD38]">18k 5N Rose Gold · 40 mm</span>
          </div>
        </motion.div>
      </div>

      {/* Full-Width 4-Column Horological Specification Strip */}
      <div className="border-t border-white/10 bg-[#161D29]">
        <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {CALIBRE_BENCHMARKS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 + idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-1"
            >
              <p className="text-xs text-slate-400">{item.label}</p>
              <p className="text-xl sm:text-2xl font-semibold font-mono-tabular text-[#F8FAFC]">
                {item.value}
              </p>
              <p className="text-xs text-slate-400">{item.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
