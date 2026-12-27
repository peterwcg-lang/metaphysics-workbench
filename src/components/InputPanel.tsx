"use client";

import React, { useState } from "react";
import {
  Compass,
  Settings2,
  ChevronDown,
  ChevronUp,
  Play,
  Search,
  MapPin,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { LOCATION_PRESETS, LOCATION_REGIONS } from "@/lib/locations";
import { BaziDayBoundary, ChartInput, Gender, HouseSystem } from "@/lib/types";

interface InputPanelProps {
  value: ChartInput;
  onChange: (next: ChartInput) => void;
  onSubmit: () => void;
  error: string | null;
}

interface GeoCandidate {
  id: string;
  label: string;
  sublabel: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number;
}

/**
 * 由 IANA 時區名稱（如 Asia/Taipei、America/New_York）計算標準 UTC 偏移小時
 */
function ianaToStandardUtcOffset(ianaTz: string): number {
  try {
    // 取 1 月 1 日（北半球非夏令時間基準）計算該地標準時區偏移
    const refDate = new Date(Date.UTC(2025, 0, 1, 12, 0, 0));
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: ianaTz,
      timeZoneName: "shortOffset",
    }).formatToParts(refDate);
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value || "";
    const m = tzPart.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!m) return 0;
    const sign = m[1] === "-" ? -1 : 1;
    const hrs = Number(m[2]);
    const mins = Number(m[3] || 0);
    return sign * (hrs + mins / 60);
  } catch {
    return 8;
  }
}

export function InputPanel({ value, onChange, onSubmit, error }: InputPanelProps) {
  const [advancedOpen, setAdvancedOpen] = useState(true);
  const [selectedPreset, setSelectedPreset] = useState<string>("taipei");

  const [geoQuery, setGeoQuery] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoResults, setGeoResults] = useState<GeoCandidate[]>([]);

  const handlePresetChange = (presetId: string) => {
    setSelectedPreset(presetId);
    setGeoResults([]);
    setGeoError(null);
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

  const applyCandidate = (c: GeoCandidate) => {
    setSelectedPreset("custom");
    setGeoResults([]);
    setGeoError(null);
    onChange({
      ...value,
      locationName: c.label,
      latitude: Math.round(c.latitude * 10000) / 10000,
      longitude: Math.round(c.longitude * 10000) / 10000,
      timezoneOffset: c.timezoneOffset,
    });
  };

  const handleGeoSearch = async () => {
    const q = geoQuery.trim();
    if (!q) return;
    setGeoError(null);
    setGeoResults([]);

    // 1. 優先偵測使用者直接貼上的 Google Maps 網址（@lat,lon）或純經緯度（lat, lon）
    const gmapMatch =
      q.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) ||
      q.match(/[?&]q=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) ||
      q.match(/^(-?\d+(?:\.\d+)?)\s*[,，\s]\s*(-?\d+(?:\.\d+)?)$/);
    if (gmapMatch) {
      const lat = Number(gmapMatch[1]);
      const lon = Number(gmapMatch[2]);
      if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        const estTz = Math.round(lon / 15);
        applyCandidate({
          id: "gmap-direct",
          label: `Google Maps 座標 (${lat.toFixed(4)}, ${lon.toFixed(4)})`,
          sublabel: `已解析座標，估算時區 UTC${estTz >= 0 ? "+" : ""}${estTz}`,
          latitude: lat,
          longitude: lon,
          timezoneOffset:
            lat >= 21.5 && lat <= 26.5 && lon >= 118 && lon <= 123 ? 8 : estTz,
        });
        return;
      }
    }

    // 2. 呼叫免費免金鑰 Open-Meteo Geocoding API 查詢全球城市／鄉鎮經緯度與時區
    setGeoLoading(true);
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        q
      )}&count=5&language=zh&format=json`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`地理查詢失敗 (HTTP ${res.status})`);
      const data = await res.json();
      const rows = Array.isArray(data.results) ? data.results : [];
      if (rows.length === 0) {
        setGeoError("查無相符城市，可改用英文城名、擴大為縣市名，或直接貼上 Google Maps 網址／座標。");
        return;
      }
      const mapped: GeoCandidate[] = rows.map(
        (r: {
          id?: number;
          name?: string;
          admin1?: string;
          country?: string;
          latitude: number;
          longitude: number;
          timezone?: string;
        }) => {
          const tzOff = r.timezone
            ? ianaToStandardUtcOffset(r.timezone)
            : Math.round(r.longitude / 15);
          return {
            id: String(r.id || `${r.latitude}-${r.longitude}`),
            label: String(r.name || q),
            sublabel: [r.admin1, r.country]
              .filter(Boolean)
              .join("・")
              .concat(
                ` (${r.latitude.toFixed(4)}, ${r.longitude.toFixed(4)}｜UTC${
                  tzOff >= 0 ? "+" : ""
                }${tzOff})`
              ),
            latitude: r.latitude,
            longitude: r.longitude,
            timezoneOffset: tzOff,
          };
        }
      );
      if (mapped.length === 1) {
        applyCandidate(mapped[0]);
      } else {
        setGeoResults(mapped);
      }
    } catch (err) {
      setGeoError(err instanceof Error ? err.message : "城市搜尋失敗，請手動輸入經緯度。");
    } finally {
      setGeoLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const googleMapsCheckUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    `${value.latitude},${value.longitude}`
  )}`;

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

      {/* 出生地點（全台 22 縣市＋海外＋城市/Google Maps 搜尋） */}
      <div className="space-y-3 border-t border-[#EAEEF4] pt-4">
        <div className="space-y-1.5">
          <label htmlFor="location-preset" className="block text-sm font-medium text-ink">
            出生地點（內建全台 22 縣市與常用海外城市）
          </label>
          <select
            id="location-preset"
            value={selectedPreset}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-3 py-2 text-ink focus:border-prussian focus:outline-none focus:ring-2 focus:ring-prussian/20"
          >
            {LOCATION_REGIONS.map((region) => (
              <optgroup key={region} label={region}>
                {LOCATION_PRESETS.filter((p) => p.region === region).map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}（UTC{loc.timezoneOffset >= 0 ? "+" : ""}
                    {loc.timezoneOffset}）
                  </option>
                ))}
              </optgroup>
            ))}
            <option value="custom">自訂搜尋／手動座標（{value.locationName || "自訂"}）</option>
          </select>
        </div>

        {/* 城市搜尋 / Google Maps 網址解析 */}
        <div className="space-y-1.5">
          <label htmlFor="geo-search" className="block text-xs font-medium text-slateInk">
            搜尋任意城市／鄉鎮，或貼上 Google Maps 網址／座標自動帶入
          </label>
          <div className="flex gap-1.5">
            <input
              id="geo-search"
              type="text"
              value={geoQuery}
              onChange={(e) => setGeoQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleGeoSearch();
                }
              }}
              placeholder="如：大甲、京都、巴黎 或 Google Maps 網址"
              className="flex-1 min-w-0 min-h-[44px] rounded-lg border border-[#CFD7E3] bg-white px-3 py-2 text-ink placeholder:text-slateInk/60 focus:border-prussian focus:outline-none"
            />
            <button
              type="button"
              onClick={handleGeoSearch}
              disabled={geoLoading}
              className="min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-prussian/40 bg-prussian/5 px-3 text-xs font-semibold text-prussian hover:bg-prussian/10 disabled:opacity-50"
            >
              {geoLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              搜尋
            </button>
          </div>

          {geoError && <p className="text-xs text-cinnabar">{geoError}</p>}

          {geoResults.length > 0 && (
            <div className="rounded-lg border border-[#CFD7E3] bg-white divide-y divide-[#EEF2F7] overflow-hidden">
              {geoResults.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => applyCandidate(c)}
                  className="w-full min-h-[44px] px-3 py-2 text-left hover:bg-[#F1F5FA] transition-colors flex items-start gap-2"
                >
                  <MapPin className="h-3.5 w-3.5 mt-1 shrink-0 text-prussian" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-ink truncate">{c.label}</div>
                    <div className="text-[11px] text-slateInk truncate">{c.sublabel}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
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

        <div className="flex items-center justify-between text-xs text-slateInk">
          <span className="truncate">目前地點：{value.locationName || "自訂座標"}</span>
          <a
            href={googleMapsCheckUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-prussian hover:underline shrink-0"
          >
            Google Maps 核對
            <ExternalLink className="h-3 w-3" />
          </a>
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
