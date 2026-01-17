"use client";

// Script action buttons - Copy, Export PDF, Edit, Regenerate

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ScriptActionsProps {
  content: string;
  onEdit?: () => void;
  onRegenerate?: () => void;
  className?: string;
}

export function ScriptActions({
  content,
  onEdit,
  onRegenerate,
  className,
}: ScriptActionsProps) {
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      // Dynamic import jsPDF only when needed
      const { default: jsPDF } = await import("jspdf");

      const doc = new jsPDF();

      // Set up Vietnamese font (basic ASCII for now)
      doc.setFont("helvetica");

      // Title
      doc.setFontSize(16);
      doc.text("AI MENTOR - Kich ban Video", 20, 20);

      // Content
      doc.setFontSize(10);
      const lines = doc.splitTextToSize(content, 170);
      doc.text(lines, 20, 35);

      // Save
      doc.save("kich-ban-video.pdf");
    } catch (err) {
      console.error("Failed to export PDF:", err);
      alert("Lỗi khi xuất PDF. Vui lòng thử lại.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <Button
        onClick={handleCopy}
        variant="secondary"
        size="sm"
        className="text-xs"
      >
        {copied ? "✓ Đã copy" : "📋 Copy"}
      </Button>

      <Button
        onClick={handleExportPDF}
        variant="secondary"
        size="sm"
        className="text-xs"
        disabled={exporting}
      >
        {exporting ? (
          <>
            <span className="mr-1 h-3 w-3 animate-spin rounded-full border border-gray-400 border-t-transparent" />
            Đang xuất...
          </>
        ) : (
          "📄 Export PDF"
        )}
      </Button>

      {onEdit && (
        <Button
          onClick={onEdit}
          variant="secondary"
          size="sm"
          className="text-xs"
        >
          ✏️ Sửa lại
        </Button>
      )}

      {onRegenerate && (
        <Button
          onClick={onRegenerate}
          variant="secondary"
          size="sm"
          className="text-xs"
        >
          🔄 Tạo lại
        </Button>
      )}
    </div>
  );
}
