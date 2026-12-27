"use client";

import React, { useState } from "react";
import { Compass, Settings2, ChevronDown, ChevronUp, Play } from "lucide-react";
import { LOCATION_PRESETS } from "@/lib/locations";
import { BaziDayBoundary, ChartInput, Gender, HouseSystem } from "@/lib/types";

interface InputPanelProps {
  value: ChartInput;
  onChange: (next: ChartInput) => void;
  onSubmit: () => void;
  error: string | null;
}

export function InputPanel({ value, onChange, onSubmit, error }: InputPanelProps) {
  const [advancedOpen, setAdvancedOpen] = useState(true);
  const [selectedPreset, setSelectedPreset] = useState<string>("taipei");

  const handlePresetChange = (presetId: string) => {
    setSelectedPreset(presetId);
    const found = LOCATION_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    onChange({
      ...value,
      locationName: found.name,
      latitude: found.latitude,
      longitude: found.longitude,
      timezoneOffset: found.timezoneOffset,
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="bg-surface border border-[#DDE2EA] rounded-xl p-5 shadow-[0_1px_2px_rgba(20,30,48,0.04)] space-y-5"
    >
      <div className="flex items-center justify-between border-b border-[#EAEEF4] pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-prussian/10 text-prussian">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-ink">排盤參數輸入</h2>
            <p className="text-xs text-slateInk">純確定性星曆計算，零語言模型心算</p>
          </div>
        </div>
      </div>

      {/* 個案名稱 */}
      <div className="space-y-1.5">
        <label htmlFor="subject-name" className="block text-sm font-medium text-ink">
          個案名稱／代號 <span className="text-xs font-normal text-slateInk">（選填）</span>
        </label>
        <input
          id="subject-name"
          type="text"
          value={value.name || ""}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
          placeholder="未命名個案"
          className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-3 py-2 text-ink placeholder:text-slateInk/60 focus:border-prussian focus:outline-none focus:ring-2 focus:ring-prussian/20"
        />
      </div>

      {/* 生理性別 */}
      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-ink">
          生理性別 <span className="text-xs font-normal text-slateInk">（決定大運與大限順逆）</span>
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              { id: "male", label: "男（乾造）" },
              { id: "female", label: "女（坤造）" },
            ] as Array<{ id: Gender; label: string }>
          ).map((g) => {
            const active = value.gender === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onChange({ ...value, gender: g.id })}
                className={`min-h-[44px] rounded-lg border text-sm font-medium transition-colors ${
                  active
                    ? "border-prussian bg-prussian text-white"
                    : "border-[#CFD7E3] bg-white text-ink hover:bg-[#F1F4F9]"
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 出生日期與時間 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="birth-date" className="block text-sm font-medium text-ink">
            公曆出生日期
          </label>
          <input
            id="birth-date"
            type="date"
            required
            value={value.birthDate}
            onChange={(e) => onChange({ ...value, birthDate: e.target.value })}
            className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-3 py-2 font-mono tabular-nums text-ink focus:border-prussian focus:outline-none focus:ring-2 focus:ring-prussian/20"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="birth-time" className="block text-sm font-medium text-ink">
            出生時間
          </label>
          <input
            id="birth-time"
            type="time"
            disabled={Boolean(value.unknownTime)}
            value={value.birthTime || "12:00"}
            onChange={(e) => onChange({ ...value, birthTime: e.target.value })}
            className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-3 py-2 font-mono tabular-nums text-ink disabled:bg-[#EFF2F6] disabled:text-slateInk/60 focus:border-prussian focus:outline-none focus:ring-2 focus:ring-prussian/20"
          />
        </div>
      </div>

      {/* 未知時辰開關 */}
      <label className="flex items-start gap-3 rounded-lg border border-[#E4E9F1] bg-[#F9FAFC] p-3 cursor-pointer min-h-[44px]">
        <input
          type="checkbox"
          checked={Boolean(value.unknownTime)}
          onChange={(e) => onChange({ ...value, unknownTime: e.target.checked })}
          className="mt-0.5 h-5 w-5 rounded border-[#B8C4D6] text-prussian focus:ring-prussian"
        />
        <div className="text-sm leading-snug">
          <span className="font-medium text-ink">未知時辰（啟動半盤降級模式）</span>
          <p className="text-xs text-slateInk mt-0.5">
            八字僅排前三柱六字、紫微僅列生年四化、占星不計算四軸與十二宮
          </p>
        </div>
      </label>

      {/* 出生地點與座標 */}
      <div className="space-y-3 border-t border-[#EAEEF4] pt-4">
        <div className="space-y-1.5">
          <label htmlFor="location-preset" className="block text-sm font-medium text-ink">
            出生地點（快速帶入經緯度與時區）
          </label>
          <select
            id="location-preset"
            value={selectedPreset}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-3 py-2 text-ink focus:border-prussian focus:outline-none focus:ring-2 focus:ring-prussian/20"
          >
            {LOCATION_PRESETS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}（{loc.region}｜UTC{loc.timezoneOffset >= 0 ? "+" : ""}
                {loc.timezoneOffset}）
              </option>
            ))}
            <option value="custom">自訂經緯度與時區</option>
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <label htmlFor="lat" className="block text-xs font-medium text-slateInk">
              緯度 (°N)
            </label>
            <input
              id="lat"
              type="number"
              step="0.0001"
              value={value.latitude}
              onChange={(e) => {
                setSelectedPreset("custom");
                onChange({ ...value, latitude: Number(e.target.value) });
              }}
              className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-2.5 py-2 font-mono tabular-nums text-ink focus:border-prussian focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="lon" className="block text-xs font-medium text-slateInk">
              經度 (°E)
            </label>
            <input
              id="lon"
              type="number"
              step="0.0001"
              value={value.longitude}
              onChange={(e) => {
                setSelectedPreset("custom");
                onChange({ ...value, longitude: Number(e.target.value) });
              }}
              className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-2.5 py-2 font-mono tabular-nums text-ink focus:border-prussian focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="tz" className="block text-xs font-medium text-slateInk">
              UTC 時區
            </label>
            <input
              id="tz"
              type="number"
              step="0.5"
              min="-12"
              max="14"
              value={value.timezoneOffset}
              onChange={(e) => {
                setSelectedPreset("custom");
                onChange({ ...value, timezoneOffset: Number(e.target.value) });
              }}
              className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-2.5 py-2 font-mono tabular-nums text-ink focus:border-prussian focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 進階流派開關 */}
      <div className="border-t border-[#EAEEF4] pt-3">
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className="flex w-full min-h-[44px] items-center justify-between text-sm font-medium text-ink"
        >
          <span className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-slateInk" />
            進階流派與曆法口徑
          </span>
          {advancedOpen ? (
            <ChevronUp className="h-4 w-4 text-slateInk" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slateInk" />
          )}
        </button>

        {advancedOpen && (
          <div className="mt-3 space-y-3.5 rounded-lg bg-[#F8FAFC] border border-[#E6EBF2] p-3.5">
            <div className="space-y-1.5">
              <label htmlFor="bazi-boundary" className="block text-xs font-medium text-slateInk">
                八字日界線口徑
              </label>
              <select
                id="bazi-boundary"
                value={value.baziDayBoundary || "zi_zheng_00_00"}
                onChange={(e) =>
                  onChange({
                    ...value,
                    baziDayBoundary: e.target.value as BaziDayBoundary,
                  })
                }
                className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-2.5 py-2 text-ink focus:border-prussian focus:outline-none"
              >
                <option value="zi_zheng_00_00">zi_zheng_00_00（00:00 子正換日・預設）</option>
                <option value="zi_chu_23_00">zi_chu_23_00（23:00 子初換日）</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="house-system" className="block text-xs font-medium text-slateInk">
                占星宮位制標示
              </label>
              <select
                id="house-system"
                value={value.houseSystem || "whole_sign"}
                onChange={(e) =>
                  onChange({
                    ...value,
                    houseSystem: e.target.value as HouseSystem,
                  })
                }
                className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-2.5 py-2 text-ink focus:border-prussian focus:outline-none"
              >
                <option value="whole_sign">Whole Sign（整宮制基準・預設）</option>
                <option value="placidus_note">Whole Sign 基準（標註 Placidus 參考）</option>
              </select>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={value.taiwanDstAutoDeduct !== false}
                onChange={(e) =>
                  onChange({ ...value, taiwanDstAutoDeduct: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-[#B8C4D6] text-prussian focus:ring-prussian"
              />
              <span className="text-xs leading-relaxed text-ink">
                自動扣回台灣歷史夏令時間（1945–1979 年指定區間扣 1 小時）
              </span>
            </label>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-cinnabar/30 bg-cinnabar/5 px-3.5 py-2.5 text-sm text-cinnabar"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-prussian px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#163D6B] active:scale-[0.99] transition-all"
      >
        <Play className="h-4 w-4 fill-current" />
        執行確定性排盤
      </button>
    </form>
  );
}
