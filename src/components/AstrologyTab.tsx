"use client";

import React from "react";
import { AstrologyResult } from "@/lib/types";

interface AstrologyTabProps {
  astrology: AstrologyResult;
}

export function AstrologyTab({ astrology }: AstrologyTabProps) {
  const angleCards = astrology.angles
    ? [
        { code: "ASC", label: "上升點（命度）", pos: astrology.angles.asc },
        { code: "DSC", label: "下降點", pos: astrology.angles.dsc },
        { code: "MC", label: "天頂", pos: astrology.angles.mc },
        { code: "IC", label: "天底", pos: astrology.angles.ic },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* 四軸摘要卡片 */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">
            四軸座標（{astrology.house_system === "whole_sign" ? "Whole Sign 整宮制" : "Whole Sign 基準"}）
          </h3>
          <span className="text-xs font-mono text-slateInk">astronomy-engine</span>
        </div>

        {astrology.angles ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {angleCards.map((a) => (
              <div
                key={a.code}
                className="rounded-xl border border-[#DDE2EA] bg-white p-3.5"
              >
                <div className="flex items-center justify-between text-xs text-slateInk">
                  <span>{a.label}</span>
                  <span className="font-mono font-semibold text-prussian">{a.code}</span>
                </div>
                <div className="mt-1.5 font-serif text-lg font-bold text-ink">
                  {a.pos.sign}
                </div>
                <div className="mt-0.5 font-mono tabular-nums text-xs text-slateInk">
                  {a.pos.degree_dms}（{a.pos.longitude.toFixed(2)}°）
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-[#C7D0DF] bg-[#F9FAFC] p-4 text-sm text-slateInk">
            {astrology.note || "未知時辰模式下不計算四軸與宮位。"}
          </div>
        )}
      </div>

      {/* 十大行星位置表 */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-ink">十大行星黃道度分與逆行標記</h3>
        <div className="overflow-x-auto rounded-xl border border-[#DDE2EA] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAEEF4] bg-[#F8FAFC] text-xs font-semibold text-slateInk">
                <th className="px-4 py-3">行星</th>
                <th className="px-4 py-3">黃道星座與度分</th>
                <th className="px-4 py-3">絕對黃經</th>
                <th className="px-4 py-3">整宮制宮位</th>
                <th className="px-4 py-3">運行狀態 / 日速</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {astrology.planets.map((pl) => (
                <tr key={pl.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">
                    <span className="mr-1.5 text-base text-prussian">{pl.symbol}</span>
                    {pl.name}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span className="font-medium text-ink mr-1.5">{pl.sign}</span>
                    <span className="font-mono tabular-nums text-xs text-slateInk">
                      {pl.degree_dms}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-xs text-slateInk whitespace-nowrap">
                    {pl.longitude.toFixed(2)}°
                  </td>
                  <td className="px-4 py-2.5 text-xs text-ink whitespace-nowrap">
                    {pl.whole_sign_house ? `第 ${pl.whole_sign_house} 宮` : "—"}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {pl.retrograde ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cinnabar/10 px-2 py-0.5 text-xs font-semibold text-cinnabar">
                        逆行 R
                        <span className="font-mono font-normal">
                          ({pl.daily_speed.toFixed(2)}°/d)
                        </span>
                      </span>
                    ) : (
                      <span className="font-mono tabular-nums text-xs text-slateInk">
                        順行 (+{pl.daily_speed.toFixed(2)}°/d)
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 主要相位列表 */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">
            主要相位與容許度（共 {astrology.aspects.length} 組）
          </h3>
          <span className="text-xs text-slateInk">依容許度由緊至寬排序</span>
        </div>

        {astrology.aspects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#CFD7E3] bg-[#F9FAFC] p-4 text-sm text-slateInk">
            此星盤無主要相位命中容許度範圍。
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {astrology.aspects.map((asp, idx) => {
              const badgeCls =
                asp.nature === "harmonious"
                  ? "bg-jade/10 text-jade border-jade/25"
                  : asp.nature === "challenging"
                  ? "bg-cinnabar/10 text-cinnabar border-cinnabar/25"
                  : "bg-prussian/10 text-prussian border-prussian/25";
              return (
                <div
                  key={`${asp.planet1}-${asp.planet2}-${idx}`}
                  className="rounded-lg border border-[#DDE2EA] bg-white px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="text-sm font-medium text-ink">
                    {asp.planet1}
                    <span className="mx-1.5 text-slateInk">×</span>
                    {asp.planet2}
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${badgeCls}`}
                    >
                      {asp.aspect}
                    </span>
                    <div className="mt-0.5 font-mono tabular-nums text-[11px] text-slateInk">
                      Orb ±{asp.orb.toFixed(2)}°
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
