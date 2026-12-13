'use client';

import { PaginationControls, usePagination } from './Pagination';

type Log = {
  id: string;
  createdAt: string;
  action: string;
  entityType: string;
  auteur: string;
};

export function AuditTable({ logs }: { logs: Log[] }) {
  const pagination = usePagination(logs, 15);

  return (
    <section className="carte overflow-hidden">
      <div className="overflow-x-auto">
        <table className="tableau min-w-[700px]">
          <thead>
            <tr>
              <th>N°</th>
              <th>Date</th>
              <th>Auteur</th>
              <th>Action</th>
              <th>Élément</th>
            </tr>
          </thead>
          <tbody>
            {pagination.visibles.map((log, index) => (
              <tr key={log.id}>
                <td className="font-bold text-[#B0125B]">{pagination.debut + index + 1}</td>
                <td>{new Date(log.createdAt).toLocaleString('fr-FR', { timeZone: 'Africa/Abidjan' })}</td>
                <td>{log.auteur}</td>
                <td className="font-semibold">{log.action}</td>
                <td>{log.entityType}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PaginationControls
        page={pagination.page}
        totalPages={pagination.totalPages}
        parPage={pagination.parPage}
        setParPage={pagination.setParPage}
        setPage={pagination.setPage}
        total={pagination.total}
      />
    </section>
  );
}
