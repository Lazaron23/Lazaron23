import React from 'react';
import { WATCHES } from '../data/watches';

const CRAFT_CHAPTERS = [
  {
    index: '01.',
    title: 'Hand-Beveled Bridges & Anglage',
    body: 'Each solid-gold and German-silver bridge undergoes fourteen hours of hand beveling using boxwood pegs and diamond paste until every interior angle catches light cleanly.',
  },
  {
    index: '02.',
    title: 'Free-Sprung Titanium Tourbillon',
    body: 'Our 0.29-gram tourbillon carriage eliminates positional gravity errors across vertical and horizontal wrist orientations, paired with a variable-inertia balance wheel.',
  },
  {
    index: '03.',
    title: 'Six-Position Chronometric Regulation',
    body: 'Before casing, every calibre completes a 21-day thermal and positional observatory trial in Geneva, regulated to -1 / +2 seconds per day.',
  },
];

export const CraftsmanshipSection: React.FC = () => {
  return (
    <section id="craftsmanship" className="bg-[#ECEFF5] py-20 lg:py-24 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        {/* Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 min-h-[320px] shadow-sm">
            <img
              src="/src/assets/images/craft_watchmaker_atelier_1796831265857.jpg"
              alt="Master watchmaker assembling rose gold movement bridges with brass tweezers"
              className="w-full h-full lg:h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs tracking-[0.18em] text-[#174B87] font-semibold">
              Savoir-Faire · Rue du Rhône
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold text-[#0F141D] text-balance">
              Three Hundred Components, Finished by Hand.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              Where industrial watchmaking stops at stamped plates, Maison Vaucluse begins. Even surfaces hidden beneath the dial receive circular perlage and black-polished screw heads.
            </p>

            <div className="mt-8 space-y-6 border-t border-slate-200 pt-7">
              {CRAFT_CHAPTERS.map((chapter) => (
                <div key={chapter.index} className="space-y-1.5">
                  <h3 className="text-lg font-semibold text-[#0F141D]">
                    <span className="font-mono-tabular text-[#B57414] mr-2">
                      {chapter.index}
                    </span>
                    {chapter.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{chapter.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Clean Tabular Calibre Specifications Ledger */}
        <div className="mt-16 pt-12 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#174B87] font-semibold">
                In-House Manufacture Movements
              </p>
              <h3 className="mt-1.5 text-2xl sm:text-3xl font-semibold text-[#0F141D]">
                Calibre Specifications Comparison
              </h3>
            </div>
            <p className="text-xs text-slate-500 font-mono-tabular">
              All calibres regulated in Geneva · 8-Year Guarantee
            </p>
          </div>

          <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl shadow-xs">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs text-slate-600">
                  <th className="py-3.5 px-5 font-semibold">Timepiece</th>
                  <th className="py-3.5 px-5 font-semibold">Calibre</th>
                  <th className="py-3.5 px-5 font-semibold">Frequency</th>
                  <th className="py-3.5 px-5 font-semibold">Power Reserve</th>
                  <th className="py-3.5 px-5 font-semibold">Components</th>
                  <th className="py-3.5 px-5 font-semibold">Water Resistance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {WATCHES.map((w) => (
                  <tr key={w.id} className="hover:bg-[#F6F7FA] transition-colors">
                    <td className="py-4 px-5 font-medium text-[#0F141D]">{w.name}</td>
                    <td className="py-4 px-5 font-mono-tabular text-slate-700">{w.calibre}</td>
                    <td className="py-4 px-5 font-mono-tabular text-slate-700">{w.frequency}</td>
                    <td className="py-4 px-5 font-mono-tabular text-slate-700">{w.powerReserve}</td>
                    <td className="py-4 px-5 font-mono-tabular text-slate-700">
                      {w.componentsCount}
                    </td>
                    <td className="py-4 px-5 font-mono-tabular text-slate-700">
                      {w.waterResistance}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
