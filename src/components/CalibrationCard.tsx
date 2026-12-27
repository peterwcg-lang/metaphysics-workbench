"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { ChartWarning, TimeCalibrationResult } from "@/lib/types";

interface CalibrationCardProps {
  calibration: TimeCalibrationResult;
  warnings: ChartWarning[];
}

export function CalibrationCard({ calibration, warnings }: CalibrationCardProps) {
  const metrics = [
    {
      label: "民用出生時間",
      value: calibration.civil_datetime,
      sub: `${calibration.location_name} (UTC${calibration.timezone_offset >= 0 ? "+" : ""}${calibration.timezone_offset})`,
    },
    {
      label: "精確 UTC 世界時",
      value: calibration.utc_iso.replace("T", " ").replace(".000Z", " Z"),
      sub: "送入西洋占星星曆引擎",
    },
    {
      label: "台灣歷史 DST 扣回",
      value: calibration.dst_applied ? "已扣回 1 小時" : "未套用扣回",
      sub: calibration.dst_rule_note,
      highlight: calibration.dst_applied,
    },
    {
      label: "經度時差 / NOAA 均時差",
      value: `${calibration.longitude_offset_minutes >= 0 ? "+" : ""}${calibration.longitude_offset_minutes}m / ${calibration.eot_minutes >= 0 ? "+" : ""}${calibration.eot_minutes}m`,
      sub: `經度 ${calibration.longitude.toFixed(4)}°E`,
    },
    {
      label: "校正後真太陽時",
      value: calibration.true_solar_datetime || "半盤降級（無時辰）",
      sub: calibration.true_solar_hour_branch || "送入八字與紫微引擎基準",
      primary: true,
    },
  ];

  return (
    <section className="bg-surface border border-[#DDE2EA] rounded-xl p-5 shadow-[0_1px_2px_rgba(20,30,48,0.04)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-prussian" />
          <h2 className="text-sm font-semibold text-ink">時間校正與星曆檢核</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-jade/10 px-2.5 py-1 text-xs font-medium text-jade">
          <CheckCircle2 className="h-3.5 w-3.5" />
          ephemeris_verified: true
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className={`rounded-lg border p-3 ${
              m.primary
                ? "border-prussian/35 bg-prussian/[0.04]"
                : m.highlight
                ? "border-ochre/40 bg-ochre/[0.05]"
                : "border-[#E6EBF2] bg-[#F9FAFC]"
            }`}
          >
            <div className="text-xs text-slateInk">{m.label}</div>
            <div
              className={`mt-1 font-mono tabular-nums text-sm font-semibold break-all ${
                m.primary ? "text-prussian" : "text-ink"
              }`}
            >
              {m.value}
            </div>
            <div className="mt-1 text-[11px] leading-snug text-slateInk line-clamp-2">
              {m.sub}
            </div>
          </div>
        ))}
      </div>

      {warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((w) => (
            <div
              key={w.code}
              className="flex items-start gap-2.5 rounded-lg border border-ochre/35 bg-ochre/[0.06] px-3.5 py-2.5 text-sm text-[#7A3805]"
            >
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-ochre" />
              <div>
                <span className="font-mono font-semibold mr-2">{w.code}</span>
                <span>{w.message}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
