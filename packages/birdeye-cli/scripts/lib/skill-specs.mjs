import { discoverSpecs } from "./skill-specs/discover.mjs";
import { tokenScoringSpecs } from "./skill-specs/token-scoring.mjs";
import { tokenDataSpecs } from "./skill-specs/token-data.mjs";
import { walletSpecs } from "./skill-specs/wallet.mjs";

export const skillSpecs = {
  ...discoverSpecs,
  ...tokenScoringSpecs,
  ...tokenDataSpecs,
  ...walletSpecs,
};

const requiredFields = [
  "mechanism",
  "concept",
  "useWhen",
  "disambiguation",
  "notFor",
  "pipeline",
  "stopRule",
  "totalCuNote",
  "modes",
  "modeMatrix",
  "budgetNotes",
  "conclusionVariant",
  "conclusionSummary",
  "stepDetails",
  "deepConclusion",
  "answerChecklist",
  "displayTemplate",
  "workedInterpretation",
  "skillRules",
  "doesNotProve",
  "skillErrors",
  "related",
  "fieldsDictionary",
];

export function getSkillSpec(id) {
  const spec = skillSpecs[id];
  if (!spec) throw new Error(`Missing skill specification for: ${id}`);
  for (const key of requiredFields) {
    if (spec[key] === undefined || spec[key] === null) {
      throw new Error(`Missing required spec field ${id}.${key}`);
    }
  }
  return spec;
}
