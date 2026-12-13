import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Download, Menu, ShoppingBag, X } from 'lucide-react';
import { downloadProjectZip } from '../utils/downloadProject';

export type PageRoute =
  | 'home'
  | 'collection'
  | 'atelier'
  | 'timepiece'
  | 'craftsmanship'
  | 'journal'
  | 'boutiques';

interface HeaderProps {
  currentPage: PageRoute;
  bagCount: number;
  onNavigate: (page: PageRoute) => void;
  onOpenBag: () => void;
}

const NAV_ITEMS: Array<{ page: PageRoute; label: string }> = [
  { page: 'collection', label: 'Collection' },
  { page: 'atelier', label: '3D Atelier' },
  { page: 'craftsmanship', label: 'Craftsmanship' },
  { page: 'journal', label: 'Journal' },
  { page: 'boutiques', label: 'Boutiques' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  bagCount,
  onNavigate,
  onOpenBag,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [downloadState, setDownloadState] = useState<'idle' | 'loading' | 'done'>('idle');

  const handleDownloadProject = async () => {
    if (downloadState === 'loading') return;
    setDownloadState('loading');
    const ok = await downloadProjectZip();
    setDownloadState(ok ? 'done' : 'idle');
    if (ok) {
      window.setTimeout(() => setDownloadState('idle'), 2200);
    }
  };

  const handleNavClick = (page: PageRoute) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-2xl font-semibold tracking-[0.14em] text-[#0F141D] whitespace-nowrap shrink-0 cursor-pointer"
        >
          VAUCLUSE
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              currentPage === item.page ||
              (item.page === 'collection' && currentPage === 'timepiece');
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNavClick(item.page)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#174B87]' : 'hover:text-[#0F141D]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#174B87]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Download ZIP + Bag + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadProject}
            disabled={downloadState === 'loading'}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F141D] bg-[#F1F4F9] border border-slate-200 rounded-md hover:border-[#174B87] hover:text-[#174B87] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Download full project source (.zip)"
          >
            {downloadState === 'done' ? (
              <Check className="w-3.5 h-3.5 text-[#1D7A54]" />
            ) : (
              <Download className="w-3.5 h-3.5 text-[#174B87]" />
            )}
            <span>
              {downloadState === 'loading'
                ? 'Downloading...'
                : downloadState === 'done'
                  ? 'Downloaded'
                  : 'Download Project'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#174B87] rounded-md hover:bg-[#113968] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#F2BE54]" />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-md text-[#0F141D] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-6 py-4 flex flex-col gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNavClick(item.page)}
                className={`text-left py-2 text-sm font-medium transition-colors cursor-pointer ${
                  active ? 'text-[#174B87]' : 'text-slate-700 hover:text-[#174B87]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleDownloadProject}
            className="mt-1 inline-flex items-center gap-2 py-2 text-sm font-medium text-[#174B87] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Project (.zip)</span>
          </button>
        </nav>
      )}
    </header>
  );
};
