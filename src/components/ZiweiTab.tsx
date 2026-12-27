"use client";

import React from "react";
import { ZiweiPalace, ZiweiResult } from "@/lib/types";

interface ZiweiTabProps {
  ziwei: ZiweiResult;
}

/**
 * 傳統紫微斗數 4×4 外圈十二宮位置映射（依地支固定方位）
 * 第一列：巳(0,0) 午(0,1) 未(0,2) 申(0,3)
 * 第二列：辰(1,0) [中宮]           酉(1,3)
 * 第三列：卯(2,0) [中宮]           戌(2,3)
 * 第四列：寅(3,0) 丑(3,1) 子(3,2) 亥(3,3)
 */
const BRANCH_GRID_POS: Record<string, string> = {
  巳: "lg:col-start-1 lg:row-start-1",
  午: "lg:col-start-2 lg:row-start-1",
  未: "lg:col-start-3 lg:row-start-1",
  申: "lg:col-start-4 lg:row-start-1",
  辰: "lg:col-start-1 lg:row-start-2",
  酉: "lg:col-start-4 lg:row-start-2",
  卯: "lg:col-start-1 lg:row-start-3",
  戌: "lg:col-start-4 lg:row-start-3",
  寅: "lg:col-start-1 lg:row-start-4",
  丑: "lg:col-start-2 lg:row-start-4",
  子: "lg:col-start-3 lg:row-start-4",
  亥: "lg:col-start-4 lg:row-start-4",
};

function mutagenBadgeClass(mutagen: string): string {
  if (mutagen === "祿") return "bg-jade text-white";
  if (mutagen === "權") return "bg-ochre text-white";
  if (mutagen === "科") return "bg-prussian text-white";
  if (mutagen === "忌") return "bg-cinnabar text-white";
  return "bg-slateInk text-white";
}

function PalaceCell({ palace }: { palace: ZiweiPalace }) {
  const isSoul = palace.name === "命宮";
  const gridPos = BRANCH_GRID_POS[palace.earthly_branch] || "";

  return (
    <div
      className={`${gridPos} rounded-lg border p-3 flex flex-col justify-between min-h-[168px] ${
        isSoul
          ? "border-prussian bg-prussian/[0.035]"
          : palace.is_body_palace
          ? "border-ochre/55 bg-ochre/[0.03]"
          : "border-[#DDE2EA] bg-white"
      }`}
    >
      {/* 上半部：主星與輔煞星 */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {palace.major_stars.length === 0 ? (
            <span className="text-xs text-slateInk/70 italic">空宮</span>
          ) : (
            palace.major_stars.map((s, idx) => (
              <span
                key={`${palace.name}-maj-${s.name}-${idx}`}
                className="inline-flex items-center gap-0.5 text-sm font-serif font-bold text-ink"
              >
                {s.name}
                {s.brightness && (
                  <span className="text-[11px] font-sans font-normal text-slateInk">
                    ({s.brightness})
                  </span>
                )}
                {s.mutagen && (
                  <span
                    className={`ml-0.5 inline-flex items-center justify-center rounded px-1 py-0 text-[10px] font-sans font-semibold leading-4 ${mutagenBadgeClass(
                      s.mutagen
                    )}`}
                  >
                    {s.mutagen}
                  </span>
                )}
              </span>
            ))
          )}
        </div>

        {palace.minor_stars.length > 0 && (
          <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-slateInk">
            {palace.minor_stars.map((s, idx) => (
              <span
                key={`${palace.name}-min-${s.name}-${idx}`}
                className="inline-flex items-center gap-0.5"
              >
                <span>{s.name}</span>
                {s.brightness && <span className="text-[10px]">({s.brightness})</span>}
                {s.mutagen && (
                  <span
                    className={`ml-0.5 rounded px-1 text-[10px] font-semibold leading-4 ${mutagenBadgeClass(
                      s.mutagen
                    )}`}
                  >
                    {s.mutagen}
                  </span>
                )}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 下半部：大限、宮名與干支 */}
      <div className="mt-3 pt-2 border-t border-[#EAEEF4] flex items-end justify-between gap-2">
        <div className="font-mono tabular-nums text-[11px] text-slateInk">
          {palace.decadal_range[0]}–{palace.decadal_range[1]} 歲
        </div>
        <div className="flex items-center gap-1.5">
          {palace.is_body_palace && (
            <span className="rounded bg-ochre/15 px-1.5 py-0.5 text-[10px] font-semibold text-ochre">
              身宮
            </span>
          )}
          <span
            className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
              isSoul ? "bg-prussian text-white" : "bg-[#EEF2F7] text-ink"
            }`}
          >
            {palace.name}
          </span>
          <span className="font-serif text-xs font-semibold text-slateInk">
            {palace.heavenly_stem}
            {palace.earthly_branch}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ZiweiTab({ ziwei }: ZiweiTabProps) {
  if (ziwei.mode === "half_year_only") {
    return (
      <div className="rounded-xl border border-dashed border-[#C7D0DF] bg-[#F9FAFC] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-bold text-ink">紫微斗數（半盤降級模式）</h3>
          <span className="text-xs font-mono text-slateInk">iztro</span>
        </div>
        <p className="text-sm text-slateInk">{ziwei.note}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="rounded-lg border border-[#DDE2EA] bg-white p-3.5">
            <div className="text-xs text-slateInk">農曆日期 / 生年干支</div>
            <div className="mt-1 font-serif text-base font-bold text-ink">
              {ziwei.lunar_date}（{ziwei.year_stem_branch}年）
            </div>
          </div>
          <div className="rounded-lg border border-[#DDE2EA] bg-white p-3.5">
            <div className="text-xs text-slateInk">生年四化</div>
            <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-medium">
              <span className="rounded bg-jade/10 text-jade px-2 py-0.5">祿：{ziwei.mutagens.lu}</span>
              <span className="rounded bg-ochre/10 text-ochre px-2 py-0.5">權：{ziwei.mutagens.quan}</span>
              <span className="rounded bg-prussian/10 text-prussian px-2 py-0.5">科：{ziwei.mutagens.ke}</span>
              <span className="rounded bg-cinnabar/10 text-cinnabar px-2 py-0.5">忌：{ziwei.mutagens.ji}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 手機／平板摘要卡（桌面版改顯示於 4x4 中宮） */}
      <div className="lg:hidden rounded-xl border border-[#DDE2EA] bg-[#F9FAFC] p-4 space-y-2.5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="font-serif text-base text-ink">
            {ziwei.five_elements_class}｜{ziwei.year_stem_branch}年
          </strong>
          <span className="text-xs text-slateInk">{ziwei.lunar_date}</span>
        </div>
        <div className="text-xs text-slateInk">
          命宮：{ziwei.soul_palace}（命主 {ziwei.soul_star}）｜身宮：{ziwei.body_palace}（身主 {ziwei.body_star}）
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs font-medium">
          <span className="rounded bg-jade/10 text-jade px-2 py-0.5">祿 {ziwei.mutagens.lu}</span>
          <span className="rounded bg-ochre/10 text-ochre px-2 py-0.5">權 {ziwei.mutagens.quan}</span>
          <span className="rounded bg-prussian/10 text-prussian px-2 py-0.5">科 {ziwei.mutagens.ke}</span>
          <span className="rounded bg-cinnabar/10 text-cinnabar px-2 py-0.5">忌 {ziwei.mutagens.ji}</span>
        </div>
      </div>

      {/* 標準十二宮 4x4 方格命盤（lg 以上為標準外圈 12 宮＋中宮，行動端自動降級為 1-2 欄） */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-4 gap-2.5">
        {/* 中宮資訊卡（桌面版固定佔 2x2 中央區） */}
        <div className="hidden lg:flex lg:col-start-2 lg:col-span-2 lg:row-start-2 lg:row-span-2 rounded-xl border border-[#CFD7E3] bg-[#F8FAFC] p-5 flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <h3 className="font-serif text-lg font-bold text-ink">紫微斗數命盤中宮</h3>
              <span className="text-xs font-mono text-slateInk">iztro</span>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <div>
                <dt className="text-xs text-slateInk">農曆生辰</dt>
                <dd className="font-medium text-ink mt-0.5">{ziwei.lunar_date}</dd>
              </div>
              <div>
                <dt className="text-xs text-slateInk">五行局</dt>
                <dd className="font-serif font-bold text-prussian mt-0.5">
                  {ziwei.five_elements_class}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slateInk">命宮 / 命主</dt>
                <dd className="font-medium text-ink mt-0.5">
                  {ziwei.soul_palace}・{ziwei.soul_star}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slateInk">身宮 / 身主</dt>
                <dd className="font-medium text-ink mt-0.5">
                  {ziwei.body_palace}・{ziwei.body_star}
                </dd>
              </div>
            </dl>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
            <div className="text-xs font-medium text-slateInk">
              生年四化（{ziwei.year_stem_branch}年）
            </div>
            <div className="grid grid-cols-4 gap-2 text-center text-xs font-semibold">
              <div className="rounded-md bg-jade/10 text-jade py-1.5">
                化祿・{ziwei.mutagens.lu}
              </div>
              <div className="rounded-md bg-ochre/10 text-ochre py-1.5">
                化權・{ziwei.mutagens.quan}
              </div>
              <div className="rounded-md bg-prussian/10 text-prussian py-1.5">
                化科・{ziwei.mutagens.ke}
              </div>
              <div className="rounded-md bg-cinnabar/10 text-cinnabar py-1.5">
                化忌・{ziwei.mutagens.ji}
              </div>
            </div>
          </div>
        </div>

        {ziwei.palaces.map((palace) => (
          <PalaceCell key={`${palace.earthly_branch}-${palace.name}`} palace={palace} />
        ))}
      </div>
    </div>
  );
}
