"use client";

import { useState, useTransition } from "react";
import { addLookbookProduct } from "@/lib/admin-actions";
import { LOOKBOOK_TYPES, type LookbookGender } from "@/lib/lookbook";
import { btnDark, btnSoft, input, label } from "../../ui";
import { uploadPhoto } from "../shrink-image";
import { uploadRaw } from "./uploaders";
import { SizePicker } from "./size-picker";

/** Colour names offered while typing; any other name can still be typed. */
const OTHER = "__other";
const COLORS = [
  "Саарал-бор",
  "Шаргал",
  "Цайвар шаргал",
  "Цагаан",
  "Цайвар саарал",
  "Хар саарал",
  "Хүрэн саарал",
  "Хүрэн",
  "Хар хүрэн",
  "Улаан хүрэн",
  "Ягаан",
  "Лаванда",
  "Цэнхэр",
  "Хар хөх",
];

/** Two- and three-colour knits (stripes, patterns), listed apart. */
const COLOR_MIXES = [
  "Хөх-цагаан судалтай",
  "Хар-цагаан",
  "Шаргал-хар",
  "Саарал-бор-цагаан",
  "Саарал-бор-цайвар",
  "Хар хүрэн-цайвар хээтэй",
  "Хүрэн-хар хүрэн судалтай",
  "Хүрэн саарал цоохор",
];

/**
 * Admin -> Lookbook: one form for a lookbook garment. It creates the product
 * (name, type, colour, price, sizes, card photo) and its layer together.
 */
export function LookbookProductForm({ gender }: { gender: LookbookGender }) {
  const types = LOOKBOOK_TYPES.filter((t) => (t.genders as readonly string[]).includes(gender));
  // No default: a wrong type left as is puts trousers in the top slot.
  const [type, setType] = useState<string>("");
  const [colorPick, setColorPick] = useState("");
  // Bumped after a save so the size picker starts empty again.
  const [resetKey, setResetKey] = useState(0);
  const [photo, setPhoto] = useState<File | null>(null);
  const [layer, setLayer] = useState<File | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  return (
    <form
      className="grid gap-4 md:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        setError("");
        setDone("");
        if (!layer) {
          setError("Давхаргын файлаа (PNG/WebP) сонгоно уу.");
          return;
        }
        start(async () => {
          try {
            const [image, layerPath] = await Promise.all([
              photo ? uploadPhoto(photo) : Promise.resolve(""),
              uploadRaw(layer),
            ]);
            await addLookbookProduct({
              gender,
              type,
              titleMn: String(data.get("titleMn") || ""),
              color: String(data.get("color") || ""),
              price: Number(data.get("price") || 0),
              sizes: String(data.get("sizes") || ""),
              image,
              layer: layerPath,
            });
            setDone(`“${data.get("titleMn")}” нэмэгдлээ. Доор "Нийтлэх" дарна уу.`);
            form.reset();
            setType("");
            setColorPick("");
            setResetKey((k) => k + 1);
            setPhoto(null);
            setLayer(null);
          } catch (err) {
            setError(err instanceof Error && err.message ? err.message : "Хадгалж чадсангүй.");
          }
        });
      }}
    >
      <label className="block">
        <span className={label}>Нэр</span>
        <input name="titleMn" required className={input} placeholder="Нооргон цамц" />
      </label>
      <label className="block">
        <span className={label}>Төрөл</span>
        <select required value={type} onChange={(e) => setType(e.target.value)} className={input}>
          <option value="" disabled>
            Төрөл сонгох…
          </option>
          {types.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={label}>Өнгө</span>
        {/* A real list (the browser's typing history would hide a datalist);
            "Өөр өнгө" opens a box for any other name. */}
        <select
          required
          value={colorPick}
          onChange={(e) => setColorPick(e.target.value)}
          className={input}
          name={colorPick === OTHER ? undefined : "color"}
        >
          <option value="" disabled>
            Өнгө сонгох…
          </option>
          <optgroup label="Нэг өнгө">
            {COLORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </optgroup>
          <optgroup label="Хослол өнгө">
            {COLOR_MIXES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </optgroup>
          <option value={OTHER}>Өөр өнгө…</option>
        </select>
        {colorPick === OTHER && (
          <input name="color" required autoComplete="off" className={`${input} mt-2`} placeholder="Өнгөний нэр" />
        )}
      </label>
      <label className="block">
        <span className={label}>Үнэ (₮)</span>
        <input name="price" type="number" min={1} required className={input} placeholder="289000" />
      </label>
      <div className="block md:col-span-2">
        <span className={label}>Размер</span>
        <SizePicker key={resetKey} />
      </div>

      <label className={`${btnSoft} cursor-pointer justify-center`}>
        {photo ? `Картын зураг: ${photo.name}` : "Картын зураг (заавал биш)"}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
        />
      </label>
      <label className={`${btnSoft} cursor-pointer justify-center`}>
        {layer ? `Давхарга: ${layer.name}` : "Давхарга (тунгалаг PNG/WebP)"}
        <input
          type="file"
          accept="image/png,image/webp"
          className="sr-only"
          onChange={(e) => setLayer(e.target.files?.[0] ?? null)}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <button type="submit" disabled={pending} className={`${btnDark} disabled:opacity-50`}>
          {pending ? "Хадгалж байна…" : "Lookbook бараа нэмэх"}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {done && <p className="text-sm text-emerald-700">{done}</p>}
      </div>
    </form>
  );
}
