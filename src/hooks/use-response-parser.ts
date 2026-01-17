// Response parser hook - parses AI responses to extract structured data
// Updates workflow state based on AI output patterns

import { useCallback } from "react";
import { useWorkflow } from "@/contexts/workflow-context";
import type { ModeType, InsightData, MatrixData, MatrixIdea, ScriptData } from "@/types";

// Pattern matchers for different response types
const PATTERNS = {
  // Insight patterns
  insightSummary: /📋\s*TÓM TẮT HIỂU BIẾT|INSIGHT TỔNG KẾT|TÓM TẮT IP/i,
  painPoints: /NỖI ĐAU|PAIN POINTS?|VẤN ĐỀ CHÍNH/i,
  desires: /KHÁT KHAO|DESIRES?|MONG MUỐN/i,

  // Matrix patterns
  trafficIdeas: /🚀\s*LƯU LƯỢNG|TRAFFIC|NHÓM LƯU LƯỢNG/i,
  conversionIdeas: /💰\s*CHUYỂN ĐỔI|CONVERSION|NHÓM CHUYỂN ĐỔI/i,
  brandingIdeas: /🌟\s*NHÂN HIỆU|BRANDING|NHÓM NHÂN HIỆU/i,

  // Script patterns
  scriptTable: /KỊCH BẢN|SCRIPT|BẢNG KỊCH BẢN/i,
  analysis: /PHÂN TÍCH|ANALYSIS|ĐÁNH GIÁ/i,

  // User confirmation patterns
  userConfirm: /đúng rồi|chính xác|ok|đồng ý|tiếp tục|xác nhận/i,
  ideaSelection: /(?:số|ý tưởng|kịch bản|chọn)\s*(\d+)/i,
};

export function useResponseParser() {
  const { state, updateInsightData, updateMatrixData, updateScriptData, confirmInsight, selectIdea } =
    useWorkflow();

  // Parse insight response
  const parseInsightResponse = useCallback(
    (response: string): Partial<InsightData> | null => {
      if (!PATTERNS.insightSummary.test(response)) {
        return null;
      }

      const data: Partial<InsightData> = {
        summary: "",
        painPoints: [],
        desires: [],
        marketInsights: [],
        competitorMistakes: [],
        userConfirmed: false,
      };

      // Extract summary (first paragraph after header)
      const summaryMatch = response.match(/📋[^\n]*\n+([^\n]+)/);
      if (summaryMatch) {
        data.summary = summaryMatch[1].trim();
      }

      // Extract pain points (bullet list after header)
      const painSection = response.match(/(?:NỖI ĐAU|PAIN POINTS?)[^\n]*\n((?:[-•]\s*[^\n]+\n?)+)/i);
      if (painSection) {
        data.painPoints = painSection[1]
          .split("\n")
          .filter((line) => line.trim().match(/^[-•]/))
          .map((line) => line.replace(/^[-•]\s*/, "").trim());
      }

      // Extract desires
      const desireSection = response.match(/(?:KHÁT KHAO|DESIRES?|MONG MUỐN)[^\n]*\n((?:[-•]\s*[^\n]+\n?)+)/i);
      if (desireSection) {
        data.desires = desireSection[1]
          .split("\n")
          .filter((line) => line.trim().match(/^[-•]/))
          .map((line) => line.replace(/^[-•]\s*/, "").trim());
      }

      return data;
    },
    []
  );

  // Parse matrix response (20 ideas in 3 categories)
  const parseMatrixResponse = useCallback(
    (response: string): Partial<MatrixData> | null => {
      // Check if response contains matrix content
      if (!PATTERNS.trafficIdeas.test(response) && !PATTERNS.conversionIdeas.test(response)) {
        return null;
      }

      const extractIdeas = (section: string, startNum: number = 1): MatrixIdea[] => {
        const ideas: MatrixIdea[] = [];
        // Match numbered ideas: "1. Title" or "1) Title" or "- Title"
        const matches = section.matchAll(/(?:(\d+)[.)\s]+|[-•]\s*)(.+?)(?:\n|$)/g);
        let num = startNum;
        for (const match of matches) {
          const number = match[1] ? parseInt(match[1]) : num++;
          const title = match[2].trim();
          if (title && title.length > 5) {
            // Extract logic if present (after colon or dash)
            const logicMatch = title.match(/(.+?)(?:\s*[-:]\s*(.+))?$/);
            ideas.push({
              number,
              title: logicMatch ? logicMatch[1].trim() : title,
              logic: logicMatch?.[2] || "",
            });
          }
        }
        return ideas;
      };

      const data: Partial<MatrixData> = {
        trafficIdeas: [],
        conversionIdeas: [],
        brandingIdeas: [],
      };

      // Extract traffic ideas (usually 1-7)
      const trafficMatch = response.match(
        /(?:🚀\s*LƯU LƯỢNG|TRAFFIC)[^\n]*\n([\s\S]*?)(?=💰|🌟|CHUYỂN ĐỔI|NHÂN HIỆU|$)/i
      );
      if (trafficMatch) {
        data.trafficIdeas = extractIdeas(trafficMatch[1], 1);
      }

      // Extract conversion ideas (usually 8-14)
      const conversionMatch = response.match(
        /(?:💰\s*CHUYỂN ĐỔI|CONVERSION)[^\n]*\n([\s\S]*?)(?=🌟|NHÂN HIỆU|$)/i
      );
      if (conversionMatch) {
        data.conversionIdeas = extractIdeas(conversionMatch[1], 8);
      }

      // Extract branding ideas (usually 15-20)
      const brandingMatch = response.match(/(?:🌟\s*NHÂN HIỆU|BRANDING)[^\n]*\n([\s\S]*?)$/i);
      if (brandingMatch) {
        data.brandingIdeas = extractIdeas(brandingMatch[1], 15);
      }

      return data;
    },
    []
  );

  // Parse script response
  const parseScriptResponse = useCallback(
    (response: string): Partial<ScriptData> | null => {
      if (!PATTERNS.scriptTable.test(response)) {
        return null;
      }

      const data: Partial<ScriptData> = {
        fullScript: response,
        scenes: [],
        analysis: "",
      };

      // Extract analysis section
      const analysisMatch = response.match(/(?:PHÂN TÍCH|ANALYSIS|ĐÁNH GIÁ)[^\n]*\n([\s\S]*?)$/i);
      if (analysisMatch) {
        data.analysis = analysisMatch[1].trim();
      }

      return data;
    },
    []
  );

  // Parse user input for confirmations/selections
  const parseUserInput = useCallback(
    (input: string, currentMode: ModeType): void => {
      const lowerInput = input.toLowerCase();

      // Check for insight confirmation
      if (currentMode === "insight" && PATTERNS.userConfirm.test(lowerInput)) {
        confirmInsight();
        return;
      }

      // Check for idea selection
      if (currentMode === "matrix") {
        const ideaMatch = input.match(PATTERNS.ideaSelection);
        if (ideaMatch) {
          const ideaNumber = parseInt(ideaMatch[1]);
          if (ideaNumber >= 1 && ideaNumber <= 20) {
            // Determine category based on idea number
            let category: "traffic" | "conversion" | "branding" = "traffic";
            let title = `Ý tưởng số ${ideaNumber}`;

            if (state.matrixData) {
              if (ideaNumber <= 7) {
                category = "traffic";
                const idea = state.matrixData.trafficIdeas.find((i) => i.number === ideaNumber);
                if (idea) title = idea.title;
              } else if (ideaNumber <= 14) {
                category = "conversion";
                const idea = state.matrixData.conversionIdeas.find((i) => i.number === ideaNumber);
                if (idea) title = idea.title;
              } else {
                category = "branding";
                const idea = state.matrixData.brandingIdeas.find((i) => i.number === ideaNumber);
                if (idea) title = idea.title;
              }
            }

            selectIdea(ideaNumber, title, category);
          }
        }
      }
    },
    [state.matrixData, confirmInsight, selectIdea]
  );

  // Main parse function - analyze response and update state
  const parseResponse = useCallback(
    (response: string, mode: ModeType): void => {
      switch (mode) {
        case "insight": {
          const insightData = parseInsightResponse(response);
          if (insightData && Object.keys(insightData).length > 0) {
            updateInsightData(insightData);
          }
          break;
        }
        case "matrix": {
          const matrixData = parseMatrixResponse(response);
          if (matrixData && Object.keys(matrixData).length > 0) {
            updateMatrixData(matrixData);
          }
          break;
        }
        case "script": {
          const scriptData = parseScriptResponse(response);
          if (scriptData && Object.keys(scriptData).length > 0) {
            updateScriptData(scriptData);
          }
          break;
        }
        default:
          break;
      }
    },
    [parseInsightResponse, parseMatrixResponse, parseScriptResponse, updateInsightData, updateMatrixData, updateScriptData]
  );

  return {
    parseResponse,
    parseUserInput,
    parseInsightResponse,
    parseMatrixResponse,
    parseScriptResponse,
  };
}
