// Prompt selector for all modes - AI MENTOR Content OS
// Re-exports and unified constants for technique badges

import {
  INSIGHT_SYSTEM_PROMPT,
  buildInsightUserPrompt,
} from "./insight-prompt";
import { MATRIX_SYSTEM_PROMPT, buildMatrixUserPrompt } from "./matrix-prompt";
import {
  SCRIPT_SYSTEM_PROMPT,
  buildScriptUserPrompt,
  STORYTELLING_FORMULAS,
  type FormulaType,
} from "./script-prompt";
import {
  DIRECTOR_SYSTEM_PROMPT,
  buildDirectorUserPrompt,
} from "./director-prompt";
import { STYLE_SYSTEM_PROMPT, buildStyleUserPrompt } from "./style-prompt";
import type { ModeType } from "@/types";

// Re-export personality module
export {
  CREATIVE_DIRECTOR_PERSONALITY,
  STRATEGIC_THINKING_PROCESS,
  REFUSAL_GUIDELINES,
  TECHNIQUE_LABELS,
  type TechniqueKey,
} from "./personality";

// Re-export for UI components
export { STORYTELLING_FORMULAS, type FormulaType } from "./script-prompt";

// Technique badge colors for UI rendering
export const TECHNIQUE_BADGE_COLORS = {
  LAT_NHAN_THUC: {
    label: "LẬT NHẬN THỨC",
    bg: "bg-red-100",
    text: "text-red-700",
    border: "border-red-200",
    color: "#dc2626", // red-600
  },
  TAO_KHAN_HIEM: {
    label: "TẠO KHAN HIẾM",
    bg: "bg-orange-100",
    text: "text-orange-700",
    border: "border-orange-200",
    color: "#ea580c", // orange-600
  },
  BANG_CHUNG_XH: {
    label: "BẰNG CHỨNG XH",
    bg: "bg-blue-100",
    text: "text-blue-700",
    border: "border-blue-200",
    color: "#2563eb", // blue-600
  },
  GAY_TO_MO: {
    label: "GÂY TÒ MÒ",
    bg: "bg-purple-100",
    text: "text-purple-700",
    border: "border-purple-200",
    color: "#9333ea", // purple-600
  },
  GOI_TEN_NOI_DAU: {
    label: "GỌI TÊN NỖI ĐAU",
    bg: "bg-yellow-100",
    text: "text-yellow-700",
    border: "border-yellow-200",
    color: "#ca8a04", // yellow-600
  },
  HUA_HEN_KET_QUA: {
    label: "HỨA HẸN KẾT QUẢ",
    bg: "bg-green-100",
    text: "text-green-700",
    border: "border-green-200",
    color: "#16a34a", // green-600
  },
  CHOT_CAM_XUC: {
    label: "CHỐT CẢM XÚC",
    bg: "bg-pink-100",
    text: "text-pink-700",
    border: "border-pink-200",
    color: "#db2777", // pink-600
  },
  TAO_GAP_GAP: {
    label: "TẠO GẤP GÁP",
    bg: "bg-red-200",
    text: "text-red-800",
    border: "border-red-300",
    color: "#b91c1c", // red-700
  },
  CAU_HOI_TU_TU: {
    label: "CÂU HỎI TU TỪ",
    bg: "bg-purple-50",
    text: "text-purple-600",
    border: "border-purple-100",
    color: "#7c3aed", // purple-500
  },
  DOI_LAP: {
    label: "ĐỐI LẬP",
    bg: "bg-gray-100",
    text: "text-gray-700",
    border: "border-gray-200",
    color: "#4b5563", // gray-600
  },
} as const;

export type TechniqueType = keyof typeof TECHNIQUE_BADGE_COLORS;

// Helper to get badge style by Vietnamese label (for parsing AI output)
export function getTechniqueByLabel(label: string): TechniqueType | null {
  const normalizedLabel = label.toUpperCase().trim();
  for (const [key, value] of Object.entries(TECHNIQUE_BADGE_COLORS)) {
    if (value.label === normalizedLabel) {
      return key as TechniqueType;
    }
  }
  return null;
}

// Prompt types
export interface PromptResult {
  systemPrompt: string;
  userPrompt: string;
}

export interface InsightInput {
  product: string;
  audience: string;
}

export interface MatrixInput {
  insight: string;
}

export interface ScriptInput {
  title: string;
  insight: string;
  duration: number;
  formula?: FormulaType;
}

export interface DirectorInput {
  script: string;
}

export interface StyleInput {
  kolReference: string;
  script: string;
}

export type ModeInput =
  | InsightInput
  | MatrixInput
  | ScriptInput
  | DirectorInput
  | StyleInput;

export function getPromptForMode(mode: ModeType, input: ModeInput): PromptResult {
  switch (mode) {
    case "insight": {
      const { product, audience } = input as InsightInput;
      return {
        systemPrompt: INSIGHT_SYSTEM_PROMPT,
        userPrompt: buildInsightUserPrompt(product, audience),
      };
    }

    case "matrix": {
      const { insight } = input as MatrixInput;
      return {
        systemPrompt: MATRIX_SYSTEM_PROMPT,
        userPrompt: buildMatrixUserPrompt(insight),
      };
    }

    case "script": {
      const { title, insight, duration, formula = "PSR" } = input as ScriptInput;
      return {
        systemPrompt: SCRIPT_SYSTEM_PROMPT,
        userPrompt: buildScriptUserPrompt(title, insight, duration, formula),
      };
    }

    case "director": {
      const { script } = input as DirectorInput;
      return {
        systemPrompt: DIRECTOR_SYSTEM_PROMPT,
        userPrompt: buildDirectorUserPrompt(script),
      };
    }

    case "style": {
      const { kolReference, script } = input as StyleInput;
      return {
        systemPrompt: STYLE_SYSTEM_PROMPT,
        userPrompt: buildStyleUserPrompt(kolReference, script),
      };
    }

    default:
      throw new Error(`Unknown mode: ${mode}`);
  }
}
