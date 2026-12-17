import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

const BLOCK_COLORS = { A: "#f59e0b", B: "#7c3aed", C: "#14b8a6" };

function isMatrix(q) {
  return Array.isArray(q.grid);
}
function isSeries(q) {
  return Array.isArray(q.series);
}

export default function BdpiaAptitude({ screen, onSubmit }) {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState({});
  const [globalIndex, setGlobalIndex] = useState(0);

  useEffect(() => {
    setAnswers({});
    setGlobalIndex(0);
  }, [screen.key]);

  const allQuestions = useMemo(
    () =>
      (screen.blocks ?? []).flatMap((b) =>
        (b.questions ?? []).map((q) => ({ block: b, question: q })),
      ),
    [screen.blocks],
  );

  const totalQ = allQuestions.length;
  const current = allQuestions[globalIndex];
  const isLastQ = globalIndex === totalQ - 1;

  const canSubmit = useMemo(
    () => Object.keys(answers).length === totalQ,
    [answers, totalQ],
  );

  const selectAnswer = (blockId, q, value) => {
    const key = `${blockId}_${q.id}`;
    setAnswers((a) => ({
      ...a,
      [key]: { value: String(value), correct: false, elapsed: 0 },
    }));
    if (!isLastQ) {
      setTimeout(() => setGlobalIndex((i) => i + 1), 300);
    } else if (Object.keys(answers).length + 1 >= totalQ) {
      setTimeout(() => doSubmit({ ...answers, [key]: { value: String(value), correct: false, elapsed: 0 } }), 300);
    }
  };

  const doSubmit = (finalAnswers) => {
    const ans = finalAnswers ?? answers;
    const result = {};
    for (const block of screen.blocks ?? []) {
      result[block.id] = (block.questions ?? []).map((q) => {
        const a = ans[`${block.id}_${q.id}`];
        return {
          id: q.id,
          value: a?.value ?? "",
          correct: a?.correct ?? false,
          elapsed: 0,
        };
      });
    }
    onSubmit(result);
  };

  if (!current) return null;

  const { block, question: q } = current;
  const color = BLOCK_COLORS[block.id] ?? "#5d87ff";
  const choices = q.choices ?? [];

  return (
    <div className="flex flex-col gap-5 tall:gap-8 w-full min-h-0 flex-1 py-2 tall:py-4">
      <div className="flex items-center gap-3 tall:gap-4 rounded-xl bg-dark_bg_3 p-4 tall:p-6 border border-white/10">
        <span
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold"
          style={{ background: color }}
        >
          {block.id}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg tall:text-xl font-semibold text-dark_text_1">{block.title}</p>
          <p className="text-sm tall:text-base text-dark_text_3">{block.subtitle}</p>
        </div>
        <span className="text-sm text-dark_text_3">
          {globalIndex + 1} / {totalQ}
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
        {isMatrix(q) ? (
          <div>
            <p className="text-sm text-dark_text_3 mb-3">{t("bdpia.question.aptMatrixHint")}</p>
            <div className="inline-grid gap-1">
              {q.grid.map((row, ri) => (
                <div key={ri} className="flex gap-1">
                  {row.map((cell, ci) => (
                    <div
                      key={ci}
                      className="w-12 h-12 flex items-center justify-center rounded-lg bg-dark_bg_4 text-dark_text_1 font-semibold"
                    >
                      {cell !== null ? cell : "?"}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {isSeries(q) ? (
          <div>
            <p className="text-sm text-dark_text_3 mb-3">{t("bdpia.question.aptSeriesHint")}</p>
            <div className="flex flex-wrap items-center gap-2 text-xl tall:text-2xl">
              {q.series.map((n, i) => (
                <React.Fragment key={i}>
                  <span className="font-semibold text-dark_text_1">{n}</span>
                  <span className="text-dark_text_3">→</span>
                </React.Fragment>
              ))}
              <span className="font-bold text-blue_4">?</span>
            </div>
          </div>
        ) : null}
        {typeof q.stem === "string" ? (
          <div>
            <p className="text-sm text-dark_text_3 mb-2">{t("bdpia.question.aptVerbalHint")}</p>
            <p className="text-lg tall:text-xl text-dark_text_1">{q.stem}</p>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3 tall:gap-4 mt-6 tall:mt-8">
          {choices.map((choice) => {
            const key = `${block.id}_${q.id}`;
            const selected = answers[key]?.value === String(choice);
            return (
              <button
                key={String(choice)}
                type="button"
                onClick={() => selectAnswer(block.id, q, choice)}
                className={`min-h-[56px] tall:min-h-[72px] rounded-xl border text-lg tall:text-xl font-medium text-dark_text_1 ${
                  selected
                    ? "border-blue_4 bg-blue_4/15"
                    : "border-white/15 bg-dark_bg_3 hover:bg-dark_hover_1"
                }`}
              >
                {choice}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          disabled={globalIndex === 0}
          onClick={() => setGlobalIndex((i) => i - 1)}
          className="min-h-[48px] px-4 text-dark_text_3 disabled:opacity-30"
        >
          {t("bdpia.question.prevQuestion")}
        </button>
        {isLastQ ? (
          <button
            type="button"
            onClick={() => canSubmit && doSubmit()}
            className="flex-1 min-h-[56px] tall:min-h-[72px] rounded-2xl bg-blue_4 text-lg tall:text-xl font-semibold text-white disabled:opacity-40"
            disabled={!canSubmit}
          >
            {t("bdpia.question.finish")}
          </button>
        ) : (
          <button
            type="button"
            disabled={!answers[`${block.id}_${q.id}`]}
            onClick={() => setGlobalIndex((i) => i + 1)}
            className="flex-1 min-h-[56px] tall:min-h-[72px] rounded-2xl border border-white/15 text-lg tall:text-xl text-dark_text_1 disabled:opacity-30"
          >
            {t("bdpia.question.next")}
          </button>
        )}
      </div>
    </div>
  );
}