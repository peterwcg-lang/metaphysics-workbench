"use client";

import React from "react";
import { NumerologyHologramResult } from "@/lib/types";

interface NumerologyTabProps {
  numerology: NumerologyHologramResult;
}

export function NumerologyTab({ numerology }: NumerologyTabProps) {
  const { digits: d, inner_seven: inn, outer_groups: og, key_codes: kc } = numerology;

  return (
    <div className="space-y-6">
      {/* 頂部主性格與關鍵碼總覽 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-prussian/45 bg-prussian/[0.04] p-4">
          <div className="text-xs text-slateInk">主性格（O 碼）</div>
          <div className="mt-1 font-serif text-3xl font-bold text-prussian tabular-nums">
            {numerology.main_personality}
            <span className="ml-1 text-sm font-sans font-medium">號人</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-slateInk">
            M({inn.M}) + N({inn.N}) = O({inn.O})
          </div>
        </div>

        <div className="rounded-xl border border-[#DDE2EA] bg-white p-4">
          <div className="text-xs text-slateInk">坐鎮碼（內心根基）</div>
          <div className="mt-1 font-serif text-3xl font-bold text-ink tabular-nums">
            {kc.anchor_code}
          </div>
          <div className="mt-1 font-mono text-[11px] text-slateInk">{kc.anchor_formula}</div>
        </div>

        <div className="rounded-xl border border-[#DDE2EA] bg-white p-4">
          <div className="text-xs text-slateInk">潛意識碼</div>
          <div className="mt-1 font-serif text-3xl font-bold text-ink tabular-nums">
            {kc.subconscious_code}
          </div>
          <div className="mt-1 font-mono text-[11px] text-slateInk">{kc.subconscious_formula}</div>
        </div>

        <div className="rounded-xl border border-[#DDE2EA] bg-white p-4">
          <div className="text-xs text-slateInk">外心碼（人際外在）</div>
          <div className="mt-1 font-serif text-3xl font-bold text-ink tabular-nums">
            {kc.outer_heart_code}
          </div>
          <div className="mt-1 font-mono text-[11px] text-slateInk">{kc.outer_heart_formula}</div>
        </div>
      </div>

      {/* 倒三角生命密碼結構視覺圖 ＋ 外三組 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* 左：內七碼層級結構 */}
        <div className="xl:col-span-7 rounded-xl border border-[#DDE2EA] bg-[#F9FAFC] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EBF2] pb-2.5">
            <h3 className="text-sm font-semibold text-ink">內七碼推演結構（公曆 {numerology.birth_date_gregorian}）</h3>
            <span className="text-xs font-mono text-slateInk">純縮減加法 (1–9)</span>
          </div>

          {/* 原始八位數：日AB 月CD 年EFGH */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="rounded-lg bg-white border border-[#DDE2EA] py-2 px-1">
              <div className="text-[10px] text-slateInk">日 (A, B)</div>
              <div className="font-mono text-base font-semibold text-ink tabular-nums">
                {d.A} + {d.B}
              </div>
            </div>
            <div className="rounded-lg bg-white border border-[#DDE2EA] py-2 px-1">
              <div className="text-[10px] text-slateInk">月 (C, D)</div>
              <div className="font-mono text-base font-semibold text-ink tabular-nums">
                {d.C} + {d.D}
              </div>
            </div>
            <div className="rounded-lg bg-white border border-[#DDE2EA] py-2 px-1">
              <div className="text-[10px] text-slateInk">世紀 (E, F)</div>
              <div className="font-mono text-base font-semibold text-ink tabular-nums">
                {d.E} + {d.F}
              </div>
            </div>
            <div className="rounded-lg bg-white border border-[#DDE2EA] py-2 px-1">
              <div className="text-[10px] text-slateInk">年份 (G, H)</div>
              <div className="font-mono text-base font-semibold text-ink tabular-nums">
                {d.G} + {d.H}
              </div>
            </div>
          </div>

          {/* 第一層：I J K L */}
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { k: "I", v: inn.I },
              { k: "J", v: inn.J },
              { k: "K", v: inn.K },
              { k: "L", v: inn.L },
            ].map((item) => (
              <div
                key={item.k}
                className="rounded-lg bg-white border border-[#CFD7E3] py-2.5 shadow-[0_1px_1px_rgba(0,0,0,0.03)]"
              >
                <div className="text-[11px] font-mono text-slateInk">{item.k}</div>
                <div className="font-serif text-2xl font-bold text-ink tabular-nums">{item.v}</div>
              </div>
            ))}
          </div>

          {/* 第二層：M N */}
          <div className="grid grid-cols-2 gap-4 px-4 sm:px-10 text-center">
            <div className="rounded-lg bg-white border border-prussian/30 py-2.5">
              <div className="text-[11px] font-mono text-slateInk">M (I+J)</div>
              <div className="font-serif text-2xl font-bold text-prussian tabular-nums">{inn.M}</div>
            </div>
            <div className="rounded-lg bg-white border border-prussian/30 py-2.5">
              <div className="text-[11px] font-mono text-slateInk">N (K+L)</div>
              <div className="font-serif text-2xl font-bold text-prussian tabular-nums">{inn.N}</div>
            </div>
          </div>

          {/* 頂點：O 主性格 */}
          <div className="flex justify-center">
            <div className="w-44 rounded-xl bg-prussian text-white py-3 text-center shadow-sm">
              <div className="text-[11px] font-mono text-white/80">O 主性格 (M+N)</div>
              <div className="font-serif text-3xl font-bold tabular-nums">{inn.O}</div>
            </div>
          </div>
        </div>

        {/* 右：外三組 ＋ 流年主性格 */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-xl border border-[#DDE2EA] bg-white p-4 space-y-3">
            <h3 className="text-sm font-semibold text-ink">外三組人生階段密碼</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between rounded-lg bg-[#F8FAFC] border border-[#E6EBF2] px-3.5 py-2.5">
                <div>
                  <div className="font-semibold text-ink">21–40 歲（青壯年）</div>
                  <div className="font-mono text-xs text-slateInk">
                    X(I+M)={og.age_21_40.X} ｜ W(J+M)={og.age_21_40.W}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-mono text-slateInk block">S (X+W)</span>
                  <span className="font-serif text-xl font-bold text-prussian tabular-nums">
                    {og.age_21_40.S}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-[#F8FAFC] border border-[#E6EBF2] px-3.5 py-2.5">
                <div>
                  <div className="font-semibold text-ink">41–60 歲（中壯年）</div>
                  <div className="font-mono text-xs text-slateInk">
                    P(M+O)={og.age_41_60.P} ｜ Q(N+O)={og.age_41_60.Q}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-mono text-slateInk block">R (Q+P)</span>
                  <span className="font-serif text-xl font-bold text-prussian tabular-nums">
                    {og.age_41_60.R}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-[#F8FAFC] border border-[#E6EBF2] px-3.5 py-2.5">
                <div>
                  <div className="font-semibold text-ink">61 歲後（晚年）</div>
                  <div className="font-mono text-xs text-slateInk">
                    V(K+N)={og.age_61_plus.V} ｜ U(L+N)={og.age_61_plus.U}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-mono text-slateInk block">T (V+U)</span>
                  <span className="font-serif text-xl font-bold text-prussian tabular-nums">
                    {og.age_61_plus.T}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 目標流年主性格 */}
          <div className="rounded-xl border border-[#DDE2EA] bg-white p-4 space-y-3">
            <h3 className="text-sm font-semibold text-ink">目標流年主性格（2026–2027）</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {numerology.annual_main_personalities.map((ay) => (
                <div
                  key={ay.year}
                  className="rounded-lg border border-jade/30 bg-jade/[0.04] p-3"
                >
                  <div className="text-xs font-mono text-slateInk">{ay.year} 流年</div>
                  <div className="mt-1 font-serif text-2xl font-bold text-jade tabular-nums">
                    {ay.main_personality}
                    <span className="ml-1 text-xs font-sans font-medium">號流年</span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-slateInk leading-snug">
                    M({inn.M}) + N({ay.year_code_n}) = {ay.main_personality}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 12 組聯合密碼 */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">12 組聯合密碼</h3>
          <span className="text-xs text-slateInk">內三角 3 組 ＋ 外三組各 3 組</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
          {numerology.joint_codes_12.map((jc) => (
            <div
              key={jc.index}
              className="rounded-lg border border-[#DDE2EA] bg-white p-3 text-center hover:border-prussian/45 transition-colors"
            >
              <div className="flex items-center justify-between text-[10px] text-slateInk">
                <span className="font-mono">#{jc.index}</span>
                <span>{jc.group}</span>
              </div>
              <div className="mt-1.5 font-mono text-lg font-bold text-ink tracking-wider tabular-nums">
                {jc.code}
              </div>
              <div className="mt-0.5 text-[11px] font-mono text-slateInk">
                {jc.label} ({jc.formula})
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
