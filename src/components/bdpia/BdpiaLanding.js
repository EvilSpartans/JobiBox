import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { getBdpiaMascotImage } from "../../utils/bdpiaMascotAssets";

const MASCOTS = [
  { id: "marcus", labelKey: "bdpia.landing.mascotMarcus", descKey: "bdpia.landing.mascotMarcusDesc" },
  { id: "louis", labelKey: "bdpia.landing.mascotLouis", descKey: "bdpia.landing.mascotLouisDesc" },
];

export default function BdpiaLanding({ onSelect }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(null);

  return (
    <div className="flex flex-1 flex-col justify-center tall:justify-evenly gap-8 tall:gap-12 w-full max-w-2xl tall:max-w-3xl mx-auto min-h-full text-center py-4 tall:py-8">
      <div>
        <h2 className="text-4xl tall:text-5xl font-bold tracking-tight text-dark_text_1">
          {t("bdpia.landing.title")}
        </h2>
        <p className="mt-4 tall:mt-6 text-lg tall:text-xl text-dark_text_3">
          {t("bdpia.landing.subtitle")}
        </p>
      </div>
      <p className="text-xl tall:text-2xl text-dark_text_2 leading-relaxed px-2 tall:px-4">
        {t("bdpia.landing.intro")}
      </p>
      <div className="grid grid-cols-1 gap-4 tall:gap-6">
        {MASCOTS.map((m) => {
          const active = selected === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelected(m.id)}
              className={`min-h-[80px] tall:min-h-[112px] rounded-2xl border px-6 tall:px-8 py-5 tall:py-6 text-left transition ${
                active
                  ? "border-blue_4 bg-blue_4/10 ring-2 ring-blue_4/40"
                  : "border-white/10 bg-dark_bg_3/80"
              }`}
            >
              <div className="flex items-center gap-4 tall:gap-5">
                <div className="h-16 w-16 tall:h-20 tall:w-20 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-dark_bg_2">
                  <img
                    src={getBdpiaMascotImage(m.id)}
                    alt={t(m.labelKey)}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-xl tall:text-2xl font-semibold text-dark_text_1">
                    {t(m.labelKey)}
                  </span>
                  <span className="mt-2 block text-base tall:text-lg text-dark_text_4">
                    {t(m.descKey)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        disabled={!selected}
        onClick={() => selected && onSelect(selected)}
        className="mx-auto min-h-[56px] tall:min-h-[72px] min-w-[220px] tall:min-w-[280px] rounded-2xl bg-blue_4 px-10 tall:px-14 text-lg tall:text-xl font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {t("bdpia.landing.continue")}
      </button>
    </div>
  );
}