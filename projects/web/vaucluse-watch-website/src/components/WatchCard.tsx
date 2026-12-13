import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Box, Heart } from 'lucide-react';
import { WatchModel } from '../data/watches';

interface WatchCardProps {
  watch: WatchModel;
  index?: number;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onOpenWatch: (watch: WatchModel) => void;
  onInspectIn3D: (watch: WatchModel) => void;
}

export const formatWatchPrice = (price: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);

export const WatchCard: React.FC<WatchCardProps> = ({
  watch,
  index = 0,
  isWishlisted,
  onToggleWishlist,
  onOpenWatch,
  onInspectIn3D,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imgError, setImgError] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 6, ry: nx * 6 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:shadow-xl hover:border-slate-300 transition-all duration-200"
    >
      {/* Card Imagery */}
      <div
        onClick={() => onOpenWatch(watch)}
        className="relative aspect-[4/3] bg-[#E8ECF2] overflow-hidden cursor-pointer"
      >
        {imgError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#ECEFF5]">
            <span className="font-display text-xl text-[#0F141D]">{watch.name}</span>
            <span className="text-xs text-slate-500 mt-1">{watch.reference}</span>
          </div>
        ) : (
          <img
            src={watch.image}
            alt={`${watch.name} — ${watch.subtitle}`}
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(watch.id);
          }}
          aria-label={isWishlisted ? `Remove ${watch.name} from saved` : `Save ${watch.name}`}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-slate-200 flex items-center justify-center text-[#0F141D] hover:bg-white transition-colors cursor-pointer shadow-xs"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? 'fill-[#C8233E] text-[#C8233E]' : 'text-slate-700'
            }`}
          />
        </button>
      </div>

      {/* Card Metadata & Actions */}
      <div className="p-6 flex flex-col flex-1 justify-between gap-5">
        <div onClick={() => onOpenWatch(watch)} className="cursor-pointer">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="text-[#B57414] font-medium">{watch.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{watch.calibre}</span>
          </div>
          <h3 className="mt-2 text-xl font-semibold text-[#0F141D] group-hover:text-[#174B87] transition-colors">
            {watch.name}
          </h3>
          <p className="mt-1 text-sm text-slate-600">{watch.subtitle}</p>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">{watch.caseMaterial}</p>
            <p className="text-base font-semibold font-mono-tabular text-[#0F141D]">
              {formatWatchPrice(watch.price)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onInspectIn3D(watch)}
              title={`Inspect ${watch.name} in 3D`}
              className="p-2.5 rounded-md border border-slate-200 text-slate-700 hover:border-[#174B87] hover:text-[#174B87] transition-colors cursor-pointer"
              aria-label={`Inspect ${watch.name} in 3D`}
            >
              <Box className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenWatch(watch)}
              className="px-4 py-2 text-xs font-medium bg-[#174B87] text-white rounded-md hover:bg-[#113968] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Piece
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};
