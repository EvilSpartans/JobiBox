import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function BdpiaScenario({ screen, onSubmit }) {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setAnswers({});
    setCurrentIndex(0);
  }, [screen.key]);

  const scenarios = screen.scenarios ?? [];
  const total = scenarios.length;
  const scenario = scenarios[currentIndex];
  const isLast = currentIndex === total - 1;

  const choose = (value) => {
    const next = { ...answers, [currentIndex]: value };
    setAnswers(next);
    if (!isLast) {
      setTimeout(() => setCurrentIndex((i) => i + 1), 180);
      return;
    }
    const ordered = Array.from({ length: total }, (_, i) => next[i]);
    if (ordered.every((v) => v != null)) {
      setTimeout(() => onSubmit(ordered), 180);
    }
  };

  if (!scenario) return null;

  return (
    <div className="flex flex-col gap-6 tall:gap-10 w-full min-h-0 flex-1 justify-center py-2 tall:py-6">
      <h3 className="text-2xl tall:text-3xl font-semibold text-center text-dark_text_1 px-2">{screen.title}</h3>
      <p className="text-center text-lg tall:text-xl text-dark_text_3">
        {t("bdpia.question.scenarioProgress", { current: currentIndex + 1, total })}
      </p>
      <p className="text-xl tall:text-2xl text-dark_text_2 leading-relaxed bg-dark_bg_3 rounded-2xl p-6 tall:p-10">
        {scenario.situation}
      </p>
      <div className="flex flex-col gap-3 tall:gap-4 max-h-[40vh] tall:max-h-[48vh] overflow-y-auto overflow-x-hidden">
        {scenario.options?.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => choose(opt.value)}
            className="min-h-[64px] tall:min-h-[80px] rounded-2xl border border-white/15 bg-dark_bg_3 px-5 tall:px-6 py-4 tall:py-5 text-left text-lg tall:text-xl text-dark_text_1 hover:bg-dark_hover_1 active:border-blue_4"
          >
            {opt.label}
          </button>
        ))}
      </div>
      {currentIndex > 0 ? (
        <button
          type="button"
          onClick={() => setCurrentIndex((i) => i - 1)}
          className="min-h-[48px] text-dark_text_3"
        >
          {t("bdpia.question.prevScenario")}
        </button>
      ) : null}
    </div>
  );
}