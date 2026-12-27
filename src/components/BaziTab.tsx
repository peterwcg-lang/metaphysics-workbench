"use client";

import React from "react";
import { BaziResult } from "@/lib/types";

interface BaziTabProps {
  bazi: BaziResult;
}

export function BaziTab({ bazi }: BaziTabProps) {
  const pillars = [
    bazi.pillars.year,
    bazi.pillars.month,
    bazi.pillars.day,
    bazi.pillars.hour,
  ];

  return (
    <div className="space-y-6">
      {/* 基本口徑摘要 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6EBF2] bg-[#F9FAFC] px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span>
            <span className="text-slateInk mr-1.5">日主</span>
            <strong className="font-serif text-base text-prussian">{bazi.day_master}</strong>
          </span>
          <span>
            <span className="text-slateInk mr-1.5">日界線</span>
            <strong className="font-mono text-xs bg-white border border-[#DDE2EA] px-2 py-0.5 rounded">
              {bazi.day_boundary_rule === "zi_chu_23_00"
                ? "23:00 子初換日"
                : "00:00 子正換日"}
            </strong>
          </span>
          {bazi.start_luck_detail && (
            <span>
              <span className="text-slateInk mr-1.5">起運</span>
              <strong className="text-ink">{bazi.start_luck_detail}</strong>
            </span>
          )}
        </div>
        <span className="text-xs text-slateInk font-mono">lunar-typescript</span>
      </div>

      {/* 四柱表 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {pillars.map((p, idx) => {
          const fallbackLabel = ["年柱", "月柱", "日柱", "時柱"][idx];
          if (!p) {
            return (
              <div
                key={fallbackLabel}
                className="rounded-xl border border-dashed border-[#C7D0DF] bg-[#F8FAFC] p-4 flex flex-col items-center justify-center text-center min-h-[220px]"
              >
                <div className="text-xs font-medium text-slateInk mb-2">{fallbackLabel}</div>
                <div className="font-serif text-xl text-slateInk/60">時辰未知</div>
                <p className="text-xs text-slateInk mt-2 leading-relaxed">
                  半盤降級模式
                  <br />
                  不推算時柱與大運
                </p>
              </div>
            );
          }

          const isDay = p.label === "日柱";
          return (
            <div
              key={p.label}
              className={`rounded-xl border p-4 flex flex-col justify-between ${
                isDay
                  ? "border-prussian/45 bg-prussian/[0.03]"
                  : "border-[#DDE2EA] bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#EAEEF4] pb-2">
                  <span className="text-xs font-semibold text-slateInk">{p.label}</span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      isDay
                        ? "bg-prussian text-white"
                        : "bg-[#EEF2F7] text-ink"
                    }`}
                  >
                    {p.ten_god}
                  </span>
                </div>

                {/* 天干地支大字 */}
                <div className="my-4 flex flex-col items-center justify-center gap-1">
                  <div className="font-serif text-4xl font-bold tracking-wider text-ink leading-none">
                    {p.stem}
                  </div>
                  <div className="font-serif text-4xl font-bold tracking-wider text-prussian leading-none mt-1">
                    {p.branch}
                  </div>
                </div>

                {/* 藏干與十神 */}
                <div className="space-y-1.5 border-t border-[#EAEEF4] pt-3">
                  <div className="text-[11px] font-medium text-slateInk">地支藏干</div>
                  <div className="space-y-1">
                    {p.hidden_stems.map((h, hIdx) => (
                      <div
                        key={`${p.label}-${h.stem}-${hIdx}`}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="font-serif font-semibold text-ink">{h.stem}</span>
                        <span className="text-slateInk">{h.ten_god}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 旬空與納音 */}
              <div className="mt-3 pt-2.5 border-t border-[#EAEEF4] flex items-center justify-between text-xs text-slateInk">
                <span>
                  旬空：<strong className="text-ink font-medium">{p.xunkong}</strong>
                </span>
                <span className="truncate max-w-[96px]" title={p.nayin}>
                  {p.nayin}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 八步大運時間軸 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">八步大運時間軸</h3>
          {bazi.start_luck_age !== null && (
            <span className="text-xs text-slateInk font-mono tabular-nums">
              起運虛歲：{bazi.start_luck_age} 歲
            </span>
          )}
        </div>

        {bazi.dayun.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#CFD7E3] bg-[#F9FAFC] p-4 text-sm text-slateInk">
            {bazi.note || "目前無大運資料。"}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5">
            {bazi.dayun.map((dy) => (
              <div
                key={dy.index}
                className="rounded-lg border border-[#DDE2EA] bg-white p-3 text-center hover:border-prussian/45 transition-colors"
              >
                <div className="text-[11px] text-slateInk font-mono">第 {dy.index} 步</div>
                <div className="mt-1 font-serif text-2xl font-bold text-ink">{dy.ganzhi}</div>
                <div className="mt-0.5 text-xs font-medium text-prussian">{dy.stem_ten_god}</div>
                <div className="mt-2 pt-2 border-t border-[#EEF2F7] font-mono tabular-nums text-[11px] text-slateInk space-y-0.5">
                  <div>
                    {dy.start_age}–{dy.end_age} 歲
                  </div>
                  <div>
                    {dy.start_year}–{dy.end_year}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
