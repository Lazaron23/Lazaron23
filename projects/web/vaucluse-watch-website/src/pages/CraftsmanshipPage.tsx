import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CraftsmanshipSection } from '../components/CraftsmanshipSection';

const CALIBRE_ARCHITECTURES = [
  {
    id: 'tourbillon',
    label: 'Tourbillon & Skeleton',
    calibre: 'Calibre V-01 / V-02',
    specs: '28,800 vph (4 Hz) · 72–76h Power Reserve · 0.29g Titanium Cage',
    summary:
      'Manual-winding architecture featuring twin series-coupled mainspring barrels and a flying 60-second tourbillon suspended on ceramic ball bearings. Bridges are bevel-finished by hand in Geneva.',
  },
  {
    id: 'chronograph',
    label: '5 Hz Column-Wheel Chrono',
    calibre: 'Calibre V-41 / V-42',
    specs: '36,000 vph (5 Hz) · 68h Power Reserve · 8-Pillar Column Wheel',
    summary:
      'High-frequency chronograph movement calibrated to 1/10th-second resolution. Uses a horizontal friction-free clutch and crisp eight-pillar steel column wheel for instantaneous start-stop-reset.',
  },
  {
    id: 'instrument',
    label: 'Marine 300M & Flyer GMT',
    calibre: 'Calibre V-22 / V-24 / V-26',
    specs: '28,800 vph (4 Hz) · 70h Power Reserve · Silicon Escapement',
    summary:
      'Antimagnetic automatic calibres housed in grade-5 titanium, CuSn8 bronze, and 904L steel cases. Regulated in six positions to -1 / +2 seconds daily accuracy.',
  },
];

export const CraftsmanshipPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState(CALIBRE_ARCHITECTURES[0].id);
  const current =
    CALIBRE_ARCHITECTURES.find((c) => c.id === activeTab) ?? CALIBRE_ARCHITECTURES[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Interactive Calibre Architecture Selector Banner */}
      <section className="bg-[#0F141D] text-[#F8FAFC] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-xs tracking-[0.18em] text-[#E8AD38] font-medium">
            Geneva Manufacture Architecture
          </p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-semibold text-balance">
            In-House Calibres & Finishing
          </h1>

          <div className="mt-8 flex flex-wrap gap-2">
            {CALIBRE_ARCHITECTURES.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E8AD38] text-[#0F141D] font-semibold'
                      : 'bg-white/8 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-6 bg-[#161D29] border border-white/12 rounded-xl p-6 sm:p-8 max-w-3xl"
          >
            <p className="text-xs font-mono-tabular text-[#E8AD38]">{current.calibre}</p>
            <p className="mt-1 text-xs font-mono-tabular text-slate-400">{current.specs}</p>
            <p className="mt-4 text-sm sm:text-base text-slate-200 leading-relaxed">
              {current.summary}
            </p>
          </motion.div>
        </div>
      </section>

      <CraftsmanshipSection />
    </motion.div>
  );
};
