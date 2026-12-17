import React from "react";
import { useTranslation } from "react-i18next";

export default function BdpiaProgressBar({
  currentStep,
  maxStep,
  percent,
  questionIndex,
  questionTotal,
  showQuestionMeta,
  progressSteps,
}) {
  const { t } = useTranslation();

  return (
    <div className="w-full space-y-3 tall:space-y-4 shrink-0">
      <div className="flex items-center justify-between text-base tall:text-lg text-dark_text_2 font-medium">
        <span>
          {t("bdpia.progress.step", { current: currentStep, total: maxStep })}
        </span>
        {showQuestionMeta && questionTotal > 1 ? (
          <span>
            {t("bdpia.progress.question", {
              current: questionIndex,
              total: questionTotal,
            })}
          </span>
        ) : null}
      </div>
      <div className="h-3 tall:h-4 w-full rounded-full bg-dark_bg_4 border border-white/10 overflow-hidden shadow-inner">
        <div
          className="h-full rounded-full bg-blue_4 transition-all duration-300 min-w-[6%]"
          style={{ width: `${Math.min(100, Math.max(4, percent))}%` }}
        />
      </div>
      {progressSteps?.length > 0 ? (
        <div className="flex flex-wrap gap-2 justify-center">
          {progressSteps.map((step) => (
            <span
              key={step.moduleKey || step.index}
              className={`text-xs tall:text-sm px-2 py-1 rounded-lg ${
                step.index === currentStep
                  ? "bg-blue_4/20 text-blue_4"
                  : "text-dark_text_3"
              }`}
            >
              {step.label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}