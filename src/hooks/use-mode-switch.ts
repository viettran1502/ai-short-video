// Mode switching hook with prerequisites checking
// Validates workflow state before allowing mode transitions

import { useCallback } from "react";
import { useWorkflow } from "@/contexts/workflow-context";
import type { ModeType } from "@/types";

// Mode display names
const MODE_NAMES: Record<ModeType, string> = {
  insight: "Phân tích IP",
  matrix: "Ma trận Ý tưởng",
  script: "Viết Kịch bản",
  director: "Đạo diễn",
  style: "Phong cách",
};

// Mode switching command templates
const MODE_COMMANDS: Record<ModeType, (state: ReturnType<typeof useWorkflow>["state"]) => string> = {
  insight: () => "Hãy phân tích IP của tôi dựa trên thông tin đã có.",
  matrix: () => "Dựa trên Insight đã xác nhận, hãy đưa ra 20 ý tưởng tiêu đề.",
  script: (state) =>
    `Hãy viết kịch bản chi tiết cho ý tưởng số ${state.matrixData?.selectedIdea || 1}.`,
  director: () => "Hãy đưa ra hướng dẫn quay chi tiết cho kịch bản vừa viết.",
  style: () => "Tôi muốn điều chỉnh phong cách kịch bản.",
};

export interface ModeSwitchResult {
  success: boolean;
  message?: string;
}

export function useModeSwitch() {
  const { state, switchMode, addMessage } = useWorkflow();

  // Check if prerequisites are met for switching to a mode
  const checkPrerequisites = useCallback(
    (newMode: ModeType): { canSwitch: boolean; message?: string } => {
      switch (newMode) {
        case "insight":
          // Always allowed to switch to insight
          return { canSwitch: true };

        case "matrix":
          // Need confirmed insight first
          if (!state.insightData?.userConfirmed) {
            return {
              canSwitch: false,
              message:
                "⚠️ Bạn cần hoàn thành bước Insight trước. Tôi cần hiểu về IP của bạn đã. Hãy xác nhận insight bằng cách nói 'đúng rồi' hoặc bổ sung thêm thông tin.",
            };
          }
          return { canSwitch: true };

        case "script":
          // Need selected idea from matrix first
          if (!state.matrixData?.selectedIdea) {
            return {
              canSwitch: false,
              message:
                "⚠️ Bạn cần chọn 1 ý tưởng từ Ma trận trước. Gõ số ý tưởng bạn muốn triển khai (ví dụ: 'số 1' hoặc 'viết kịch bản số 5').",
            };
          }
          return { canSwitch: true };

        case "director":
          // Need script first
          if (!state.scriptData?.fullScript) {
            return {
              canSwitch: false,
              message:
                "⚠️ Bạn cần có kịch bản trước khi tôi hướng dẫn quay. Hãy hoàn thành bước Viết Kịch bản trước.",
            };
          }
          return { canSwitch: true };

        case "style":
          // Need script first (optional, can also use for customization)
          if (!state.scriptData?.fullScript) {
            return {
              canSwitch: false,
              message:
                "⚠️ Bạn cần có kịch bản trước khi điều chỉnh phong cách. Hãy hoàn thành bước Viết Kịch bản trước.",
            };
          }
          return { canSwitch: true };

        default:
          return { canSwitch: true };
      }
    },
    [state]
  );

  // Handle mode switch with prerequisites checking
  const handleModeSwitch = useCallback(
    (newMode: ModeType): ModeSwitchResult => {
      // Check if already in this mode
      if (state.currentMode === newMode) {
        return { success: true };
      }

      // Check prerequisites
      const { canSwitch, message } = checkPrerequisites(newMode);

      if (!canSwitch) {
        // Add system message explaining why mode switch failed
        addMessage({
          role: "assistant",
          content: message || "Không thể chuyển mode.",
          mode: state.currentMode,
        });
        return { success: false, message };
      }

      // Switch mode
      switchMode(newMode);

      // Inject mode command into chat
      const commandText = MODE_COMMANDS[newMode](state);
      addMessage({
        role: "user",
        content: `[Chuyển sang ${MODE_NAMES[newMode]}] ${commandText}`,
        mode: newMode,
      });

      return { success: true };
    },
    [state, switchMode, addMessage, checkPrerequisites]
  );

  // Get available next modes (modes that can be switched to)
  const getAvailableModes = useCallback((): ModeType[] => {
    const modes: ModeType[] = ["insight"]; // Always available

    if (state.insightData?.userConfirmed) {
      modes.push("matrix");
    }

    if (state.matrixData?.selectedIdea) {
      modes.push("script");
    }

    if (state.scriptData?.fullScript) {
      modes.push("director", "style");
    }

    return modes;
  }, [state]);

  // Get suggested next mode based on workflow state
  const getSuggestedNextMode = useCallback((): ModeType | null => {
    if (!state.insightData?.userConfirmed) {
      return "insight";
    }
    if (!state.matrixData?.selectedIdea) {
      return "matrix";
    }
    if (!state.scriptData?.fullScript) {
      return "script";
    }
    if (!state.directorData?.storyboard) {
      return "director";
    }
    return null; // All modes completed
  }, [state]);

  return {
    handleModeSwitch,
    checkPrerequisites,
    getAvailableModes,
    getSuggestedNextMode,
    currentMode: state.currentMode,
  };
}
