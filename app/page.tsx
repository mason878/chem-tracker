"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type SprayLog = {
  id: number;
  date: string;
  applicator: string;
  house: string;
  sq_ft: number | null;
  crop: string | null;
  target_pest: string | null;
  equipment: string | null;
  method_applied: string | null;
  weather: string | null;
  time_finished: string | null;
  reenter_time: string | null;
  chemical_1: string | null;
  rate_1: string | null;
  unit_1: string | null;
  chemical_2: string | null;
  chemical_3: string | null;
  chemical_4: string | null;
  total_gallons_mixed: number | null;
  created_at: string;
};

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function BarList({ items, color }: { items: { name: string; count: number }[]; color: string }) {
  const max = Math.max(...items.map((i) => i.count), 1);
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.name}>
          <div className="flex justify-between text-xs text-gray-600 mb-0.5">
            <span className="truncate mr-2">{item.name}</span>
            <span className="font-medium">{item.count}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full ${color} rounded-full`} style={{ width: `${(item.count / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function countBy(logs: SprayLog[], key: keyof SprayLog, limit = 5) {
  const counts: Record<string, number> = {};
  for (const log of logs) {
    const val = log[key];
    if (val && typeof val === "string") counts[val] = (counts[val] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function getChemicalCounts(logs: SprayLog[], limit = 8) {
  const counts: Record<string, number> = {};
  for (const log of logs) {
    for (const key of ["chemical_1", "chemical_2", "chemical_3", "chemical_4"] as const) {
      const val = log[key];
      if (val) counts[val] = (counts[val] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export default function Dashboard() {
  const [logs, setLogs] = useState<SprayLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    supabase
      .from("spray_logs")
      .select("*")
      .order("date", { ascending: false })
      .then(({ data }) => {
        setLogs(data ?? []);
        setLoading(false);
      });
  }, []);

  const metrics = useMemo(() => {
    if (logs.length === 0) return null;

    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(now);
    monthAgo.setDate(monthAgo.getDate() - 30);

    const thisWeek = logs.filter((l) => new Date(l.date) >= weekAgo);
    const thisMonth = logs.filter((l) => new Date(l.date) >= monthAgo);

    const totalGallons = logs.reduce((sum, l) => sum + (l.total_gallons_mixed ?? 0), 0);
    const weekGallons = thisWeek.reduce((sum, l) => sum + (l.total_gallons_mixed ?? 0), 0);

    const uniqueChemicals = new Set<string>();
    for (const log of logs) {
      for (const key of ["chemical_1", "chemical_2", "chemical_3", "chemical_4"] as const) {
        if (log[key]) uniqueChemicals.add(log[key]!);
      }
    }

    return {
      total: logs.length,
      thisWeek: thisWeek.length,
      thisMonth: thisMonth.length,
      totalGallons: Math.round(totalGallons),
      weekGallons: Math.round(weekGallons),
      uniqueChemicals: uniqueChemicals.size,
      byHouse: countBy(logs, "house", 7),
      byApplicator: countBy(logs, "applicator", 6),
      byTargetPest: countBy(logs, "target_pest", 5),
      topChemicals: getChemicalCounts(logs),
      byMethod: countBy(logs, "method_applied", 5),
    };
  }, [logs]);

  const filtered = logs.filter((log) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      log.applicator?.toLowerCase().includes(s) ||
      log.house?.toLowerCase().includes(s) ||
      log.crop?.toLowerCase().includes(s) ||
      log.chemical_1?.toLowerCase().includes(s) ||
      log.chemical_2?.toLowerCase().includes(s) ||
      log.chemical_3?.toLowerCase().includes(s) ||
      log.chemical_4?.toLowerCase().includes(s) ||
      log.target_pest?.toLowerCase().includes(s)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {loading ? (
        <p className="text-gray-500 text-sm">Loading...</p>
      ) : logs.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg mb-2">No spray logs yet</p>
          <p className="text-sm">
            <a href="/log" className="text-green-600 hover:underline">Create your first log</a>
          </p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          {metrics && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                <StatCard label="Total Apps" value={metrics.total} />
                <StatCard label="This Week" value={metrics.thisWeek} sub="last 7 days" />
                <StatCard label="This Month" value={metrics.thisMonth} sub="last 30 days" />
                <StatCard label="Gal Mixed (Total)" value={metrics.totalGallons.toLocaleString()} />
                <StatCard label="Gal Mixed (Week)" value={metrics.weekGallons.toLocaleString()} sub="last 7 days" />
                <StatCard label="Chemicals Used" value={metrics.uniqueChemicals} sub="unique products" />
              </div>

              {/* Breakdown Charts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Apps by House</h3>
                  <BarList items={metrics.byHouse} color="bg-green-500" />
                </div>
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Top Chemicals</h3>
                  <BarList items={metrics.topChemicals} color="bg-blue-500" />
                </div>
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">By Applicator</h3>
                  <BarList items={metrics.byApplicator} color="bg-amber-500" />
                </div>
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">By Target Pest</h3>
                  <BarList items={metrics.byTargetPest} color="bg-red-400" />
                </div>
              </div>
            </>
          )}

          {/* Search + Table */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              All Logs <span className="text-sm font-normal text-gray-500">({filtered.length} records)</span>
            </h2>
            <input
              type="text"
              placeholder="Search by applicator, chemical, crop..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-md border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-green-500 focus:ring-green-500 w-full sm:w-72"
            />
          </div>

          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {["Date", "Applicator", "House", "Sq Ft", "Crop", "Target Pest", "Equipment", "Method", "Weather", "Chemical 1", "Rate 1", "Chemical 2", "Gallons"].map((h) => (
                    <th key={h} className="px-3 py-2 text-left font-medium text-gray-600 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 whitespace-nowrap">{log.date}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.applicator}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.house}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.sq_ft ?? "-"}</td>
                    <td className="px-3 py-2 whitespace-nowrap max-w-[200px] truncate">{log.crop ?? "-"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.target_pest ?? "-"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.equipment ?? "-"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.method_applied ?? "-"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.weather ?? "-"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.chemical_1 ?? "-"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.rate_1 ? `${log.rate_1} ${log.unit_1 ?? ""}` : "-"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.chemical_2 ?? "-"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{log.total_gallons_mixed ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
