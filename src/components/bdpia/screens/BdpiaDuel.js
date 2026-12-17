import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function BdpiaDuel({ screen, onSubmit }) {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    setCurrentIndex(0);
    setAnswers([]);
    setPicked(null);
  }, [screen.key]);

  const duel = screen.duels?.[currentIndex];
  const isLast = currentIndex === (screen.duels?.length ?? 0) - 1;

  const choose = (value) => {
    setPicked(value);
    const nextAnswers = [...answers];
    nextAnswers[currentIndex] = value;
    setAnswers(nextAnswers);
    setTimeout(() => {
      if (isLast && nextAnswers.filter(Boolean).length === screen.duels.length) {
        onSubmit(nextAnswers);
      } else if (!isLast) {
        setCurrentIndex((i) => i + 1);
        setPicked(null);
      }
    }, 280);
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setPicked(answers[currentIndex - 1] ?? null);
    }
  };

  if (!duel) return null;

  return (
    <div className="flex flex-col gap-6 tall:gap-10 w-full flex-1 justify-center py-2 tall:py-6">
      <h3 className="text-2xl tall:text-3xl font-semibold text-center text-dark_text_1 leading-snug px-2">
        {screen.title}
      </h3>
      <p className="text-center text-lg tall:text-xl text-dark_text_3">
        {t("bdpia.question.duelProgress", {
          current: currentIndex + 1,
          total: screen.duels.length,
        })}
      </p>
      <p className="text-center text-base tall:text-lg text-dark_text_4">{t("bdpia.question.duelHint")}</p>
      <div className="flex flex-col gap-4 tall:gap-6">
        <button
          type="button"
          onClick={() => choose(duel.left.value)}
          className={`min-h-[88px] tall:min-h-[120px] rounded-2xl border px-6 tall:px-8 text-lg tall:text-xl font-semibold transition ${
            picked === duel.left.value
              ? "border-blue_4 bg-blue_4/20 text-dark_text_1 ring-2 ring-blue_4/40"
              : "border-white/15 bg-dark_bg_3 text-dark_text_1 hover:bg-dark_hover_1 hover:border-white/25"
          }`}
        >
          {duel.left.label}
        </button>
        <span className="text-center text-lg tall:text-xl text-dark_text_3 font-bold">VS</span>
        <button
          type="button"
          onClick={() => choose(duel.right.value)}
          className={`min-h-[88px] tall:min-h-[120px] rounded-2xl border px-6 tall:px-8 text-lg tall:text-xl font-semibold transition ${
            picked === duel.right.value
              ? "border-blue_4 bg-blue_4/20 text-dark_text_1 ring-2 ring-blue_4/40"
              : "border-white/15 bg-dark_bg_3 text-dark_text_1 hover:bg-dark_hover_1 hover:border-white/25"
          }`}
        >
          {duel.right.label}
        </button>
      </div>
      {currentIndex > 0 ? (
        <button
          type="button"
          onClick={goPrev}
          className="min-h-[52px] tall:min-h-[60px] text-base tall:text-lg text-dark_text_3"
        >
          {t("bdpia.question.prevDuel")}
        </button>
      ) : null}
    </div>
  );
}