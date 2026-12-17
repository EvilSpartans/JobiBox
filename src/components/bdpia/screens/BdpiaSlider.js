import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import "../bdpiaSlider.css";

function sliderLegend(value, labels, t) {
  const [left, right] = labels || ["", ""];
  if (value <= 20) return left;
  if (value <= 40) {
    return t("bdpia.question.sliderRather", { label: left });
  }
  if (value < 60) return t("bdpia.question.sliderBetween");
  if (value < 80) {
    return t("bdpia.question.sliderRather", { label: right });
  }
  return right;
}

export default function BdpiaSlider({ screen, onSubmit }) {
  const { t } = useTranslation();
  const [value, setValue] = useState(() => screen.defaultValue ?? screen.min ?? 50);
  const [rangeKey, setRangeKey] = useState(0);

  useEffect(() => {
    const center = screen.defaultValue ?? 50;
    setValue(center);
    setRangeKey((k) => k + 1);
  }, [screen.key, screen.defaultValue]);

  const legend = useMemo(
    () => sliderLegend(value, screen.labels, t),
    [value, screen.labels, t],
  );

  const leftActive = value < 45;
  const rightActive = value > 55;

  return (
    <div className="flex w-full min-h-0 flex-1 flex-col justify-between gap-4 tall:gap-6 py-1 tall:py-2">
      <h3 className="text-2xl tall:text-4xl font-semibold text-dark_text_1 text-center leading-snug px-1">
        {screen.question}
      </h3>

      <div className="flex flex-col gap-5 tall:gap-7 rounded-3xl border border-white/10 bg-dark_bg_3/90 px-5 tall:px-8 py-6 tall:py-8">
        <p className="text-center text-xl tall:text-2xl font-semibold text-blue_4 leading-snug min-h-[3rem] tall:min-h-[3.5rem] flex items-center justify-center">
          {legend}
        </p>

        <div className="flex justify-between gap-3 text-base tall:text-xl font-medium text-dark_text_3">
          <span
            className={`max-w-[42%] leading-snug ${
              leftActive ? "text-dark_text_1 font-semibold" : ""
            }`}
          >
            {screen.labels?.[0]}
          </span>
          <span
            className={`max-w-[42%] text-right leading-snug ${
              rightActive ? "text-dark_text_1 font-semibold" : ""
            }`}
          >
            {screen.labels?.[1]}
          </span>
        </div>

        <input
          key={rangeKey}
          type="range"
          min={screen.min}
          max={screen.max}
          step={1}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          className="bdpia-slider-range w-full min-h-[64px] tall:min-h-[72px]"
          aria-valuemin={screen.min}
          aria-valuemax={screen.max}
          aria-valuenow={value}
          aria-label={screen.question}
        />

        <p className="text-center text-4xl tall:text-5xl font-bold text-blue_4 tabular-nums">{value}</p>
      </div>

      <button
        type="button"
        onClick={() => onSubmit(value)}
        className="w-full min-h-[72px] tall:min-h-[88px] rounded-2xl bg-blue_4 text-xl tall:text-2xl font-semibold text-white shadow-lg shadow-blue_4/20"
      >
        {t("bdpia.question.validate")}
      </button>
    </div>
  );
}