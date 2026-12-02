"use client";

import { useState } from "react";

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "XXXXL"] as const;

/** Sizes stored as "S / M / L"; reads older values typed the same way. */
const parse = (value: string) =>
  value
    .split("/")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

/**
 * Toggle buttons for each size plus "all"; posts the picked ones in size
 * order as `name` ("S / M / L"). None picked means one size.
 */
export function SizePicker({ name = "sizes", defaultValue = "", small = false }: { name?: string; defaultValue?: string; small?: boolean }) {
  const initial = parse(defaultValue);
  // Sizes typed earlier that are not in the list are kept as they were.
  const extra = initial.filter((s) => !(SIZES as readonly string[]).includes(s));
  const [picked, setPicked] = useState<string[]>(initial.filter((s) => (SIZES as readonly string[]).includes(s)));
  const all = picked.length === SIZES.length;
  const value = [...SIZES.filter((s) => picked.includes(s)), ...extra].join(" / ");
  const btn = small ? "h-7 min-w-9 px-2 text-xs" : "h-9 min-w-11 px-3 text-sm";

  const toggle = (s: string) => setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  return (
    <div className="flex flex-wrap items-center gap-2">
      {SIZES.map((s) => {
        const on = picked.includes(s);
        return (
          <button
            key={s}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(s)}
            className={`${btn} rounded-md border font-medium transition-colors ${
              on ? "border-adm-ink bg-adm-ink text-white" : "border-adm-line bg-white text-adm-ink hover:border-adm-ink"
            }`}
          >
            {s}
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => setPicked(all ? [] : [...SIZES])}
        className={`${btn} rounded-md border border-dashed border-adm-line font-medium text-adm-mute hover:border-adm-ink hover:text-adm-ink`}
      >
        {all ? "Бүгдийг арилгах" : "Бүгдийг сонгох"}
      </button>
      <input type="hidden" name={name} value={value} />
      {!small && <span className="w-full text-xs text-adm-mute">{value || "Сонгоогүй бол нэг размер"}</span>}
    </div>
  );
}
