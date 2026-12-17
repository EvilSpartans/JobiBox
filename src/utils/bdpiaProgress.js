/**
 * Calcul de progression BDPIA (aligné sur jobissim-web BdpiaSessionService.getProgress).
 */
export function getBdpiaProgress(screenData) {
  const mode = screenData?.mode ?? "standard";
  const current = screenData?.index ?? 0;
  const total = screenData?.total ?? 1;
  const progressSteps = screenData?.progressSteps ?? [];

  let currentStep = screenData?.screen?.step ?? 1;
  let maxStep = mode === "standard" ? 3 : 4;

  if (progressSteps.length > 0) {
    maxStep = progressSteps.length;
    const moduleKey = screenData?.module?.key;
    const screenStep = screenData?.screen?.step;
    const match = progressSteps.find(
      (step) =>
        (moduleKey != null && step.moduleKey === moduleKey) ||
        step.step === screenStep,
    );
    currentStep = match?.index ?? progressSteps[0]?.index ?? 1;
  }

  const basePercent = total > 0 ? Math.round((current / total) * 100) : 0;
  const includingCurrentPercent =
    total > 0
      ? Math.round((Math.min(current + 1, total) / total) * 100)
      : 0;

  return {
    current,
    total,
    percent: Math.min(100, Math.max(basePercent, includingCurrentPercent)),
    currentStep,
    maxStep,
    mode,
    progressSteps,
  };
}