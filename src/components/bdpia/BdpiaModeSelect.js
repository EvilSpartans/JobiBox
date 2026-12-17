import React, { useState } from "react";
import { useTranslation } from "react-i18next";

const MODES = [
  {
    id: "standard",
    titleKey: "bdpia.mode.standardTitle",
    durationKey: "bdpia.mode.standardDuration",
    descKey: "bdpia.mode.standardDesc",
    detailKey: "bdpia.mode.standardDetail",
  },
  {
    id: "advanced",
    titleKey: "bdpia.mode.advancedTitle",
    durationKey: "bdpia.mode.advancedDuration",
    descKey: "bdpia.mode.advancedDesc",
    detailKey: "bdpia.mode.advancedDetail",
    recommended: true,
  },
];

export default function BdpiaModeSelect({ mascot, onBack, onSelect, loading }) {
  const { t } = useTranslation();
  const [mode, setMode] = useState("advanced");

  return (
    <div className="flex flex-1 flex-col justify-center tall:justify-evenly gap-6 tall:gap-12 w-full max-w-2xl tall:max-w-3xl mx-auto min-h-full py-4 tall:py-8">
      <h2 className="text-4xl tall:text-5xl font-bold tracking-tight text-center text-dark_text_1">
        {t("bdpia.mode.title")}
      </h2>
      <p className="text-center text-lg tall:text-xl text-dark_text_2 px-2">
        {t("bdpia.mode.intro", {
          mascot: t(`bdpia.landing.mascot${mascot === "louis" ? "Louis" : "Marcus"}`),
        })}
      </p>
      <div className="flex flex-col gap-4 tall:gap-6">
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`min-h-[96px] tall:min-h-[140px] rounded-2xl border px-6 tall:px-8 py-5 tall:py-6 text-left ${
                active
                  ? "border-blue_4 bg-blue_4/10 ring-2 ring-blue_4/35"
                  : "border-white/10 bg-dark_bg_3/80"
              }`}
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xl tall:text-2xl font-semibold text-dark_text_1">
                  {t(m.titleKey)}
                </span>
                <span className="text-sm tall:text-base text-dark_text_3">{t(m.durationKey)}</span>
                {m.recommended ? (
                  <span className="text-xs font-medium uppercase tracking-wide text-blue_4 bg-blue_4/15 px-2 py-0.5 rounded-lg">
                    {t("bdpia.mode.recommended")}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-base tall:text-lg text-dark_text_4">{t(m.descKey)}</p>
              <p className="mt-1 text-sm tall:text-base text-dark_text_3">{t(m.detailKey)}</p>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col sm:flex-row gap-3 tall:gap-4 justify-center pt-2 tall:pt-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[56px] tall:min-h-[72px] rounded-2xl border border-white/15 px-8 tall:px-12 text-lg tall:text-xl text-dark_text_2"
        >
          {t("bdpia.mode.back")}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => onSelect(mode)}
          className="min-h-[56px] tall:min-h-[72px] rounded-2xl bg-blue_4 px-8 tall:px-12 text-lg tall:text-xl font-semibold text-white disabled:opacity-50"
        >
          {loading ? t("bdpia.mode.starting") : t("bdpia.mode.start")}
        </button>
      </div>
    </div>
  );
}