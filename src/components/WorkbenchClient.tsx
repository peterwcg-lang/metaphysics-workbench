"use client";

import React, { useMemo, useState } from "react";
import { Compass, Grid2X2, Hash, Sparkles, Star } from "lucide-react";
import { generateUnifiedChart } from "@/lib/chartEngine";
import { ChartInput, UnifiedChartResult } from "@/lib/types";
import { AstrologyTab } from "./AstrologyTab";
import { BaziTab } from "./BaziTab";
import { CalibrationCard } from "./CalibrationCard";
import { ExportDrawer } from "./ExportDrawer";
import { InputPanel } from "./InputPanel";
import { NumerologyTab } from "./NumerologyTab";
import { ZiweiTab } from "./ZiweiTab";

type ActiveTab = "bazi" | "ziwei" | "astrology" | "numerology";

const DEFAULT_INPUT: ChartInput = {
  name: "範例個案",
  gender: "female",
  birthDate: "1990-05-15",
  birthTime: "14:30",
  unknownTime: false,
  locationName: "台北市",
  latitude: 25.033,
  longitude: 121.5654,
  timezoneOffset: 8,
  baziDayBoundary: "zi_zheng_00_00",
  taiwanDstAutoDeduct: true,
  houseSystem: "whole_sign",
};

export function WorkbenchClient() {
  const [formInput, setFormInput] = useState<ChartInput>(DEFAULT_INPUT);
  const [activeTab, setActiveTab] = useState<ActiveTab>("bazi");
  const [error, setError] = useState<string | null>(null);
  const [chart, setChart] = useState<UnifiedChartResult>(() =>
    generateUnifiedChart(DEFAULT_INPUT)
  );

  const handleCalculate = () => {
    try {
      const next = generateUnifiedChart(formInput);
      setChart(next);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "排盤參數驗證失敗，請檢查輸入。");
    }
  };

  const tabs = useMemo(
    () => [
      { id: "bazi" as const, label: "子平八字", icon: Compass },
      { id: "ziwei" as const, label: "紫微斗數", icon: Grid2X2 },
      { id: "astrology" as const, label: "西洋占星", icon: Star },
      { id: "numerology" as const, label: "全字圖", icon: Hash },
    ],
    []
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* 頂部工作台標頭 */}
      <header className="sticky top-0 z-30 border-b border-[#DDE2EA] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-prussian text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-serif text-lg sm:text-xl font-bold text-ink leading-tight">
                多體系命理確定性排盤工作台
              </h1>
              <p className="text-xs text-slateInk">
                計算與解盤分離｜八字・紫微・占星純事實星曆層與 API 串接
              </p>
            </div>
          </div>

          <ExportDrawer chart={chart} />
        </div>
      </header>

      {/* 主體雙欄工作區 */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 左欄：輸入面板 */}
          <div className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24">
            <InputPanel
              value={formInput}
              onChange={setFormInput}
              onSubmit={handleCalculate}
              error={error}
            />
          </div>

          {/* 右欄：時間校正卡片 ＋ 三大體系分頁籤 */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-5 min-w-0">
            <CalibrationCard
              calibration={chart.time_calibration}
              warnings={chart.meta.warnings}
            />

            <section className="bg-surface border border-[#DDE2EA] rounded-xl shadow-[0_1px_2px_rgba(20,30,48,0.04)] overflow-hidden">
              {/* 頁籤導覽 */}
              <div
                role="tablist"
                aria-label="命理排盤體系切換"
                className="flex items-center border-b border-[#DDE2EA] bg-[#F8FAFC] px-3 pt-2 gap-1 overflow-x-auto"
              >
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                        active
                          ? "border-prussian text-prussian bg-white rounded-t-lg"
                          : "border-transparent text-slateInk hover:text-ink"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}

                <div className="ml-auto hidden sm:flex items-center gap-2 pr-2 pb-1 text-xs text-slateInk">
                  <span>個案：{chart.meta.subject_name}</span>
                  <span>｜</span>
                  <span>{chart.meta.gender === "male" ? "男" : "女"}</span>
                </div>
              </div>

              {/* 頁籤內容 */}
              <div className="p-5">
                {activeTab === "bazi" && <BaziTab bazi={chart.bazi} />}
                {activeTab === "ziwei" && <ZiweiTab ziwei={chart.ziwei} />}
                {activeTab === "astrology" && <AstrologyTab astrology={chart.astrology} />}
                {activeTab === "numerology" && (
                  <NumerologyTab numerology={chart.numerology_hologram} />
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
