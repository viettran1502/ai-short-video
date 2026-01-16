// Workflow types for 5 modes

export interface InsightOutput {
  product: string;
  audience: string;
  painPoints: string[];
  desires: string[];
  fears: string[];
  aspirations: string[];
  summary: string;
}

export interface MatrixOutput {
  insightSummary: string;
  titles: {
    fear: string[];
    desire: string[];
    pain: string[];
    aspiration: string[];
  };
  selectedTitles: string[];
}

export interface ScriptOutput {
  title: string;
  duration: number; // AI asks user in conversation
  hook: string;
  problem: string;
  solution: string;
  proof: string;
  cta: string;
  fullScript: string;
}

export interface DirectorOutput {
  scenes: {
    section: string;
    duration: string;
    dialogue: string;
    cameraAngle: string;
    lighting: string;
    bRoll: string[];
    props: string[];
  }[];
  equipmentNeeded: string[];
  tips: string[];
}

export interface StyleOutput {
  kolReference: string;
  originalScript: string;
  styledScript: string;
  styleNotes: {
    toneOfVoice: string;
    pacing: string;
    visualStyle: string;
    catchphrases: string[];
  };
}

export interface WorkflowState {
  insight?: InsightOutput;
  matrix?: MatrixOutput;
  script?: ScriptOutput;
  director?: DirectorOutput;
  style?: StyleOutput;
}

export type ModeType = "insight" | "matrix" | "script" | "director" | "style";
