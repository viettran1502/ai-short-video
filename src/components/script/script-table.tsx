"use client";

// Script table component - 3 column director-style script table
// Columns: Góc máy & Bối cảnh | Lời thoại | Hành động & Nhãn kỹ thuật

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { TechniqueBadge } from "./technique-badge";

interface ScriptRow {
  cameraAngle: string;
  dialogue: string;
  action: string;
  techniques: string[];
  duration?: string;
}

interface ScriptTableProps {
  content: string; // Raw markdown table content from AI
  className?: string;
}

export function ScriptTable({ content, className }: ScriptTableProps) {
  const rows = useMemo(() => parseScriptTable(content), [content]);

  if (rows.length === 0) {
    return (
      <div className={cn("text-center py-8 text-gray-500", className)}>
        Chưa có kịch bản
      </div>
    );
  }

  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-gray-50">
            <th className="border border-gray-200 px-3 py-2 text-left font-medium text-gray-700 w-1/4">
              📹 Góc máy & Bối cảnh
            </th>
            <th className="border border-gray-200 px-3 py-2 text-left font-medium text-gray-700 w-1/2">
              💬 Lời thoại (Khẩu ngữ)
            </th>
            <th className="border border-gray-200 px-3 py-2 text-left font-medium text-gray-700 w-1/4">
              ✋ Hành động & Nhãn KT
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={index}
              className={cn(
                "transition-colors",
                index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
              )}
            >
              {/* Camera angle & context */}
              <td className="border border-gray-200 px-3 py-2 align-top">
                <div className="space-y-1">
                  <div className="font-medium text-gray-900">
                    {row.cameraAngle}
                  </div>
                  {row.duration && (
                    <div className="text-xs text-gray-500">
                      ⏱️ {row.duration}
                    </div>
                  )}
                </div>
              </td>

              {/* Dialogue */}
              <td className="border border-gray-200 px-3 py-2 align-top">
                <div className="text-gray-800 whitespace-pre-wrap">
                  {row.dialogue.startsWith('"') && row.dialogue.endsWith('"') ? (
                    <span className="italic">{row.dialogue}</span>
                  ) : (
                    `"${row.dialogue}"`
                  )}
                </div>
              </td>

              {/* Action & techniques */}
              <td className="border border-gray-200 px-3 py-2 align-top">
                <div className="space-y-2">
                  <div className="text-gray-700">{row.action}</div>
                  {row.techniques.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {row.techniques.map((technique, i) => (
                        <TechniqueBadge key={i} technique={technique} />
                      ))}
                    </div>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Parse markdown table into structured rows
function parseScriptTable(content: string): ScriptRow[] {
  const rows: ScriptRow[] = [];

  // Find table in content
  const tableMatch = content.match(/\|[^\n]+\|(?:\n\|[^\n]+\|)+/g);
  if (!tableMatch) return rows;

  const tableContent = tableMatch[0];
  const lines = tableContent.split("\n").filter((line) => line.trim());

  // Skip header and separator rows
  const dataLines = lines.slice(2);

  for (const line of dataLines) {
    // Split by | and clean up
    const cells = line
      .split("|")
      .map((cell) => cell.trim())
      .filter((cell) => cell);

    if (cells.length >= 3) {
      // Extract techniques from action column
      const actionText = cells[2] || "";
      const techniqueMatches = actionText.match(/\[([^\]]+)\]/g) || [];
      const techniques = techniqueMatches.map((m) => m.slice(1, -1));

      // Clean action text (remove technique brackets)
      const cleanAction = actionText.replace(/\[([^\]]+)\]/g, "").trim();

      // Extract duration from camera angle
      const cameraText = cells[0] || "";
      const durationMatch = cameraText.match(/⏱️?\s*(\d+\s*giây)/);
      const duration = durationMatch ? durationMatch[1] : undefined;

      rows.push({
        cameraAngle: cameraText.replace(/⏱️?\s*\d+\s*giây/g, "").trim(),
        dialogue: cells[1] || "",
        action: cleanAction,
        techniques,
        duration,
      });
    }
  }

  return rows;
}

// Utility to detect if content contains a script table
export function hasScriptTable(content: string): boolean {
  return /\|\s*Góc máy|Bối cảnh\s*\|.*\|.*\|/i.test(content);
}
