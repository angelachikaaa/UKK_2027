'use client';

import { useEffect, useState } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { getCategories } from '@/lib/api';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await getCategories();
        setCategories(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  return (
    <DashboardShell role="admin" title="Event Categories" subtitle="Manage ChiNauTIX concert and event categories">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{categories.length} categories</p>

        <button className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-500">+ Add Category</button>
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Loading categories...</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div key={category.id} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">♪</div>

              <h3 className="mt-5 font-display text-xl text-white">{category.name}</h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">{category.description || 'No description.'}</p>

              <div className="mt-5 flex gap-2">
                <button className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300">Edit</button>

                <button className="rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-400">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
