import React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function BdpiaFinal({ success, onRetry }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (!success) {
    return (
      <div className="flex flex-1 flex-col justify-center items-center gap-10 tall:gap-12 text-center max-w-xl tall:max-w-2xl mx-auto min-h-full py-8 tall:py-12">
        <p className="text-xl tall:text-2xl text-dark_text_1">{t("bdpia.final.error")}</p>
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[56px] tall:min-h-[72px] rounded-2xl bg-blue_4 px-10 tall:px-14 text-lg tall:text-xl font-semibold text-white"
        >
          {t("bdpia.final.retry")}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col justify-center tall:justify-evenly items-center gap-8 tall:gap-12 text-center max-w-xl tall:max-w-2xl mx-auto min-h-full py-8 tall:py-12">
      <div className="w-20 h-20 tall:w-24 tall:h-24 rounded-full bg-green_1/20 flex items-center justify-center text-green_1 text-4xl tall:text-5xl">
        ✓
      </div>
      <h2 className="text-4xl tall:text-5xl font-bold tracking-tight text-dark_text_1">{t("bdpia.final.title")}</h2>
      <p className="text-lg tall:text-xl text-dark_text_2 leading-relaxed px-4">{t("bdpia.final.message")}</p>
      <p className="text-base tall:text-lg text-dark_text_3 px-4">{t("bdpia.final.hint")}</p>
      <button
        type="button"
        onClick={() => navigate("/")}
        className="min-h-[56px] tall:min-h-[72px] rounded-2xl bg-blue_4 px-10 tall:px-14 text-lg tall:text-xl font-semibold text-white"
      >
        {t("bdpia.final.home")}
      </button>
    </div>
  );
}