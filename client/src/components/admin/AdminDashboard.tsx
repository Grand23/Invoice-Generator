import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { AdminUser } from "../../types/invoice";
import { invoiceApi } from "../../services/invoiceApi";
import { Button } from "../common/Button";

interface Props {
  onClose: () => void;
}

export const AdminDashboard: React.FC<Props> = ({ onClose }) => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    invoiceApi
      .adminUsers()
      .then(setUsers)
      .catch((cause: Error) => setError(cause.message));
  }, []);

  return (
    <div className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-title"
        className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 id="admin-title" className="text-lg font-bold text-slate-900">
              User administration
            </h2>
            <p className="text-sm text-slate-500">
              Read-only account overview
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close admin dashboard">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {error ? (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        ) : (
          <div className="max-h-[65vh] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Joined</th>
                  <th className="p-3 text-right">Invoices</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-slate-100">
                    <td className="p-3 font-mono text-xs">{user.id}</td>
                    <td className="p-3">{user.name}</td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right">{user.invoiceCount}</td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td className="p-3 text-slate-500" colSpan={5}>
                      No registered users.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
