"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  APPLICATORS, HOUSES, TARGET_PESTS, EQUIPMENT,
  METHODS, WEATHER, UNITS, CHEMICALS,
} from "@/lib/constants";

function Select({ label, name, options, value, onChange, required }: {
  label: string; name: string; options: string[];
  value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <select name={name} value={value} onChange={onChange} required={required}
        className="mt-1 block w-full rounded-md border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-green-500 focus:ring-green-500">
        <option value="">Select...</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

function Input({ label, name, type, value, onChange, required, placeholder }: {
  label: string; name: string; type: string;
  value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean; placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <input name={name} type={type} value={value} onChange={onChange}
        required={required} placeholder={placeholder}
        className="mt-1 block w-full rounded-md border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-green-500 focus:ring-green-500" />
    </label>
  );
}

const initial = {
  date: "", applicator: "", house: "", sq_ft: "", crop: "",
  target_pest: "", equipment: "", method_applied: "", weather: "",
  time_finished: "", reenter_time: "",
  chemical_1: "", rate_1: "", unit_1: "",
  chemical_2: "", rate_2: "", unit_2: "",
  chemical_3: "", rate_3: "", unit_3: "",
  chemical_4: "", rate_4: "", unit_4: "",
  total_gallons_mixed: "0",
};

export default function LogPage() {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("saving");
    const payload = {
      ...form,
      sq_ft: form.sq_ft ? Number(form.sq_ft) : null,
      total_gallons_mixed: form.total_gallons_mixed ? Number(form.total_gallons_mixed) : 0,
      time_finished: form.time_finished || null,
      reenter_time: form.reenter_time || null,
      chemical_1: form.chemical_1 || null, rate_1: form.rate_1 || null, unit_1: form.unit_1 || null,
      chemical_2: form.chemical_2 || null, rate_2: form.rate_2 || null, unit_2: form.unit_2 || null,
      chemical_3: form.chemical_3 || null, rate_3: form.rate_3 || null, unit_3: form.unit_3 || null,
      chemical_4: form.chemical_4 || null, rate_4: form.rate_4 || null, unit_4: form.unit_4 || null,
    };
    const { error } = await supabase.from("spray_logs").insert([payload]);
    if (error) {
      console.error(error);
      setStatus("error");
    } else {
      setStatus("saved");
      setForm(initial);
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Pesticide Application Log</h1>

      {status === "saved" && (
        <div className="mb-4 rounded-md bg-green-50 border border-green-200 p-3 text-sm text-green-800">
          Log saved successfully!
        </div>
      )}
      {status === "error" && (
        <div className="mb-4 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-800">
          Error saving log. Please try again.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Date / Fecha" name="date" type="date" value={form.date} onChange={set} required />
        <Select label="Applicator / Nombre" name="applicator" options={APPLICATORS} value={form.applicator} onChange={set} required />
        <Select label="House # / Ubicacion" name="house" options={HOUSES} value={form.house} onChange={set} required />
        <Input label="# of Sq Ft" name="sq_ft" type="number" value={form.sq_ft} onChange={set} placeholder="0" />
        <Input label="Crop / Cultivo" name="crop" type="text" value={form.crop} onChange={set} />
        <Select label="Target Pest" name="target_pest" options={TARGET_PESTS} value={form.target_pest} onChange={set} />
        <Select label="Equipment" name="equipment" options={EQUIPMENT} value={form.equipment} onChange={set} />
        <Select label="Method Applied / Metodo" name="method_applied" options={METHODS} value={form.method_applied} onChange={set} />
        <Select label="Weather" name="weather" options={WEATHER} value={form.weather} onChange={set} />
        <Input label="Time Finished Application" name="time_finished" type="time" value={form.time_finished} onChange={set} />
        <Input label="Re-enter Time" name="reenter_time" type="time" value={form.reenter_time} onChange={set} />

        <hr className="border-gray-200" />
        <h2 className="text-md font-semibold text-gray-800">Chemical 1</h2>
        <Select label="Chemical / Quimico" name="chemical_1" options={CHEMICALS} value={form.chemical_1} onChange={set} />
        <Input label="Rate" name="rate_1" type="text" value={form.rate_1} onChange={set} />
        <Select label="Unit" name="unit_1" options={UNITS} value={form.unit_1} onChange={set} />

        <hr className="border-gray-200" />
        <h2 className="text-md font-semibold text-gray-800">Chemical 2</h2>
        <Select label="Chemical / Quimico" name="chemical_2" options={CHEMICALS} value={form.chemical_2} onChange={set} />
        <Input label="Rate" name="rate_2" type="text" value={form.rate_2} onChange={set} />
        <Select label="Unit" name="unit_2" options={UNITS} value={form.unit_2} onChange={set} />

        <hr className="border-gray-200" />
        <h2 className="text-md font-semibold text-gray-800">Chemical 3</h2>
        <Select label="Chemical / Quimico" name="chemical_3" options={CHEMICALS} value={form.chemical_3} onChange={set} />
        <Input label="Rate" name="rate_3" type="text" value={form.rate_3} onChange={set} />
        <Select label="Unit" name="unit_3" options={UNITS} value={form.unit_3} onChange={set} />

        <hr className="border-gray-200" />
        <h2 className="text-md font-semibold text-gray-800">Chemical 4</h2>
        <Select label="Chemical / Quimico" name="chemical_4" options={CHEMICALS} value={form.chemical_4} onChange={set} />
        <Input label="Rate" name="rate_4" type="text" value={form.rate_4} onChange={set} />
        <Select label="Unit" name="unit_4" options={UNITS} value={form.unit_4} onChange={set} />

        <hr className="border-gray-200" />
        <Input label="Total Gallons Mixed" name="total_gallons_mixed" type="number" value={form.total_gallons_mixed} onChange={set} />

        <button type="submit" disabled={status === "saving"}
          className="w-full rounded-md bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-green-700 disabled:opacity-50">
          {status === "saving" ? "Saving..." : "Submit Log"}
        </button>
      </form>
    </div>
  );
}
