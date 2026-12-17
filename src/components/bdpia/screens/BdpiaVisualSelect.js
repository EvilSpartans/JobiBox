import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";

export default function BdpiaVisualSelect({ screen, onSubmit }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState([]);

  const canSubmit = useMemo(() => {
    const n = selected.length;
    return n >= (screen.minSelect ?? 1) && n <= (screen.maxSelect ?? 99);
  }, [selected, screen.minSelect, screen.maxSelect]);

  const toggle = (value) => {
    setSelected((prev) => {
      if (prev.includes(value)) return prev.filter((v) => v !== value);
      if (prev.length >= (screen.maxSelect ?? 99)) return prev;
      return [...prev, value];
    });
  };

  return (
    <div className="flex flex-col gap-4 tall:gap-6 w-full min-h-0 flex-1 justify-between py-1 tall:py-2">
      <h3 className="text-2xl tall:text-3xl font-semibold text-center text-dark_text_1 px-2">{screen.question}</h3>
      <p className="text-center text-lg tall:text-xl text-dark_text_3">
        {t("bdpia.question.selectRange", {
          min: screen.minSelect,
          max: screen.maxSelect,
        })}
      </p>
      <div className="grid grid-cols-2 gap-3 tall:gap-5 max-h-[50vh] tall:max-h-[58vh] overflow-y-auto overflow-x-hidden pr-1">
        {screen.options?.map((opt) => {
          const active = selected.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => toggle(opt.value)}
              className={`min-h-[80px] tall:min-h-[104px] rounded-2xl border px-3 tall:px-4 py-4 tall:py-5 text-center transition ${
                active
                  ? "border-blue_4 bg-blue_4/15 ring-2 ring-blue_4/30"
                  : "border-white/10 bg-dark_bg_3/80"
              }`}
            >
              <span className="text-4xl tall:text-5xl block mb-2" aria-hidden>
                {opt.emoji}
              </span>
              <span className="text-base tall:text-lg font-medium text-dark_text_1">{opt.label}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        disabled={!canSubmit}
        onClick={() => onSubmit(selected)}
        className="w-full min-h-[72px] tall:min-h-[88px] rounded-2xl bg-blue_4 text-xl tall:text-2xl font-semibold text-white disabled:opacity-40 shadow-lg shadow-blue_4/20"
      >
        {t("bdpia.question.validate")}
      </button>
    </div>
  );
}