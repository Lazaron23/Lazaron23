import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  BRACELET_MATERIALS,
  BRACELET_STYLES,
  BraceletMaterialId,
  BraceletStyleId,
  WatchFinishId,
  WatchModel,
} from '../data/watches';
import { WatchAtelier3D } from '../components/WatchAtelier3D';
import { formatWatchPrice } from '../components/WatchCard';

interface AtelierPageProps {
  activeWatch: WatchModel;
  activeFinishId: WatchFinishId;
  braceletStyle: BraceletStyleId;
  braceletMaterial: BraceletMaterialId;
  onSelectWatch: (watch: WatchModel) => void;
  onSelectFinish: (id: WatchFinishId) => void;
  onSelectBraceletStyle: (id: BraceletStyleId) => void;
  onSelectBraceletMaterial: (id: BraceletMaterialId) => void;
  onOpenWatch: (watch: WatchModel) => void;
}

export const AtelierPage: React.FC<AtelierPageProps> = ({
  activeWatch,
  activeFinishId,
  braceletStyle,
  braceletMaterial,
  onSelectWatch,
  onSelectFinish,
  onSelectBraceletStyle,
  onSelectBraceletMaterial,
  onOpenWatch,
}) => {
  const activeStyleInfo =
    BRACELET_STYLES.find((s) => s.id === braceletStyle) ?? BRACELET_STYLES[0];
  const activeMaterialInfo =
    BRACELET_MATERIALS.find((m) => m.id === braceletMaterial) ?? BRACELET_MATERIALS[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="bg-[#161B24] text-[#F8FAFC]"
    >
      <WatchAtelier3D
        activeWatch={activeWatch}
        activeFinishId={activeFinishId}
        braceletStyle={braceletStyle}
        braceletMaterial={braceletMaterial}
        onSelectWatch={onSelectWatch}
        onSelectFinish={onSelectFinish}
        onSelectBraceletStyle={onSelectBraceletStyle}
        onSelectBraceletMaterial={onSelectBraceletMaterial}
        showModelSelector
      />

      {/* Live 3D Bracelet & Strap Customizer Band */}
      <div className="border-t border-white/10 bg-[#0E131B]">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#E8AD38] font-semibold">
              Bespoke Strap &amp; Bracelet Customizer
            </p>
            <h3 className="mt-1 text-lg font-semibold text-white">
              {activeStyleInfo.label} ·{' '}
              <span className="text-[#E8AD38]">{activeMaterialInfo.label}</span>
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Switch between steel, two-tone, titanium mesh, hand-stitched alligator, or vulcanized FKM sport straps live on the 3D watch.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {BRACELET_STYLES.map((style) => {
                const active = braceletStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onSelectBraceletStyle(style.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#E8AD38] text-[#0F141D] border-[#E8AD38] font-semibold'
                        : 'bg-white/6 text-slate-200 border-white/12 hover:border-[#E8AD38]/60 hover:text-white'
                    }`}
                  >
                    {style.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 sm:pl-4 sm:border-l sm:border-white/12">
              <span className="text-xs text-slate-400 whitespace-nowrap">Finish:</span>
              {BRACELET_MATERIALS.map((mat) => {
                const active = braceletMaterial === mat.id;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => onSelectBraceletMaterial(mat.id)}
                    title={mat.label}
                    aria-label={`Select ${mat.label} strap finish`}
                    aria-pressed={active}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer shrink-0 ${
                      active
                        ? 'border-[#E8AD38] scale-110'
                        : 'border-white/30 hover:border-white/80'
                    }`}
                    style={{ backgroundColor: mat.swatchHex }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Selected Timepiece Technical Summary Strip */}
      <div className="border-t border-white/10 bg-[#111620]">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-tabular">
              <span>{activeWatch.reference}</span>
              <span aria-hidden="true">·</span>
              <span>{activeWatch.calibre}</span>
              <span aria-hidden="true">·</span>
              <span>{activeWatch.powerReserve} Reserve</span>
            </div>
            <h3 className="text-2xl font-semibold text-[#F8FAFC]">{activeWatch.name}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{activeWatch.description}</p>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div>
              <p className="text-xs text-slate-400">Manufacture Direct</p>
              <p className="text-2xl font-semibold font-mono-tabular text-[#E8AD38]">
                {formatWatchPrice(activeWatch.price)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenWatch(activeWatch)}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold bg-[#E8AD38] text-[#0F141D] rounded-md hover:bg-[#F3BF52] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Configure &amp; Acquire</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
