import React, { useState } from 'react';
import { Check, Download } from 'lucide-react';
import { PageRoute } from './Header';
import { downloadProjectZip } from '../utils/downloadProject';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    await downloadProjectZip();
    setDownloading(false);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#0F141D] text-[#F8FAFC] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Brand Column */}
        <div className="md:col-span-4 space-y-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-semibold tracking-[0.14em] cursor-pointer"
          >
            VAUCLUSE
          </button>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            Independent Geneva horology since 1924. Hand-assembled mechanical calibres, tourbillon escapements, and direct-from-manufacture pricing.
          </p>
        </div>

        {/* Navigation Links */}
        <div className="md:col-span-4 grid grid-cols-2 gap-6 text-xs">
          <div className="space-y-2.5">
            <p className="font-medium text-slate-200">Maison Pages</p>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('collection')}
                  className="hover:text-[#E8AD38] transition-colors cursor-pointer"
                >
                  Collection (9 Models)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('atelier')}
                  className="hover:text-[#E8AD38] transition-colors cursor-pointer"
                >
                  3D Calibre Atelier
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('craftsmanship')}
                  className="hover:text-[#E8AD38] transition-colors cursor-pointer"
                >
                  Craftsmanship
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('journal')}
                  className="hover:text-[#E8AD38] transition-colors cursor-pointer"
                >
                  Horology Journal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('boutiques')}
                  className="hover:text-[#E8AD38] transition-colors cursor-pointer"
                >
                  Private Salons
                </button>
              </li>
            </ul>
          </div>
          <div className="space-y-2.5">
            <p className="font-medium text-slate-200">Client Services</p>
            <ul className="space-y-2 text-slate-400">
              <li>Geneva Flagship · Rue du Rhône 42</li>
              <li>8-Year Calibre Warranty</li>
              <li>Observatory Certification</li>
              <li>Armoured Courier Dispatch</li>
            </ul>
          </div>
        </div>

        {/* Quiet Newsletter Form */}
        <div className="md:col-span-4 space-y-3">
          <p className="text-xs font-medium text-slate-200">Collector Dispatch</p>
          <p className="text-xs text-slate-400">
            Receive allocation notices for limited annual tourbillon editions.
          </p>
          {subscribed ? (
            <div className="inline-flex items-center gap-2 text-xs text-[#E8AD38]">
              <Check className="w-4 h-4" />
              <span>Subscribed to Collector Dispatch.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@domain.com"
                aria-label="Email address for collector dispatch"
                className="flex-1 min-w-0 px-3 py-2 text-xs bg-white/8 border border-white/15 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E8AD38]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#E8AD38] text-[#0F141D] rounded-md hover:bg-[#F3BF52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>© 2026 Maison Vaucluse Genève SA. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/8 border border-white/15 text-slate-200 hover:text-[#E8AD38] hover:border-[#E8AD38]/60 transition-colors font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#E8AD38]" />
              <span>{downloading ? 'Preparing Zip...' : 'Download Project (.zip)'}</span>
            </button>
            <span>Swiss Made · Horlogerie Indépendante</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
