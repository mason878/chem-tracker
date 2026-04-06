"use client";

import { useEffect, useState } from "react";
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-xl font-bold text-gray-900">
          Spray Logs <span className="text-sm font-normal text-gray-500">({filtered.length} records)</span>
        </h1>
        <input
          type="text"
          placeholder="Search by applicator, chemical, crop..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-md border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-green-500 focus:ring-green-500 w-full sm:w-72"
        />
      </div>

      {loading ? (
        <p className="text-gray-500 text-sm">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg mb-2">No spray logs yet</p>
          <p className="text-sm">
            <a href="/log" className="text-green-600 hover:underline">Create your first log</a>
          </p>
        </div>
      ) : (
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
      )}
    </div>
  );
}
