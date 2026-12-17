import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";

export default function BdpiaAdjectiveGrid({ screen, onSubmit }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState([]);

  const canSubmit = useMemo(() => {
    const n = selected.length;
    return n >= screen.minSelect && n <= screen.maxSelect;
  }, [selected, screen.minSelect, screen.maxSelect]);

  const toggle = (value) => {
    setSelected((prev) => {
      if (prev.includes(value)) return prev.filter((v) => v !== value);
      if (prev.length >= screen.maxSelect) return prev;
      return [...prev, value];
    });
  };

  return (
    <div className="flex flex-col gap-4 tall:gap-6 w-full min-h-0 flex-1 justify-between py-1 tall:py-2">
      <h3 className="text-2xl tall:text-3xl font-semibold text-center text-dark_text_1 px-2">
        {screen.question}
      </h3>
      <p className="text-center text-lg tall:text-xl text-dark_text_3">
        {t("bdpia.question.selectRange", {
          min: screen.minSelect,
          max: screen.maxSelect,
        })}
      </p>
      <div className="flex flex-wrap gap-3 tall:gap-4 justify-center max-h-[45vh] tall:max-h-[52vh] overflow-y-auto overflow-x-hidden">
        {screen.adjectives?.map((adj) => {
          const active = selected.includes(adj.value);
          return (
            <button
              key={adj.value}
              type="button"
              onClick={() => toggle(adj.value)}
              className={`min-h-[52px] tall:min-h-[60px] px-5 tall:px-6 rounded-full border text-base tall:text-lg font-medium ${
                active
                  ? "border-blue_4 bg-blue_4/20 text-blue_4"
                  : "border-white/15 bg-dark_bg_3 text-dark_text_1"
              }`}
            >
              {adj.label}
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