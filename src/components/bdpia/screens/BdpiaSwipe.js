import React, { useState } from "react";
import { useTranslation } from "react-i18next";

export default function BdpiaSwipe({ screen, onSubmit }) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);

  const stmt = screen.statements?.[index];
  const done = index >= (screen.statements?.length ?? 0);

  const vote = (value) => {
    if (!stmt) return;
    const next = [...answers, { statement: stmt.key, value }];
    setAnswers(next);
    setIndex((i) => i + 1);
    if (index + 1 >= screen.statements.length) {
      onSubmit(next);
    }
  };

  if (!stmt && !done) return null;

  return (
    <div className="flex flex-col gap-6 tall:gap-10 w-full flex-1 items-center justify-center py-2 tall:py-6">
      <h3 className="text-2xl tall:text-3xl font-semibold text-center text-dark_text_1 px-2">{screen.title}</h3>
      <p className="text-lg tall:text-xl text-dark_text_3">
        {t("bdpia.question.swipeProgress", {
          current: Math.min(index + 1, screen.statements.length),
          total: screen.statements.length,
        })}
      </p>
      {!done ? (
        <>
          <div className="w-full max-w-lg tall:max-w-2xl rounded-3xl border border-white/10 bg-dark_bg_3 p-8 tall:p-12 min-h-[220px] tall:min-h-[320px] flex flex-col justify-center">
            {stmt.theme ? (
              <span className="text-xs uppercase tracking-wide text-blue_4 mb-3">{stmt.theme}</span>
            ) : null}
            <p className="text-2xl tall:text-3xl text-dark_text_1 text-center leading-snug">{stmt.text}</p>
          </div>
          <div className="flex w-full max-w-lg tall:max-w-2xl gap-4 tall:gap-6">
            <button
              type="button"
              onClick={() => vote(false)}
              className="flex-1 min-h-[64px] tall:min-h-[80px] rounded-2xl border-2 border-red-400/50 bg-red-400/10 text-lg tall:text-xl font-semibold text-red-300"
            >
              {t("bdpia.question.no")}
            </button>
            <button
              type="button"
              onClick={() => vote(true)}
              className="flex-1 min-h-[64px] tall:min-h-[80px] rounded-2xl border-2 border-green_1/50 bg-green_1/10 text-lg tall:text-xl font-semibold text-green_1"
            >
              {t("bdpia.question.yes")}
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}