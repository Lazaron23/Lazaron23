import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Box } from 'lucide-react';
import {
  BraceletMaterialId,
  BraceletStyleId,
  JOURNAL_ARTICLES,
  WATCHES,
  WatchFinishId,
  WatchModel,
} from '../data/watches';
import { HeroSection } from '../components/HeroSection';
import { WatchAtelier3D } from '../components/WatchAtelier3D';
import { WatchCard } from '../components/WatchCard';
import { PageRoute } from '../components/Header';

interface HomePageProps {
  activeWatch: WatchModel;
  activeFinishId: WatchFinishId;
  braceletStyle: BraceletStyleId;
  braceletMaterial: BraceletMaterialId;
  wishlist: string[];
  onSelectWatchFor3D: (watch: WatchModel) => void;
  onSelectFinish: (id: WatchFinishId) => void;
  onSelectBraceletStyle: (id: BraceletStyleId) => void;
  onSelectBraceletMaterial: (id: BraceletMaterialId) => void;
  onToggleWishlist: (id: string) => void;
  onOpenWatch: (watch: WatchModel) => void;
  onInspectIn3D: (watch: WatchModel) => void;
  onNavigate: (page: PageRoute) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  activeWatch,
  activeFinishId,
  braceletStyle,
  braceletMaterial,
  wishlist,
  onSelectWatchFor3D,
  onSelectFinish,
  onSelectBraceletStyle,
  onSelectBraceletMaterial,
  onToggleWishlist,
  onOpenWatch,
  onInspectIn3D,
  onNavigate,
}) => {
  const highlightedWatches = [WATCHES[0], WATCHES[3], WATCHES[5]];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <HeroSection onNavigate={onNavigate} />

      {/* Featured 3-Piece Collection Preview */}
      <section className="bg-[#F6F7FA] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#174B87] font-semibold">
                2026 Manufacture Highlights
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-semibold text-[#0F141D] text-balance">
                Iconic Complications, $1,650 to $9,450
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('collection')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#174B87] hover:text-[#113968] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View All 9 Timepieces</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {highlightedWatches.map((watch, idx) => (
              <WatchCard
                key={watch.id}
                watch={watch}
                index={idx}
                isWishlisted={wishlist.includes(watch.id)}
                onToggleWishlist={onToggleWishlist}
                onOpenWatch={onOpenWatch}
                onInspectIn3D={onInspectIn3D}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Embedded Interactive 3D Atelier Showcase */}
      <section id="atelier-preview" className="border-y border-white/10">
        <WatchAtelier3D
          activeWatch={activeWatch}
          activeFinishId={activeFinishId}
          braceletStyle={braceletStyle}
          braceletMaterial={braceletMaterial}
          onSelectWatch={onSelectWatchFor3D}
          onSelectFinish={onSelectFinish}
          onSelectBraceletStyle={onSelectBraceletStyle}
          onSelectBraceletMaterial={onSelectBraceletMaterial}
          showModelSelector
        />
        <div className="bg-[#111620] text-[#F8FAFC] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-300">
              Currently inspecting <span className="text-[#E8AD38] font-medium">{activeWatch.name}</span> in live 3D — select any model above to morph the complication.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenWatch(activeWatch)}
                className="px-4 py-2 text-xs font-medium border border-white/25 rounded-md hover:border-[#E8AD38] hover:text-[#E8AD38] transition-colors cursor-pointer"
              >
                Configure This Piece
              </button>
              <button
                type="button"
                onClick={() => onNavigate('atelier')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#E8AD38] text-[#0F141D] rounded-md hover:bg-[#F3BF52] transition-colors cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" />
                <span>Fullscreen 3D Atelier</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Craftsmanship & Journal Teaser Split */}
      <section className="bg-[#ECEFF5] py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-2 items-stretch shadow-xs"
          >
            <div className="min-h-[240px]">
              <img
                src="/src/assets/images/craft_watchmaker_atelier_1796831265857.jpg"
                alt="Master watchmaker assembling movement bridges"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs tracking-[0.16em] text-[#174B87] font-semibold">
                  Geneva Manufacture
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-[#0F141D]">
                  Hand-Beveled Bridges & Observatory Precision
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Explore our finishing techniques, free-sprung titanium tourbillon architecture, and full 9-calibre technical comparison.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('craftsmanship')}
                className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#174B87] hover:text-[#113968] transition-colors cursor-pointer"
              >
                <span>Explore Craftsmanship</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between shadow-xs"
          >
            <div>
              <p className="text-xs tracking-[0.16em] text-[#174B87] font-semibold">
                Horology Journal
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-[#0F141D]">
                Dispatches from the Bench
              </h3>
              <div className="mt-5 divide-y divide-slate-100">
                {JOURNAL_ARTICLES.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => onNavigate('journal')}
                    className="w-full py-3.5 text-left group cursor-pointer"
                  >
                    <p className="text-xs text-[#B57414] font-medium">
                      {article.category} · <span className="text-slate-500 font-normal">{article.readTime}</span>
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#0F141D] group-hover:text-[#174B87] transition-colors">
                      {article.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#174B87] hover:text-[#113968] transition-colors cursor-pointer"
            >
              <span>Read the Journal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
};
