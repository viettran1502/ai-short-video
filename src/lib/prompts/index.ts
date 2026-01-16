// Prompt selector for all modes

import {
  INSIGHT_SYSTEM_PROMPT,
  buildInsightUserPrompt,
} from "./insight-prompt";
import { MATRIX_SYSTEM_PROMPT, buildMatrixUserPrompt } from "./matrix-prompt";
import { SCRIPT_SYSTEM_PROMPT, buildScriptUserPrompt } from "./script-prompt";
import {
  DIRECTOR_SYSTEM_PROMPT,
  buildDirectorUserPrompt,
} from "./director-prompt";
import { STYLE_SYSTEM_PROMPT, buildStyleUserPrompt } from "./style-prompt";
import type { ModeType } from "@/types";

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
      const { title, insight, duration } = input as ScriptInput;
      return {
        systemPrompt: SCRIPT_SYSTEM_PROMPT,
        userPrompt: buildScriptUserPrompt(title, insight, duration),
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
