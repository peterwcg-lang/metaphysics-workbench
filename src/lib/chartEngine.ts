import { calculateAstrology } from "./astrologyEngine";
import { calculateBazi } from "./baziEngine";
import { calculateNumerologyHologram } from "./numerologyEngine";
import { calibrateBirthTime } from "./timeCalibration";
import {
  BaziDayBoundary,
  ChartInput,
  HouseSystem,
  UnifiedChartResult,
} from "./types";
import { calculateZiwei } from "./ziweiEngine";

export function validateChartInput(input: Partial<ChartInput>): ChartInput {
  if (!input.birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)) {
    throw new Error("出生日期格式錯誤，請提供 YYYY-MM-DD（例如 1990-05-15）。");
  }
  const [y, m, d] = input.birthDate.split("-").map(Number);
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) {
    throw new Error("出生日期超出支援範圍（1900–2100 年）或日期無效。");
  }
  if (input.gender !== "male" && input.gender !== "female") {
    throw new Error("請提供有效生理性別（male 或 female）。");
  }
  const unknownTime = Boolean(input.unknownTime);
  if (!unknownTime) {
    if (!input.birthTime || !/^\d{2}:\d{2}$/.test(input.birthTime)) {
      throw new Error("出生時間格式錯誤，請提供 HH:MM 或勾選「未知時辰」。");
    }
    const [hh, mm] = input.birthTime.split(":").map(Number);
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
      throw new Error("出生時間小時須在 00–23、分鐘須在 00–59 之間。");
    }
  }
  const lat = Number(input.latitude);
  const lon = Number(input.longitude);
  const tz = Number(input.timezoneOffset);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new Error("緯度數值無效（須介於 -90 至 90）。");
  }
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new Error("經度數值無效（須介於 -180 至 180）。");
  }
  if (!Number.isFinite(tz) || tz < -12 || tz > 14) {
    throw new Error("時區偏移無效（須介於 UTC-12 至 UTC+14）。");
  }

  const baziDayBoundary: BaziDayBoundary =
    input.baziDayBoundary === "zi_chu_23_00" ? "zi_chu_23_00" : "zi_zheng_00_00";
  const houseSystem: HouseSystem =
    input.houseSystem === "placidus_note" ? "placidus_note" : "whole_sign";

  return {
    name: (input.name || "").trim() || "未命名個案",
    gender: input.gender,
    birthDate: input.birthDate,
    birthTime: unknownTime ? undefined : input.birthTime,
    unknownTime,
    locationName: (input.locationName || "").trim() || "台北",
    latitude: lat,
    longitude: lon,
    timezoneOffset: tz,
    baziDayBoundary,
    taiwanDstAutoDeduct: input.taiwanDstAutoDeduct !== false,
    houseSystem,
  };
}

export function generateUnifiedChart(rawInput: Partial<ChartInput>): UnifiedChartResult {
  const input = validateChartInput(rawInput);
  const unknownTime = Boolean(input.unknownTime);

  const { calibration, warnings, utcDate } = calibrateBirthTime(input);
  const bazi = calculateBazi(
    calibration,
    input.gender,
    input.baziDayBoundary || "zi_zheng_00_00",
    unknownTime
  );
  const ziwei = calculateZiwei(calibration, input.gender, unknownTime);
  const astrology = calculateAstrology(
    utcDate,
    input.latitude,
    input.longitude,
    input.houseSystem || "whole_sign",
    unknownTime
  );
  const numerology_hologram = calculateNumerologyHologram(input.birthDate, [2026, 2027]);

  return {
    meta: {
      schema_version: "1.1.0",
      generated_at_utc: new Date().toISOString(),
      subject_name: input.name || "未命名個案",
      gender: input.gender,
      time_precision: unknownTime ? "unknown_hour" : "exact",
      bazi_day_boundary: input.baziDayBoundary || "zi_zheng_00_00",
      house_system: input.houseSystem || "whole_sign",
      provisional: false,
      ephemeris_verified: true,
      engines: {
        bazi: "lunar-typescript",
        ziwei: "iztro",
        astrology: "astronomy-engine",
        numerology_hologram: "deterministic-reduction-v1",
      },
      warnings,
    },
    time_calibration: calibration,
    bazi,
    ziwei,
    astrology,
    numerology_hologram,
  };
}
