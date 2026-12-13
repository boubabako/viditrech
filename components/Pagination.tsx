'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

export function usePagination<T>(elements: T[], defaut = 10) {
  const [parPage, setParPage] = useState(defaut);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(elements.length / parPage));
  const pageSure = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [elements.length, parPage]);

  const debut = (pageSure - 1) * parPage;
  const visibles = elements.slice(debut, debut + parPage);

  return { visibles, page: pageSure, totalPages, parPage, setParPage, setPage, total: elements.length, debut };
}

export function PaginationControls({
  page,
  totalPages,
  parPage,
  setParPage,
  setPage,
  total
}: {
  page: number;
  totalPages: number;
  parPage: number;
  setParPage: (valeur: number) => void;
  setPage: (valeur: number) => void;
  total: number;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1C1030]/10 px-4 py-3 text-sm">
      <p className="font-semibold text-[#1C1030]/65">
        {total} élément{total > 1 ? 's' : ''} · page {page}/{totalPages}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 font-semibold text-[#1C1030]/65">
          Lignes
          <select
            className="rounded-xl border border-[#1C1030]/15 bg-white px-2 py-1.5 font-bold text-[#1C1030]"
            value={parPage}
            onChange={(event) => setParPage(Number(event.target.value))}
          >
            {[5, 10, 15, 20, 25, 30].map((valeur) => (
              <option key={valeur} value={valeur}>{valeur}</option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Page précédente"
            className="rounded-full border border-[#1C1030]/15 p-2 transition enabled:hover:bg-[#B0125B] enabled:hover:text-white disabled:opacity-30"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            aria-label="Page suivante"
            className="rounded-full border border-[#1C1030]/15 p-2 transition enabled:hover:bg-[#B0125B] enabled:hover:text-white disabled:opacity-30"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
