import { useState } from "react";

const PATTERN_STYLES = [
  { value: "KatoriCut", label: "Katori Cut" },
  { value: "PrinceCut", label: "Prince Cut" },
  { value: "BoatNeck", label: "Boat Neck" },
  { value: "SweetheartNeck", label: "Sweetheart Neck" },
  { value: "Halter", label: "Halter" },
  { value: "Princess", label: "Princess" },
  { value: "Raglan", label: "Raglan" },
  { value: "Other", label: "Other" },
];

const FIELDS = [
  { key: "bust", label: "Bust" },
  { key: "waist", label: "Waist" },
  { key: "hip", label: "Hip" },
  { key: "shoulder", label: "Shoulder" },
  { key: "sleeveLength", label: "Sleeve Length" },
  { key: "armhole", label: "Armhole" },
  { key: "apexPoint", label: "Apex Point" },
  { key: "apexToApex", label: "Apex to Apex" },
  { key: "frontNeckDepth", label: "Front Neck Depth" },
  { key: "backNeckDepth", label: "Back Neck Depth" },
  { key: "frontLength", label: "Front Length" },
  { key: "backLength", label: "Back Length" },
];

interface Props {
  onSubmit: (data: any) => void;
  isPending: boolean;
  onCancel: () => void;
  initialValues?: any;
}

export default function MeasurementForm({ onSubmit, isPending, onCancel, initialValues }: Props) {
  const [patternStyle, setPatternStyle] = useState(initialValues?.patternStyle || "KatoriCut");
  const [fields, setFields] = useState<Record<string, string>>(
    FIELDS.reduce((acc, f) => ({ ...acc, [f.key]: initialValues?.[f.key] != null ? String(initialValues[f.key]) : "" }), {})
  );
  const [notes, setNotes] = useState(initialValues?.notes || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: Record<string, any> = { patternStyle, notes: notes || undefined };
    for (const f of FIELDS) {
      if (fields[f.key] !== "") {
        data[f.key] = parseFloat(fields[f.key]);
      }
    }
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-1.5">Pattern Style</label>
        <select
          value={patternStyle}
          onChange={(e) => setPatternStyle(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[#6D1A2A]/20 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A]"
        >
          {PATTERN_STYLES.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#6D1A2A]/70 uppercase tracking-wider mb-2">Measurements (in inches)</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="block text-xs text-gray-500 mb-1">{f.label}</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  value={fields[f.key]}
                  onChange={(e) => setFields((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-[#6D1A2A]/20 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A] pr-7"
                  placeholder="0"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400">"</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[#6D1A2A]/20 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C9922A]/30 focus:border-[#C9922A] resize-none"
          rows={2}
          placeholder="Any special notes..."
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2 text-sm border border-[#6D1A2A]/20 rounded-lg text-[#6D1A2A] hover:bg-[#6D1A2A]/05 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="flex-1 py-2 text-sm bg-[#6D1A2A] text-white rounded-lg hover:bg-[#5a1522] transition disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save Measurements"}
        </button>
      </div>
    </form>
  );
}
