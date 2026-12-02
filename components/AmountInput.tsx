"use client";
// A money box: accepts "12,500", "J$12500" or "12 500". Blank means "not given".
import { useState } from "react";
import { parseAmount } from "@/lib/financials";

type Props = {
  id: string;
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  currency: string;
  placeholder: string;
  hint?: string;
};

const show = (n: number | undefined) => (n === undefined ? "" : n.toLocaleString("en-US"));

export default function AmountInput({ id, label, value, onChange, currency, placeholder, hint }: Props) {
  const [text, setText] = useState(show(value));
  const [bad, setBad] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="block font-semibold leading-snug">
        {label}
      </label>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <div
        className={`mt-1 flex items-center rounded-xl border-2 bg-white px-3 focus-within:border-brand ${
          bad ? "border-red-600" : "border-black/15"
        }`}
      >
        <span className="text-muted">{currency}</span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          onChange={(e) => {
            setText(e.target.value);
            const parsed = parseAmount(e.target.value);
            const ok = e.target.value.trim() === "" || parsed !== undefined;
            setBad(!ok);
            if (ok) onChange(parsed);
          }}
          onBlur={() => {
            if (!bad) setText(show(parseAmount(text)));
          }}
          className="min-h-12 w-full bg-transparent px-2 text-lg outline-none"
        />
      </div>
    </div>
  );
}
