import React from "react";
import { useTranslation } from "react-i18next";

export default function BdpiaCategoryIntro({ screen, onContinue }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4 tall:gap-6 w-full flex-1 justify-between py-1 tall:py-2">
      <div className="rounded-2xl border border-white/10 bg-dark_bg_3/90 p-6 tall:p-12">
        {screen.category ? (
          <p className="text-sm font-semibold uppercase tracking-wide text-blue_4 mb-2">
            {t("bdpia.question.categoryLabel", { n: screen.category })}
          </p>
        ) : null}
        <h3 className="text-3xl tall:text-4xl font-bold text-dark_text_1 leading-snug">{screen.title}</h3>
        <p className="mt-5 tall:mt-6 text-lg tall:text-xl text-dark_text_2 leading-relaxed">{screen.objective}</p>
        {screen.duration ? (
          <p className="mt-4 text-base tall:text-lg text-dark_text_3 flex items-center gap-2">
            <span aria-hidden>⏱</span>
            {t("bdpia.question.estimatedDuration", { duration: screen.duration })}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onContinue}
        className="w-full min-h-[72px] tall:min-h-[88px] rounded-2xl bg-blue_4 text-xl tall:text-2xl font-semibold text-white shadow-lg shadow-blue_4/20"
      >
        {t("bdpia.question.continue")}
      </button>
    </div>
  );
}