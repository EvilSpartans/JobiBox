import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import BdpiaDemoGuidedCarousel from "./BdpiaDemoGuidedCarousel";

const CATEGORY_CONFIG = {
  1: { accent: "#14b8a6" },
  2: { accent: "#ec4899" },
  3: { accent: "#7c3aed" },
  4: { accent: "#f59e0b" },
};
const DEFAULT_CAT = { accent: "#5d87ff" };

const CATEGORY_ICONS = {
  1: "📍",
  2: "❤️",
  3: "⚡",
  4: "🧠",
};

export default function BdpiaCategoryIntro({ screen, onContinue }) {
  const { t } = useTranslation();

  const catCfg = useMemo(
    () => CATEGORY_CONFIG[screen.category ?? 1] ?? DEFAULT_CAT,
    [screen.category],
  );
  const icon = CATEGORY_ICONS[screen.category ?? 1] ?? "🎯";

  const startLabel = t("bdpia.question.startCategory", {
    defaultValue: t("bdpia.question.continue"),
  });

  return (
    <div className="flex flex-col gap-4 tall:gap-6 w-full flex-1 min-h-0 justify-between py-1 tall:py-2 overflow-hidden">
      <div className="flex flex-col gap-4 tall:gap-5 min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div className="rounded-2xl border border-white/10 bg-dark_bg_3 p-5 tall:p-8 flex flex-col gap-3 tall:gap-4">
          <div className="flex items-center gap-3 tall:gap-4">
            <CategoryIcon icon={icon} accent={catCfg.accent} />
            <div className="min-w-0 flex-1">
              {screen.category ? (
                <p
                  className="text-xs tall:text-sm font-semibold uppercase tracking-wide mb-1"
                  style={{ color: catCfg.accent }}
                >
                  {t("bdpia.question.categoryLabel", { n: screen.category })}
                </p>
              ) : null}
              <h3 className="text-xl tall:text-2xl font-semibold text-dark_text_1 leading-snug">
                {screen.title}
              </h3>
            </div>
          </div>
          <p className="text-base tall:text-lg text-dark_text_2 leading-relaxed">{screen.objective}</p>
          {screen.duration ? (
            <p className="inline-flex items-center gap-2 self-start text-sm tall:text-base font-medium text-dark_text_3 bg-dark_bg_4 border border-white/10 rounded-full px-3 py-1.5">
              <span aria-hidden>⏱</span>
              {t("bdpia.question.estimatedDuration", { duration: screen.duration })}
            </p>
          ) : null}
        </div>

        <div className="rounded-2xl border border-white/10 bg-dark_bg_3 p-4 tall:p-6 flex flex-col gap-3 tall:gap-4">
          <p className="text-xs tall:text-sm font-semibold uppercase tracking-wide text-dark_text_3 m-0">
            {t("bdpia.question.demoCaption")}
          </p>
          <BdpiaDemoGuidedCarousel demoType={screen.demoType || "slider_visual"} />
        </div>
      </div>
      <button
        type="button"
        onClick={onContinue}
        className="w-full min-h-[72px] tall:min-h-[88px] rounded-2xl bg-blue_4 text-xl tall:text-2xl font-semibold text-white shadow-lg shadow-blue_4/20 shrink-0"
      >
        {startLabel}
        <span className="ml-2" aria-hidden>
          →
        </span>
      </button>
    </div>
  );
}

function CategoryIcon({ icon, accent }) {
  return (
    <span
      className="w-12 h-12 tall:w-14 tall:h-14 rounded-xl flex items-center justify-center text-xl tall:text-2xl shrink-0"
      style={{ background: `${accent}1a` }}
      aria-hidden
    >
      {icon}
    </span>
  );
}