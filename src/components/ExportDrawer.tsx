"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Download, FileCode2, FileText, X } from "lucide-react";
import { exportChartToJson, exportChartToMarkdown } from "@/lib/exporters";
import { UnifiedChartResult } from "@/lib/types";

interface ExportDrawerProps {
  chart: UnifiedChartResult;
}

export function ExportDrawer({ chart }: ExportDrawerProps) {
  const [drawerFormat, setDrawerFormat] = useState<"md" | "json" | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const mdContent = useMemo(() => exportChartToMarkdown(chart), [chart]);
  const jsonContent = useMemo(() => exportChartToJson(chart), [chart]);

  const safeName = (chart.meta.subject_name || "未命名個案").replace(/[\\/:*?"<>|]/g, "_");

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleCopy = async (format: "md" | "json") => {
    const content = format === "md" ? mdContent : jsonContent;
    try {
      await navigator.clipboard.writeText(content);
      showToast(format === "md" ? "已複製 Markdown 事實檔" : "已複製標準 JSON");
    } catch {
      showToast("複製失敗，請改用預覽抽屜手動全選複製");
    }
  };

  const handleDownload = (format: "md" | "json") => {
    const content = format === "md" ? mdContent : jsonContent;
    const mime =
      format === "md"
        ? "text/markdown;charset=utf-8"
        : "application/json;charset=utf-8";
    const filename = `${safeName}_chart.${format}`;
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`已下載 ${filename}`);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setDrawerFormat("md")}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-prussian bg-prussian px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#163D6B] transition-colors"
        >
          <FileText className="h-4 w-4" />
          Markdown 事實檔
        </button>

        <button
          type="button"
          onClick={() => setDrawerFormat("json")}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#CFD7E3] bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-ink hover:bg-[#F1F4F9] transition-colors"
        >
          <FileCode2 className="h-4 w-4 text-prussian" />
          標準 JSON
        </button>
      </div>

      {/* 操作回饋 Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* 預覽與匯出抽屜 */}
      {drawerFormat && (
        <div className="fixed inset-0 z-40 flex justify-end bg-ink/40 backdrop-blur-[1px]">
          <div className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DDE2EA] px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-ink">
                  {drawerFormat === "md"
                    ? `Markdown 事實檔預覽（${safeName}_chart.md）`
                    : `標準 JSON 契約預覽（${safeName}_chart.json）`}
                </h3>
                <p className="text-xs text-slateInk mt-0.5">
                  {drawerFormat === "md"
                    ? "含 provisional: false 與 ephemeris_verified: true，可直接貼入 AI 筆記本"
                    : "嚴格符合 meta / time_calibration / bazi / ziwei / astrology 五大欄位契約"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerFormat(null)}
                aria-label="關閉預覽抽屜"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slateInk hover:bg-[#F1F4F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEEF4] bg-[#F8FAFC] px-5 py-3">
              <div className="inline-flex rounded-lg border border-[#CFD7E3] bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setDrawerFormat("md")}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-medium ${
                    drawerFormat === "md"
                      ? "bg-prussian text-white"
                      : "text-slateInk hover:text-ink"
                  }`}
                >
                  Markdown (.md)
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerFormat("json")}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-medium ${
                    drawerFormat === "json"
                      ? "bg-prussian text-white"
                      : "text-slateInk hover:text-ink"
                  }`}
                >
                  JSON (.json)
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(drawerFormat)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#CFD7E3] bg-white px-3 text-xs font-medium text-ink hover:bg-[#F1F4F9]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  一鍵複製
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(drawerFormat)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-prussian px-3 text-xs font-medium text-white hover:bg-[#163D6B]"
                >
                  <Download className="h-3.5 w-3.5" />
                  下載檔案
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5 bg-[#FAFBFD]">
              <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink">
                {drawerFormat === "md" ? mdContent : jsonContent}
              </pre>
            </div>

            <div className="border-t border-[#EAEEF4] bg-[#F8FAFC] px-5 py-3 text-xs text-slateInk">
              外部系統串接端點：
              <code className="ml-1.5 rounded bg-white border border-[#DDE2EA] px-1.5 py-0.5 font-mono text-ink">
                POST /api/chart
              </code>
              （支援 <code className="font-mono">?format=markdown</code> 直接回傳事實檔）
            </div>
          </div>
        </div>
      )}
    </>
  );
}
