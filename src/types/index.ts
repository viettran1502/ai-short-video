// ============================================
// UNIFIED WORKFLOW TYPES
// Single AI with 5 Modes in continuous conversation
// ============================================

export type ModeType = "insight" | "matrix" | "script" | "director" | "style";

// Detailed data structures for each workflow step
export interface InsightData {
  summary: string;
  positioning: string;
  audience: string;
  painPoints: string[];
  desires: string[];
  marketInsights: string[];
  competitorMistakes: string[];
  strategy: string;
  userConfirmed: boolean;
}

export interface MatrixIdea {
  number: number;
  title: string;
  logic: string;
}

export interface MatrixData {
  trafficIdeas: MatrixIdea[];
  conversionIdeas: MatrixIdea[];
  brandingIdeas: MatrixIdea[];
  selectedIdea: number | null;
  selectedIdeaTitle: string | null;
  selectedIdeaCategory: "traffic" | "conversion" | "branding" | null;
}

export interface ScriptScene {
  time: string;
  speaker: string;
  setting: string;
  camera: string;
  dialogue: string;
  emotion: string;
  action: string;
  technique: string;
}

export interface ScriptData {
  title: string;
  duration: number;
  formula: string;
  category: string;
  scenes: ScriptScene[];
  fullScript: string;
  analysis: string;
}

export interface DirectorData {
  storyboard: string;
  equipment: string[];
  tips: string[];
  scenes: Array<{
    sceneNumber: number;
    description: string;
    cameraAngle: string;
    lighting: string;
    props: string[];
  }>;
}

export interface StyleData {
  kolReference: string;
  originalScript: string;
  styledScript: string;
  styleNotes: string;
}

// Chat message in unified conversation
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  mode?: ModeType; // Which mode generated this message
}

// Main unified workflow state
export interface UnifiedWorkflowState {
  currentMode: ModeType;
  completedSteps: ModeType[];
  insightData: InsightData | null;
  matrixData: MatrixData | null;
  scriptData: ScriptData | null;
  directorData: DirectorData | null;
  styleData: StyleData | null;
  messages: ChatMessage[]; // Single continuous conversation
}

// Legacy types for backward compatibility
export interface WorkflowState {
  insight?: InsightData;
  matrix?: MatrixData;
  script?: ScriptData;
  director?: DirectorData;
  style?: StyleData;
}

// ============================================
// IP PROFILE TYPES
// ============================================

export interface IPProfile {
  // Basic info
  name: string;
  industry: string;
  mainProduct: string;
  priceRange: string;
  location: string;

  // Customer info
  customerAge: string;
  customerGender: string;
  mainPainPoint: string;
  mainDesire: string;

  // Style preferences
  tone: "funny" | "expert" | "friendly";
  catchphrases: string[];
}

// ============================================
// UI TYPES
// ============================================

export type LayoutMode = "full" | "chat-only" | "preview-only";

export interface LayoutState {
  sidebarCollapsed: boolean;
  previewVisible: boolean;
  mobileView: "chat" | "preview";
}

export interface ThinkingStep {
  id: string;
  title: string;
  content: string;
  status: "pending" | "in_progress" | "completed";
}

export interface QuickReply {
  id: string;
  label: string;
  action: string;
  variant?: "primary" | "secondary";
}

// ============================================
// AGENT/MODE CONFIGURATION
// ============================================

// Legacy agent config for 5-mode workflow
export interface AgentConfig {
  id: ModeType;
  name: string;
  title: string;
  avatar: string;
  color: string;
  bgColor: string;
  borderColor: string;
  greeting: string;
  description: string;
  personality: string;
}

// Base agent display config (used by ChatMessage)
export interface BaseAgentDisplay {
  bgColor: string;
  avatar?: string;
}

// Workspace agent config for new dashboard system
export interface WorkspaceAgentConfig extends BaseAgentDisplay {
  id: string;
  name: string;
  description: string;
  category: string;
  color: string;
  borderColor: string;
  systemPrompt: string;
  greeting: string;
  placeholder: string;
  quickReplies: Array<{ id: string; label: string; message: string }>;
}

// ============================================
// SCRIPT PRODUCTION TYPES
// ============================================

export interface ScriptTableRow {
  section: string;
  speaker: "host" | "staff" | "customer" | "voiceover";
  speakerName?: string;
  setting: string;
  position: string;
  dialogue: string;
  emotion: string;
  action: string;
  technique?: string;
  duration?: string;
}

export type SpeakerRole = {
  id: string;
  label: string;
  description: string;
};

export type ProductionSetting = {
  id: string;
  label: string;
  purpose: string;
};

// ============================================
// LEGACY OUTPUT TYPES (for backward compatibility)
// ============================================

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
  duration: number;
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
