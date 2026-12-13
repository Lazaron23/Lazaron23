import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Search } from 'lucide-react';
import { WATCHES, WatchCategory, WatchModel } from '../data/watches';
import { WatchCard } from '../components/WatchCard';

interface CollectionPageProps {
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onOpenWatch: (watch: WatchModel) => void;
  onInspectIn3D: (watch: WatchModel) => void;
}

const CATEGORIES: WatchCategory[] = ['All', 'Tourbillon', 'Chronograph', 'Diver', 'GMT', 'Dress'];
type PriceTier = 'all' | 'under-3500' | '3500-6500' | '6500-10000';
type SortOrder = 'featured' | 'price-asc' | 'price-desc';

export const CollectionPage: React.FC<CollectionPageProps> = ({
  wishlist,
  onToggleWishlist,
  onOpenWatch,
  onInspectIn3D,
}) => {
  const [category, setCategory] = useState<WatchCategory>('All');
  const [priceTier, setPriceTier] = useState<PriceTier>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    let list = [...WATCHES];

    if (category !== 'All') {
      list = list.filter((w) => w.category === category);
    }

    if (priceTier === 'under-3500') {
      list = list.filter((w) => w.price < 3500);
    } else if (priceTier === '3500-6500') {
      list = list.filter((w) => w.price >= 3500 && w.price <= 6500);
    } else if (priceTier === '6500-10000') {
      list = list.filter((w) => w.price > 6500);
    }

    if (savedOnly) {
      list = list.filter((w) => wishlist.includes(w.id));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (w) =>
          w.name.toLowerCase().includes(q) ||
          w.subtitle.toLowerCase().includes(q) ||
          w.calibre.toLowerCase().includes(q) ||
          w.caseMaterial.toLowerCase().includes(q)
      );
    }

    if (sortOrder === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [category, priceTier, sortOrder, searchQuery, savedOnly, wishlist]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="bg-[#F6F7FA] py-14 lg:py-20 min-h-[75vh]"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <p className="text-xs tracking-[0.18em] text-[#174B87] font-semibold">
              Complete 2026 Manufacture Catalogue
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl font-semibold text-[#0F141D] text-balance">
              Nine Mechanical Timepieces
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Direct Geneva manufacture pricing from $1,650 to $9,450 · Select any model to configure or inspect in live 3D.
            </p>
          </div>
          <p className="text-xs font-mono-tabular text-slate-500">
            Showing {filtered.length} of {WATCHES.length} references
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter by complication"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#E5E9F2] rounded-lg"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#174B87] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0F141D]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search, Price Tier, Saved & Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model or calibre..."
                aria-label="Search timepieces"
                className="pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-[#0F141D] placeholder:text-slate-400 focus:outline-none focus:border-[#174B87] w-48"
              />
            </div>

            <select
              value={priceTier}
              onChange={(e) => setPriceTier(e.target.value as PriceTier)}
              aria-label="Filter by price range"
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-[#0F141D] focus:outline-none focus:border-[#174B87]"
            >
              <option value="all">All Prices ($1k – $10k)</option>
              <option value="under-3500">Under $3,500</option>
              <option value="3500-6500">$3,500 – $6,500</option>
              <option value="6500-10000">$6,500 – $10,000</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              aria-label="Sort timepieces"
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-[#0F141D] focus:outline-none focus:border-[#174B87]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => setSavedOnly((s) => !s)}
              aria-pressed={savedOnly}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                savedOnly
                  ? 'bg-[#174B87] text-white border-[#174B87]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#174B87]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${savedOnly ? 'fill-[#F87171] text-[#F87171]' : ''}`} />
              <span className="tabular-nums">Saved ({wishlist.length})</span>
            </button>
          </div>
        </div>

        {/* 3-Column Grid */}
        {filtered.length === 0 ? (
          <div className="mt-14 bg-white border border-slate-200 rounded-xl p-12 text-center">
            <p className="font-display text-2xl text-[#0F141D]">No matching timepieces</p>
            <p className="mt-2 text-sm text-slate-500">
              Adjust your complication, price range, or saved filters to view available models.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setPriceTier('all');
                setSearchQuery('');
                setSavedOnly(false);
              }}
              className="mt-5 px-5 py-2.5 text-xs font-medium bg-[#174B87] text-white rounded-md hover:bg-[#113968] transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filtered.map((watch, idx) => (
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
        )}
      </div>
    </motion.section>
  );
};
