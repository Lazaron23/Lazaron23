import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Box,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShieldCheck,
} from 'lucide-react';
import {
  BRACELET_MATERIALS,
  BRACELET_STYLES,
  BraceletMaterialId,
  BraceletStyleId,
  getDefaultBraceletForFinish,
  WATCHES,
  WatchFinishId,
  WatchModel,
} from '../data/watches';
import { WatchAtelier3D } from '../components/WatchAtelier3D';
import { formatWatchPrice, WatchCard } from '../components/WatchCard';
import { PageRoute } from '../components/Header';

interface TimepieceDetailPageProps {
  watch: WatchModel;
  braceletStyle: BraceletStyleId;
  braceletMaterial: BraceletMaterialId;
  wishlist: string[];
  onSelectWatch: (watch: WatchModel) => void;
  onSelectBraceletStyle: (id: BraceletStyleId) => void;
  onSelectBraceletMaterial: (id: BraceletMaterialId) => void;
  onToggleWishlist: (id: string) => void;
  onAddToBag: (watch: WatchModel, diameter: string, strap: string) => void;
  onNavigate: (page: PageRoute) => void;
  onInspectIn3D: (watch: WatchModel) => void;
}

export const TimepieceDetailPage: React.FC<TimepieceDetailPageProps> = ({
  watch,
  braceletStyle,
  braceletMaterial,
  wishlist,
  onSelectWatch,
  onSelectBraceletStyle,
  onSelectBraceletMaterial,
  onToggleWishlist,
  onAddToBag,
  onNavigate,
  onInspectIn3D,
}) => {
  // Default to Live 3D view so selecting any watch immediately updates & animates its 3D model!
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [selectedFinishId, setSelectedFinishId] = useState<WatchFinishId>(watch.finishId);
  const [selectedDiameter, setSelectedDiameter] = useState(watch.diameterOptions[0]);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedFinishId(watch.finishId);
    setSelectedDiameter(watch.diameterOptions[0]);
  }, [watch]);

  const activeBraceletStyleObj =
    BRACELET_STYLES.find((s) => s.id === braceletStyle) ?? BRACELET_STYLES[0];
  const activeBraceletMatObj =
    BRACELET_MATERIALS.find((m) => m.id === braceletMaterial) ?? BRACELET_MATERIALS[0];
  const configuredStrapSummary = `${activeBraceletStyleObj.shortLabel} (${activeBraceletMatObj.label})`;

  const handleFinishChange = (id: WatchFinishId) => {
    setSelectedFinishId(id);
    const def = getDefaultBraceletForFinish(id);
    onSelectBraceletStyle(def.style);
    onSelectBraceletMaterial(def.material);
  };

  const currentIdx = WATCHES.findIndex((w) => w.id === watch.id);
  const prevWatch = WATCHES[(currentIdx - 1 + WATCHES.length) % WATCHES.length];
  const nextWatch = WATCHES[(currentIdx + 1) % WATCHES.length];
  const related = WATCHES.filter((w) => w.id !== watch.id).slice(0, 3);
  const isWishlisted = wishlist.includes(watch.id);

  const handleAdd = () => {
    onAddToBag(watch, selectedDiameter, configuredStrapSummary);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="bg-[#F6F7FA] py-10 lg:py-16"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Top Breadcrumb + Quick Model Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <button
            type="button"
            onClick={() => onNavigate('collection')}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#174B87] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Collection</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectWatch(prevWatch)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md hover:border-[#174B87] hover:text-[#174B87] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{prevWatch.name}</span>
              <span className="sm:hidden">Prev</span>
            </button>
            <span className="text-xs font-mono-tabular text-slate-500 px-2">
              {currentIdx + 1} / {WATCHES.length}
            </span>
            <button
              type="button"
              onClick={() => onSelectWatch(nextWatch)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md hover:border-[#174B87] hover:text-[#174B87] transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">{nextWatch.name}</span>
              <span className="sm:hidden">Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Product Showcase */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Gallery (Live 3D + Studio Photography Switcher) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex p-1 bg-[#E5E9F2] rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    viewMode === '3d'
                      ? 'bg-[#174B87] text-white'
                      : 'text-slate-600 hover:text-[#0F141D]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5 text-[#F2BE54]" />
                  <span>Live Interactive 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    viewMode === 'photo'
                      ? 'bg-[#174B87] text-white'
                      : 'text-slate-600 hover:text-[#0F141D]'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Studio Macro Photo</span>
                </button>
              </div>

              <span className="text-xs font-mono-tabular text-slate-500">
                {watch.reference}
              </span>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#161B24] shadow-sm">
              {viewMode === '3d' ? (
                <WatchAtelier3D
                  activeWatch={watch}
                  activeFinishId={selectedFinishId}
                  braceletStyle={braceletStyle}
                  braceletMaterial={braceletMaterial}
                  onSelectFinish={handleFinishChange}
                  onSelectBraceletStyle={onSelectBraceletStyle}
                  onSelectBraceletMaterial={onSelectBraceletMaterial}
                  compact
                  showModelSelector={false}
                />
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={watch.id}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="aspect-[4/3] bg-[#E8ECF2]"
                  >
                    <img
                      src={watch.image}
                      alt={watch.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* Quick Strip to Switch Models Directly & Watch 3D Morph */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <p className="text-xs font-medium text-slate-500 mb-3">
                Select another model to morph the 3D showcase:
              </p>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {WATCHES.map((w) => {
                  const active = w.id === watch.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onSelectWatch(w)}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#174B87] text-white border-[#174B87]'
                          : 'bg-[#F6F7FA] text-[#0F141D] border-slate-200 hover:border-[#174B87]'
                      }`}
                    >
                      <img
                        src={w.image}
                        alt={w.name}
                        className="w-8 h-8 rounded object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="pr-1">
                        <p className="text-xs font-medium whitespace-nowrap">{w.name}</p>
                        <p
                          className={`text-[11px] font-mono-tabular ${
                            active ? 'text-[#F2BE54]' : 'text-slate-500'
                          }`}
                        >
                          {formatWatchPrice(w.price)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 lg:sticky lg:top-24 shadow-xs">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{watch.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#1D7A54] font-semibold">{watch.availability}</span>
            </div>

            <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-[#0F141D] text-balance">
              {watch.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{watch.subtitle}</p>

            <p className="mt-4 text-2xl font-semibold font-mono-tabular text-[#0F141D]">
              {formatWatchPrice(watch.price)}
            </p>

            <p className="mt-4 text-sm text-slate-600 leading-relaxed">{watch.description}</p>

            {/* Case Diameter */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <label className="text-xs font-medium text-slate-600">Case Diameter</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {watch.diameterOptions.map((size) => {
                  const active = selectedDiameter === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedDiameter(size)}
                      className={`px-3.5 py-2 text-xs font-mono-tabular rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#174B87] text-white border-[#174B87]'
                          : 'bg-[#F6F7FA] text-slate-700 border-slate-200 hover:border-[#174B87]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bespoke 3D Bracelet & Strap Architecture */}
            <div className="mt-5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-slate-600">
                  3D Bracelet &amp; Strap Style
                </label>
                <span className="text-[11px] font-medium text-[#174B87]">
                  {activeBraceletStyleObj.label}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {BRACELET_STYLES.map((style) => {
                  const active = braceletStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => onSelectBraceletStyle(style.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#174B87] text-white border-[#174B87]'
                          : 'bg-[#F6F7FA] text-slate-700 border-slate-200 hover:border-[#174B87]'
                      }`}
                    >
                      {style.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bracelet Material / Color Finish */}
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-slate-600">
                  Strap Material &amp; Color
                </label>
                <span className="text-[11px] font-medium text-slate-700">
                  {activeBraceletMatObj.label}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                {BRACELET_MATERIALS.map((mat) => {
                  const active = braceletMaterial === mat.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => onSelectBraceletMaterial(mat.id)}
                      title={mat.label}
                      aria-label={`Select ${mat.label} finish`}
                      aria-pressed={active}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                        active
                          ? 'border-[#174B87] ring-2 ring-[#E8AD38] scale-110'
                          : 'border-slate-300 hover:border-slate-500'
                      }`}
                      style={{ backgroundColor: mat.swatchHex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Technical Specs */}
            <dl className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 gap-3.5 text-xs">
              <div>
                <dt className="text-slate-500">Calibre</dt>
                <dd className="font-medium font-mono-tabular mt-0.5">{watch.calibre}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Frequency</dt>
                <dd className="font-medium font-mono-tabular mt-0.5">{watch.frequency}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Power Reserve</dt>
                <dd className="font-medium font-mono-tabular mt-0.5">{watch.powerReserve}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Water Resistance</dt>
                <dd className="font-medium font-mono-tabular mt-0.5">{watch.waterResistance}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Components</dt>
                <dd className="font-medium font-mono-tabular mt-0.5">
                  {watch.componentsCount} parts
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Case Material</dt>
                <dd className="font-medium mt-0.5">{watch.caseMaterial}</dd>
              </div>
            </dl>

            {/* Primary Actions */}
            <div className="mt-7 pt-5 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium bg-[#174B87] text-white rounded-md hover:bg-[#113968] transition-colors cursor-pointer shadow-xs"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4 text-[#F2BE54]" />
                      <span>Added to Acquisition Bag</span>
                    </>
                  ) : (
                    <span>Add to Bag · {formatWatchPrice(watch.price)}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(watch.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className="p-3 rounded-md border border-slate-200 bg-white hover:border-[#C8233E] transition-colors cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? 'fill-[#C8233E] text-[#C8233E]' : 'text-slate-700'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onInspectIn3D(watch)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-slate-200 text-[#0F141D] rounded-md hover:border-[#174B87] hover:text-[#174B87] transition-colors cursor-pointer"
              >
                <Box className="w-3.5 h-3.5 text-[#174B87]" />
                <span>Launch Fullscreen 3D Atelier</span>
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-[#174B87] shrink-0" />
                <span>Includes 8-year Geneva Manufacture warranty & insured armoured delivery.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Timepieces */}
        <div className="mt-20 pt-12 border-t border-slate-200">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#0F141D]">
            Explore Companion References
          </h2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {related.map((item, idx) => (
              <WatchCard
                key={item.id}
                watch={item}
                index={idx}
                isWishlisted={wishlist.includes(item.id)}
                onToggleWishlist={onToggleWishlist}
                onOpenWatch={onSelectWatch}
                onInspectIn3D={onInspectIn3D}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
};
