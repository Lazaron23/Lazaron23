import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { BagDrawer, BagItem } from './components/BagDrawer';
import { Footer } from './components/Footer';
import { Header, PageRoute } from './components/Header';
import {
  BraceletMaterialId,
  BraceletStyleId,
  getDefaultBraceletForFinish,
  WATCHES,
  WatchFinishId,
  WatchModel,
} from './data/watches';
import { AtelierPage } from './pages/AtelierPage';
import { BoutiquesPage } from './pages/BoutiquesPage';
import { CollectionPage } from './pages/CollectionPage';
import { CraftsmanshipPage } from './pages/CraftsmanshipPage';
import { HomePage } from './pages/HomePage';
import { JournalPage } from './pages/JournalPage';
import { TimepieceDetailPage } from './pages/TimepieceDetailPage';

function parseHashRoute(): { page: PageRoute; watchId?: string } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { page: 'home' };
  if (hash.startsWith('timepiece/')) {
    const id = hash.slice('timepiece/'.length);
    return { page: 'timepiece', watchId: id };
  }
  const validPages: PageRoute[] = [
    'home',
    'collection',
    'atelier',
    'craftsmanship',
    'journal',
    'boutiques',
  ];
  if (validPages.includes(hash as PageRoute)) {
    return { page: hash as PageRoute };
  }
  return { page: 'home' };
}

export default function App() {
  const initialRoute = parseHashRoute();
  const initialWatch =
    WATCHES.find((w) => w.id === initialRoute.watchId) ?? WATCHES[0];
  const initialBracelet = getDefaultBraceletForFinish(initialWatch.finishId);

  const [currentPage, setCurrentPage] = useState<PageRoute>(initialRoute.page);
  const [activeWatch, setActiveWatch] = useState<WatchModel>(initialWatch);
  const [activeFinishId, setActiveFinishId] = useState<WatchFinishId>(
    initialWatch.finishId
  );
  const [activeBraceletStyle, setActiveBraceletStyle] = useState<BraceletStyleId>(
    initialBracelet.style
  );
  const [activeBraceletMaterial, setActiveBraceletMaterial] =
    useState<BraceletMaterialId>(initialBracelet.material);
  const [bagOpen, setBagOpen] = useState(false);

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('vaucluse_wishlist');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const saved = localStorage.getItem('vaucluse_bag');
      return saved ? (JSON.parse(saved) as BagItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('vaucluse_wishlist', JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('vaucluse_bag', JSON.stringify(bagItems));
    } catch {
      // ignore storage errors
    }
  }, [bagItems]);

  // Sync browser hash navigation (Back / Forward)
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setCurrentPage(next.page);
      if (next.watchId) {
        const found = WATCHES.find((w) => w.id === next.watchId);
        if (found) {
          setActiveWatch(found);
          setActiveFinishId(found.finishId);
          const def = getDefaultBraceletForFinish(found.finishId);
          setActiveBraceletStyle(def.style);
          setActiveBraceletMaterial(def.material);
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (page: PageRoute, watch?: WatchModel) => {
    if (watch) {
      setActiveWatch(watch);
      setActiveFinishId(watch.finishId);
      const def = getDefaultBraceletForFinish(watch.finishId);
      setActiveBraceletStyle(def.style);
      setActiveBraceletMaterial(def.material);
    }
    setCurrentPage(page);
    const nextHash =
      page === 'home'
        ? '#/'
        : page === 'timepiece' && watch
          ? `#/timepiece/${watch.id}`
          : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectWatchFor3D = (watch: WatchModel) => {
    setActiveWatch(watch);
    setActiveFinishId(watch.finishId);
    const def = getDefaultBraceletForFinish(watch.finishId);
    setActiveBraceletStyle(def.style);
    setActiveBraceletMaterial(def.material);
  };

  const handleSelectFinish = (finishId: WatchFinishId) => {
    setActiveFinishId(finishId);
    const def = getDefaultBraceletForFinish(finishId);
    setActiveBraceletStyle(def.style);
    setActiveBraceletMaterial(def.material);
  };

  const handleOpenWatchDetail = (watch: WatchModel) => {
    navigateTo('timepiece', watch);
  };

  const handleInspectIn3D = (watch: WatchModel) => {
    navigateTo('atelier', watch);
  };

  const handleToggleWishlist = (watchId: string) => {
    setWishlist((prev) =>
      prev.includes(watchId) ? prev.filter((id) => id !== watchId) : [...prev, watchId]
    );
  };

  const handleAddToBag = (watch: WatchModel, diameter: string, strap: string) => {
    const key = `${watch.id}__${diameter}__${strap}`;
    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key, watch, diameter, strap, quantity: 1 }];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7FA] text-[#0F141D]">
      <Header
        currentPage={currentPage}
        bagCount={totalBagCount}
        onNavigate={(p) => navigateTo(p)}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {currentPage === 'home' && (
            <HomePage
              key="home"
              activeWatch={activeWatch}
              activeFinishId={activeFinishId}
              braceletStyle={activeBraceletStyle}
              braceletMaterial={activeBraceletMaterial}
              wishlist={wishlist}
              onSelectWatchFor3D={handleSelectWatchFor3D}
              onSelectFinish={handleSelectFinish}
              onSelectBraceletStyle={setActiveBraceletStyle}
              onSelectBraceletMaterial={setActiveBraceletMaterial}
              onToggleWishlist={handleToggleWishlist}
              onOpenWatch={handleOpenWatchDetail}
              onInspectIn3D={handleInspectIn3D}
              onNavigate={(p) => navigateTo(p)}
            />
          )}

          {currentPage === 'collection' && (
            <CollectionPage
              key="collection"
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onOpenWatch={handleOpenWatchDetail}
              onInspectIn3D={handleInspectIn3D}
            />
          )}

          {currentPage === 'atelier' && (
            <AtelierPage
              key="atelier"
              activeWatch={activeWatch}
              activeFinishId={activeFinishId}
              braceletStyle={activeBraceletStyle}
              braceletMaterial={activeBraceletMaterial}
              onSelectWatch={handleSelectWatchFor3D}
              onSelectFinish={handleSelectFinish}
              onSelectBraceletStyle={setActiveBraceletStyle}
              onSelectBraceletMaterial={setActiveBraceletMaterial}
              onOpenWatch={handleOpenWatchDetail}
            />
          )}

          {currentPage === 'timepiece' && (
            <TimepieceDetailPage
              key={`timepiece-${activeWatch.id}`}
              watch={activeWatch}
              braceletStyle={activeBraceletStyle}
              braceletMaterial={activeBraceletMaterial}
              wishlist={wishlist}
              onSelectWatch={handleOpenWatchDetail}
              onSelectBraceletStyle={setActiveBraceletStyle}
              onSelectBraceletMaterial={setActiveBraceletMaterial}
              onToggleWishlist={handleToggleWishlist}
              onAddToBag={handleAddToBag}
              onNavigate={(p) => navigateTo(p)}
              onInspectIn3D={handleInspectIn3D}
            />
          )}

          {currentPage === 'craftsmanship' && (
            <CraftsmanshipPage key="craftsmanship" />
          )}

          {currentPage === 'journal' && (
            <JournalPage
              key="journal"
              onNavigate={(p) => navigateTo(p)}
            />
          )}

          {currentPage === 'boutiques' && <BoutiquesPage key="boutiques" />}
        </AnimatePresence>
      </main>

      <Footer onNavigate={(p) => navigateTo(p)} />

      <BagDrawer
        isOpen={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBagItems([])}
        onBrowseCollection={() => navigateTo('collection')}
      />
    </div>
  );
}
