import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "../bdpiaDemoCarousel.css";

const SLIDES_BY_DEMO = {
  slider_visual: [
    { kind: "slider", labelKey: "lblSlider", badgeKey: "badgeSlide", hintKey: "hintSlider" },
    { kind: "cards", labelKey: "lblVisual", badgeKey: "badgeClick", hintKey: "hintCards" },
  ],
  slider_checkbox: [
    { kind: "slider", labelKey: "lblSlider", badgeKey: "badgeSlide", hintKey: "hintSlider" },
    { kind: "cards", labelKey: "lblVisual", badgeKey: "badgeClick", hintKey: "hintCards" },
  ],
  swipe_duel: [
    { kind: "swipe", labelKey: "lblSwipe", badgeKey: "badgeYesno", hintKey: "hintSwipe" },
    { kind: "duel", labelKey: "lblDuel", badgeKey: "badgeOne", hintKey: "hintDuel" },
  ],
  ranking_duel: [
    { kind: "swipe", labelKey: "lblSwipe", badgeKey: "badgeYesno", hintKey: "hintSwipe" },
    { kind: "duel", labelKey: "lblDuel", badgeKey: "badgeOne", hintKey: "hintDuel" },
  ],
  scenario_adjective: [
    { kind: "scenario", labelKey: "lblScenario", badgeKey: "badgeMulti", hintKey: "hintScenario" },
    { kind: "adjectives", labelKey: "lblAdj", badgeKey: "badge5max", hintKey: "hintAdj" },
  ],
  aptitude_full: [
    { kind: "aptitude_matrix", labelKey: "lblMatrix", badgeKey: "badge13", hintKey: "hintMatrix" },
    { kind: "aptitude_series", labelKey: "lblSeries", badgeKey: "badge23", hintKey: "hintSeries" },
    { kind: "aptitude_analogy", labelKey: "lblAnalogy", badgeKey: "badge33", hintKey: "hintAnalogy" },
  ],
  aptitude: [
    { kind: "aptitude_series", labelKey: "lblSeries", badgeKey: "badgeThink", hintKey: "hintSeries" },
  ],
};

const DEFAULT_SLIDES = SLIDES_BY_DEMO.slider_visual;
const SLIDE_MS = 6200;

const SCENARIO_QUESTIONS = [
  {
    textKey: "scen1Text",
    optKeys: ["scen1O0", "scen1O1", "scen1O2", "scen1O3"],
  },
  {
    textKey: "scen2Text",
    optKeys: ["scen2O0", "scen2O1", "scen2O2", "scen2O3"],
  },
];

const CARD_OPTS = [
  { emoji: "🌿", labelKey: "cardNature" },
  { emoji: "🏙️", labelKey: "cardCity" },
  { emoji: "🎨", labelKey: "cardCreative" },
  { emoji: "⚙️", labelKey: "cardTech" },
  { emoji: "🤝", labelKey: "cardSocial" },
  { emoji: "📦", labelKey: "cardLogistics" },
];

const ADJ_OPTS = ["adj0", "adj1", "adj2", "adj3", "adj4", "adj5"];
const MATRIX_CELLS = ["2", "4", "8", "3", "6", "12", "5", "10", "?"];
const MATRIX_OPTS = ["15", "18", "20", "25"];
const SERIES_OPTS = [72, 96, 64, 80];
const ANALOGY_OPTS = ["analogy0", "analogy1", "analogy2", "analogy3"];

function timelineFor(kind) {
  switch (kind) {
    case "slider":
      return [
        { at: 200, actions: [{ type: "move", x: 32, y: 62 }] },
        { at: 700, actions: [{ type: "slider", value: 28 }] },
        { at: 1400, actions: [{ type: "move", x: 68, y: 62 }] },
        { at: 1900, actions: [{ type: "slider", value: 72 }] },
        { at: 2800, actions: [{ type: "move", x: 48, y: 62 }] },
        { at: 3300, actions: [{ type: "slider", value: 55 }] },
      ];
    case "cards":
      return [
        { at: 300, actions: [{ type: "move", x: 18, y: 58 }] },
        { at: 900, actions: [{ type: "click" }, { type: "cardSel", indices: [0] }] },
        { at: 1800, actions: [{ type: "move", x: 50, y: 58 }] },
        { at: 2400, actions: [{ type: "click" }, { type: "cardSel", indices: [0, 2] }] },
        { at: 3400, actions: [{ type: "move", x: 82, y: 58 }] },
        { at: 4000, actions: [{ type: "click" }, { type: "cardSel", indices: [0, 2, 5] }] },
      ];
    case "swipe":
      return [
        { at: 200, actions: [{ type: "move", x: 50, y: 48 }] },
        { at: 900, actions: [{ type: "move", x: 78, y: 72 }] },
        { at: 1500, actions: [{ type: "click" }, { type: "swipe", side: "yes" }] },
        { at: 2600, actions: [{ type: "swipe", side: null }, { type: "move", x: 22, y: 72 }] },
        { at: 3300, actions: [{ type: "click" }, { type: "swipe", side: "no" }] },
      ];
    case "duel":
      return [
        { at: 200, actions: [{ type: "move", x: 50, y: 55 }] },
        { at: 900, actions: [{ type: "move", x: 22, y: 62 }] },
        { at: 1500, actions: [{ type: "click" }, { type: "duelSel", side: 0 }] },
        { at: 2800, actions: [{ type: "duelSel", side: null }, { type: "move", x: 78, y: 62 }] },
        { at: 3500, actions: [{ type: "click" }, { type: "duelSel", side: 1 }] },
      ];
    case "scenario":
      return [
        { at: 200, actions: [{ type: "move", x: 28, y: 68 }] },
        { at: 1000, actions: [{ type: "click" }, { type: "scenarioSel", index: 0 }] },
        { at: 2200, actions: [{ type: "scenarioQ", index: 1 }, { type: "move", x: 50, y: 40 }] },
        { at: 3000, actions: [{ type: "move", x: 72, y: 68 }] },
        { at: 3600, actions: [{ type: "click" }, { type: "scenarioSel", index: 1 }] },
      ];
    case "adjectives":
      return [
        { at: 300, actions: [{ type: "move", x: 22, y: 58 }] },
        { at: 900, actions: [{ type: "click" }, { type: "adjSel", indices: [0] }] },
        { at: 1700, actions: [{ type: "move", x: 48, y: 58 }] },
        { at: 2300, actions: [{ type: "click" }, { type: "adjSel", indices: [0, 2] }] },
        { at: 3200, actions: [{ type: "move", x: 72, y: 58 }] },
        { at: 3800, actions: [{ type: "click" }, { type: "adjSel", indices: [0, 2, 4] }] },
      ];
    case "aptitude_matrix":
      return [
        { at: 400, actions: [{ type: "move", x: 38, y: 78 }] },
        { at: 1600, actions: [{ type: "click" }, { type: "aptSel", index: 2 }] },
      ];
    case "aptitude_series":
      return [
        { at: 400, actions: [{ type: "move", x: 62, y: 72 }] },
        { at: 1600, actions: [{ type: "click" }, { type: "aptSel", index: 1 }] },
      ];
    case "aptitude_analogy":
      return [
        { at: 400, actions: [{ type: "move", x: 22, y: 72 }] },
        { at: 1600, actions: [{ type: "click" }, { type: "aptSel", index: 0 }] },
      ];
    default:
      return [];
  }
}

export default function BdpiaDemoGuidedCarousel({ demoType = "slider_visual" }) {
  const { t } = useTranslation();
  const dk = (key) => t(`bdpia.question.demo.${key}`);

  const slides = useMemo(
    () => SLIDES_BY_DEMO[demoType] ?? DEFAULT_SLIDES,
    [demoType],
  );

  const [index, setIndex] = useState(0);
  const [cursorX, setCursorX] = useState(50);
  const [cursorY, setCursorY] = useState(55);
  const [cursorClick, setCursorClick] = useState(false);
  const [sliderVal, setSliderVal] = useState(42);
  const [cardSel, setCardSel] = useState([]);
  const [swipeFlash, setSwipeFlash] = useState(null);
  const [duelSel, setDuelSel] = useState(null);
  const [scenarioSel, setScenarioSel] = useState(null);
  const [scenarioQ, setScenarioQ] = useState(0);
  const [adjSel, setAdjSel] = useState([]);
  const [aptSel, setAptSel] = useState(null);

  const loopTimerRef = useRef(null);
  const stepTimersRef = useRef([]);

  const current = slides[index % slides.length] ?? slides[0];

  const clearSteps = useCallback(() => {
    for (const id of stepTimersRef.current) clearTimeout(id);
    stepTimersRef.current = [];
  }, []);

  const resetState = useCallback(() => {
    setCursorX(50);
    setCursorY(42);
    setCursorClick(false);
    setSliderVal(42);
    setCardSel([]);
    setSwipeFlash(null);
    setDuelSel(null);
    setScenarioSel(null);
    setScenarioQ(0);
    setAdjSel([]);
    setAptSel(null);
  }, []);

  const applyActions = useCallback((actions) => {
    for (const a of actions) {
      switch (a.type) {
        case "move":
          setCursorX(a.x);
          setCursorY(a.y);
          break;
        case "click":
          setCursorClick(true);
          stepTimersRef.current.push(
            setTimeout(() => setCursorClick(false), 140),
          );
          break;
        case "slider":
          setSliderVal(a.value);
          break;
        case "cardSel":
          setCardSel(a.indices);
          break;
        case "swipe":
          setSwipeFlash(a.side);
          break;
        case "duelSel":
          setDuelSel(a.side);
          break;
        case "scenarioSel":
          setScenarioSel(a.index);
          break;
        case "scenarioQ":
          setScenarioQ(a.index);
          setScenarioSel(null);
          break;
        case "adjSel":
          setAdjSel(a.indices);
          break;
        case "aptSel":
          setAptSel(a.index);
          break;
        default:
          break;
      }
    }
  }, []);

  const restartEffects = useCallback(() => {
    clearSteps();
    resetState();
    const kind = slides[index % slides.length]?.kind;
    if (!kind) return;
    for (const step of timelineFor(kind)) {
      stepTimersRef.current.push(
        setTimeout(() => applyActions(step.actions), step.at),
      );
    }
  }, [applyActions, clearSteps, index, resetState, slides]);

  const stopAll = useCallback(() => {
    if (loopTimerRef.current) {
      clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    clearSteps();
  }, [clearSteps]);

  useEffect(() => {
    setIndex(0);
  }, [demoType]);

  useEffect(() => {
    restartEffects();
  }, [index, restartEffects]);

  useEffect(() => {
    if (loopTimerRef.current) {
      clearInterval(loopTimerRef.current);
    }
    loopTimerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, SLIDE_MS);
    return () => {
      if (loopTimerRef.current) clearInterval(loopTimerRef.current);
    };
  }, [demoType, slides.length]);

  useEffect(() => () => stopAll(), [stopAll]);

  const goTo = (i) => {
    setIndex(i);
  };

  const demoAria = (slide) =>
    t("bdpia.question.demo.aria", { label: dk(slide.labelKey) });

  const renderSlide = () => {
    switch (current.kind) {
      case "slider":
        return (
          <div className="gdemo__slider-row">
            <span className="gdemo__pole">{dk("poleVague")}</span>
            <div className="gdemo__slider-wrap">
              <input
                type="range"
                className="gdemo__slider"
                min={0}
                max={100}
                step={1}
                value={sliderVal}
                readOnly
                tabIndex={-1}
                aria-hidden
              />
            </div>
            <span className="gdemo__pole">{dk("poleClear")}</span>
          </div>
        );
      case "cards":
        return (
          <div className="gdemo__cards">
            {CARD_OPTS.map((opt, i) => (
              <div
                key={opt.labelKey}
                className={`gdemo__card${cardSel.includes(i) ? " gdemo__card--sel" : ""}`}
              >
                <span>{opt.emoji}</span>
                <span>{dk(opt.labelKey)}</span>
              </div>
            ))}
          </div>
        );
      case "swipe":
        return (
          <>
            <div
              className={`gdemo__statement${
                swipeFlash === "yes"
                  ? " gdemo__statement--yes"
                  : swipeFlash === "no"
                    ? " gdemo__statement--no"
                    : ""
              }`}
            >
              {dk("swipeStmt")}
            </div>
            <div className="gdemo__swipe-row">
              <span
                className={`gdemo__pill gdemo__pill--no${
                  swipeFlash === "no" ? " gdemo__pill--active" : ""
                }`}
              >
                {dk("notReally")}
              </span>
              <span
                className={`gdemo__pill gdemo__pill--yes${
                  swipeFlash === "yes" ? " gdemo__pill--active" : ""
                }`}
              >
                {dk("fitsMe")}
              </span>
            </div>
          </>
        );
      case "duel":
        return (
          <>
            <p className="gdemo__duel-progress">
              {t("bdpia.question.demo.duelN", { current: 1, total: 2 })}
            </p>
            <div className="gdemo__duel">
              <div
                className={`gdemo__duel-btn${
                  duelSel === 0 ? " gdemo__duel-btn--sel" : ""
                }${duelSel !== null && duelSel !== 0 ? " gdemo__duel-btn--dim" : ""}`}
              >
                {dk("terrain")}
              </div>
              <div className="gdemo__vs">
                <span>VS</span>
              </div>
              <div
                className={`gdemo__duel-btn${
                  duelSel === 1 ? " gdemo__duel-btn--sel" : ""
                }${duelSel !== null && duelSel !== 1 ? " gdemo__duel-btn--dim" : ""}`}
              >
                {dk("office")}
              </div>
            </div>
          </>
        );
      case "scenario": {
        const sq = SCENARIO_QUESTIONS[scenarioQ];
        return (
          <>
            <div className="gdemo__box">{dk(sq.textKey)}</div>
            <div className="gdemo__opts">
              {sq.optKeys.map((o, i) => (
                <div
                  key={o}
                  className={`gdemo__opt${scenarioSel === i ? " gdemo__opt--sel" : ""}`}
                >
                  {dk(o)}
                </div>
              ))}
            </div>
          </>
        );
      }
      case "adjectives":
        return (
          <div className="gdemo__adj">
            {ADJ_OPTS.map((a, i) => (
              <div
                key={a}
                className={`gdemo__chip${adjSel.includes(i) ? " gdemo__chip--sel" : ""}`}
              >
                {dk(a)}
              </div>
            ))}
          </div>
        );
      case "aptitude_matrix":
        return (
          <>
            <div className="gdemo__matrix">
              {MATRIX_CELLS.map((cell, ci) => (
                <div
                  key={ci}
                  className={`gdemo__matrix-cell${cell === "?" ? " gdemo__matrix-cell--q" : ""}`}
                >
                  {cell}
                </div>
              ))}
            </div>
            <div className="gdemo__opts gdemo__opts--row">
              {MATRIX_OPTS.map((n, i) => (
                <div
                  key={n}
                  className={`gdemo__opt gdemo__opt--sm${aptSel === i ? " gdemo__opt--sel" : ""}`}
                >
                  {n}
                </div>
              ))}
            </div>
          </>
        );
      case "aptitude_series":
        return (
          <>
            <div className="gdemo__series">3 · 6 · 12 · 24 · 48 · ?</div>
            <div className="gdemo__opts gdemo__opts--row">
              {SERIES_OPTS.map((n, i) => (
                <div
                  key={n}
                  className={`gdemo__opt gdemo__opt--sm${aptSel === i ? " gdemo__opt--sel" : ""}`}
                >
                  {n}
                </div>
              ))}
            </div>
          </>
        );
      case "aptitude_analogy":
        return (
          <>
            <div className="gdemo__series">{dk("analogyStem")}</div>
            <div className="gdemo__opts gdemo__opts--row">
              {ANALOGY_OPTS.map((n, i) => (
                <div
                  key={n}
                  className={`gdemo__opt gdemo__opt--sm${aptSel === i ? " gdemo__opt--sel" : ""}`}
                >
                  {dk(n)}
                </div>
              ))}
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="gdemo w-full max-w-full overflow-hidden">
      <div className="gdemo__stage">
        <div
          className={`gdemo__cursor${cursorClick ? " gdemo__cursor--click" : ""}`}
          style={{ left: `${cursorX}%`, top: `${cursorY}%` }}
          aria-hidden
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 3l14 8.5-6.2 1.6L9.5 21 5 3z"
              fill="#e8eaed"
              stroke="#1e293b"
              strokeWidth="1.2"
            />
          </svg>
        </div>
        <div className="gdemo__header">
          <p className="gdemo__label">{dk(current.labelKey)}</p>
          <span className="gdemo__badge">{dk(current.badgeKey)}</span>
        </div>
        <p className="gdemo__hint">{dk(current.hintKey)}</p>
        {renderSlide()}
      </div>
      <div className="gdemo__dots">
        {slides.map((s, i) => (
          <button
            key={`${s.kind}-${s.badgeKey}`}
            type="button"
            className={`gdemo__dot${i === index ? " gdemo__dot--on" : ""}`}
            onClick={() => goTo(i)}
            aria-label={demoAria(s)}
          />
        ))}
      </div>
    </div>
  );
}