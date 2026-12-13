import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { JOURNAL_ARTICLES, JournalArticle } from '../data/watches';
import { PageRoute } from '../components/Header';

interface JournalPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const JournalPage: React.FC<JournalPageProps> = ({ onNavigate }) => {
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | null>(null);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="bg-[#F6F7FA] py-14 lg:py-20 min-h-[75vh]"
    >
      <div className="max-w-7xl mx-auto px-6">
        {selectedArticle ? (
          <motion.article
            key={selectedArticle.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-3xl mx-auto"
          >
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#174B87] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Journal Stories</span>
            </button>

            <div className="mt-6 flex items-center gap-2 text-xs text-slate-500">
              <span className="text-[#B57414] font-medium">{selectedArticle.category}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedArticle.date}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedArticle.readTime}</span>
            </div>

            <h1 className="mt-3 text-3xl sm:text-5xl font-semibold text-[#0F141D] text-balance">
              {selectedArticle.title}
            </h1>

            <div className="mt-8 rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-[#E8ECF2]">
              <img
                src={selectedArticle.image}
                alt={selectedArticle.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="mt-8 space-y-5 text-base text-slate-700 leading-relaxed">
              {selectedArticle.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-600">
                Inspect these mechanical assemblies live in our interactive 3D Atelier.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('atelier')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#174B87] text-white rounded-md hover:bg-[#113968] transition-colors cursor-pointer"
              >
                <span>Open 3D Atelier</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.article>
        ) : (
          <>
            <div className="pb-8 border-b border-slate-200">
              <p className="text-xs tracking-[0.18em] text-[#174B87] font-semibold">
                Horological Monographs
              </p>
              <h1 className="mt-2 text-3xl sm:text-5xl font-semibold text-[#0F141D] text-balance">
                The Vaucluse Journal
              </h1>
              <p className="mt-2 text-sm text-slate-600 max-w-xl">
                Technical essays on escapement physics, astronomical gear trains, and artisan dial making from our Geneva watchmakers.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              {JOURNAL_ARTICLES.map((article, idx) => (
                <motion.article
                  key={article.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  onClick={() => setSelectedArticle(article)}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer hover:shadow-lg hover:border-slate-300 transition-all"
                >
                  <div>
                    <div className="aspect-[4/3] bg-[#E8ECF2] overflow-hidden">
                      <img
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="text-[#B57414] font-medium">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTime}</span>
                      </div>
                      <h2 className="mt-2 text-xl font-semibold text-[#0F141D] group-hover:text-[#174B87] transition-colors">
                        {article.title}
                      </h2>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#174B87]">
                    <span>Read Monograph</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        )}
      </div>
    </motion.section>
  );
};
