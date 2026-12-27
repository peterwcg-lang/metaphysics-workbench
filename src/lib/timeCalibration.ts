import { ChartInput, ChartWarning, TimeCalibrationResult } from "./types";

/**
 * 台灣歷史夏令時間（日光節約時間，1945–1979 年官方實施區間）
 * 格式：[year, startMonth, startDay, endMonth, endDay]（皆含頭尾日，起訖點為當地 00:00）
 */
const TAIWAN_DST_RANGES: Array<[number, number, number, number, number]> = [
  [1945, 8, 1, 9, 30],
  [1946, 5, 15, 9, 30],
  [1947, 4, 15, 10, 31],
  [1948, 5, 1, 9, 30],
  [1949, 5, 1, 9, 30],
  [1950, 5, 1, 9, 30],
  [1951, 5, 1, 9, 30],
  [1952, 3, 1, 10, 31],
  [1953, 4, 1, 10, 31],
  [1954, 4, 1, 10, 31],
  [1955, 4, 1, 9, 30],
  [1956, 4, 1, 9, 30],
  [1957, 4, 1, 9, 30],
  [1958, 4, 1, 9, 30],
  [1959, 4, 1, 9, 30],
  [1960, 6, 1, 9, 30],
  [1961, 6, 1, 9, 30],
  [1974, 4, 1, 9, 30],
  [1975, 4, 1, 9, 30],
  [1979, 7, 1, 9, 30],
];

const HOUR_BRANCHES = [
  "子時 (23:00-00:59)",
  "丑時 (01:00-02:59)",
  "寅時 (03:00-04:59)",
  "卯時 (05:00-06:59)",
  "辰時 (07:00-08:59)",
  "巳時 (09:00-10:59)",
  "午時 (11:00-12:59)",
  "未時 (13:00-14:59)",
  "申時 (15:00-16:59)",
  "酉時 (17:00-18:59)",
  "戌時 (19:00-20:59)",
  "亥時 (21:00-22:59)",
];

function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, "0");
}

function formatYmdHms(d: Date): string {
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(
    d.getUTCHours()
  )}:${pad2(d.getUTCMinutes())}:${pad2(d.getUTCSeconds())}`;
}

export function checkTaiwanHistoricalDst(year: number, month: number, day: number): {
  inRange: boolean;
  note: string;
} {
  for (const [y, sm, sd, em, ed] of TAIWAN_DST_RANGES) {
    if (y !== year) continue;
    const target = month * 100 + day;
    const start = sm * 100 + sd;
    const end = em * 100 + ed;
    if (target >= start && target <= end) {
      return {
        inRange: true,
        note: `命中台灣歷史夏令時間區間（${y}/${pad2(sm)}/${pad2(sd)}–${y}/${pad2(em)}/${pad2(ed)}），已自動扣回 1 小時`,
      };
    }
  }
  return { inRange: false, note: "未落於台灣歷史夏令時間（1945–1979）實施區間" };
}

/**
 * NOAA 均時差（Equation of Time, 單位：分鐘）
 * 依據 Jean Meeus / NOAA Solar Calculations 標準多項式計算
 */
export function computeNoaaEquationOfTimeMinutes(utcDate: Date): number {
  // Julian Day from Unix ms
  const jd = utcDate.getTime() / 86400000 + 2440587.5;
  const jc = (jd - 2451545.0) / 36525.0;

  const deg2rad = Math.PI / 180;
  // Geometric Mean Longitude of the Sun (deg)
  const l0 = (280.46646 + jc * (36000.76983 + jc * 0.0003032)) % 360;
  // Geometric Mean Anomaly of the Sun (deg)
  const m = 357.52911 + jc * (35999.05029 - 0.0001537 * jc);
  // Eccentricity of Earth's Orbit
  const e = 0.016708634 - jc * (0.000042037 + 0.0000001267 * jc);
  // Mean Obliquity of the Ecliptic (deg)
  const obliq0 =
    23 + (26 + (21.448 - jc * (46.815 + jc * (0.00059 - jc * 0.001813))) / 60) / 60;
  const omega = 125.04 - 1934.136 * jc;
  const obliqCorr = obliq0 + 0.00256 * Math.cos(omega * deg2rad);

  const y = Math.tan((obliqCorr / 2) * deg2rad) ** 2;
  const l0Rad = l0 * deg2rad;
  const mRad = m * deg2rad;

  const eqTimeRad =
    y * Math.sin(2 * l0Rad) -
    2 * e * Math.sin(mRad) +
    4 * e * y * Math.sin(mRad) * Math.cos(2 * l0Rad) -
    0.5 * y * y * Math.sin(4 * l0Rad) -
    1.25 * e * e * Math.sin(2 * mRad);

  const eqTimeMinutes = (4 * eqTimeRad) / deg2rad;
  return Math.round(eqTimeMinutes * 100) / 100;
}

export function getHourBranchLabel(hour: number): string {
  const idx = Math.floor(((hour + 1) % 24) / 2);
  return HOUR_BRANCHES[idx] || HOUR_BRANCHES[0];
}

export function calibrateBirthTime(input: ChartInput): {
  calibration: TimeCalibrationResult;
  warnings: ChartWarning[];
  utcDate: Date;
} {
  const [yStr, mStr, dStr] = input.birthDate.split("-");
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  const unknownTime = Boolean(input.unknownTime);

  let hour = 12;
  let minute = 0;
  if (!unknownTime && input.birthTime) {
    const [hStr, minStr] = input.birthTime.split(":");
    hour = Number(hStr ?? 12);
    minute = Number(minStr ?? 0);
  }

  const warnings: ChartWarning[] = [];
  const tzOffset = Number(input.timezoneOffset);
  const dstEnabled = input.taiwanDstAutoDeduct !== false;
  const isTaiwanRegion =
    tzOffset === 8 &&
    input.longitude >= 119 &&
    input.longitude <= 123 &&
    input.latitude >= 21.5 &&
    input.latitude <= 26.5;

  let dstApplied = false;
  let dstNote = "未啟用台灣歷史夏令時間自動扣回";
  if (dstEnabled) {
    if (isTaiwanRegion) {
      const dstCheck = checkTaiwanHistoricalDst(year, month, day);
      dstApplied = dstCheck.inRange;
      dstNote = dstCheck.note;
    } else {
      dstNote = "出生地點非台灣經緯度範圍，不套用台灣歷史 DST 扣回";
    }
  }

  // 以虛擬 UTC 毫秒表示民用時，方便無時區干擾加減
  const civilVirtualMs = Date.UTC(year, month - 1, day, hour, minute, 0);
  const dstDeductMs = dstApplied && !unknownTime ? 3600 * 1000 : 0;
  const stdVirtualMs = civilVirtualMs - dstDeductMs;
  const utcMs = stdVirtualMs - tzOffset * 3600 * 1000;
  const utcDate = new Date(utcMs);

  const eotMinutes = computeNoaaEquationOfTimeMinutes(utcDate);
  const standardMeridian = tzOffset * 15;
  const longitudeOffsetMinutes = Math.round((input.longitude - standardMeridian) * 4 * 100) / 100;

  let trueSolarDateStr: string | null = null;
  let trueSolarBranch: string | null = null;
  let calDateObj = new Date(stdVirtualMs);

  if (!unknownTime) {
    const tstOffsetMs = Math.round((longitudeOffsetMinutes + eotMinutes) * 60 * 1000);
    calDateObj = new Date(stdVirtualMs + tstOffsetMs);
    trueSolarDateStr = formatYmdHms(calDateObj);
    trueSolarBranch = getHourBranchLabel(calDateObj.getUTCHours());

    const civilH = hour;
    const tstH = calDateObj.getUTCHours();
    if (civilH === 23 || civilH === 0 || tstH === 23 || tstH === 0) {
      warnings.push({
        code: "W_BOUNDARY_NEAR",
        severity: "warning",
        message:
          "出生時間（民用時或真太陽時）落於 23:00–00:59 子時交界區間，請留意八字「00:00 換日（子正）」與「23:00 換日（子初）」流派日柱口徑差異。",
      });
    }
  } else {
    warnings.push({
      code: "W_TIME_PRECISION_LOW",
      severity: "warning",
      message:
        "已啟用「未知時辰」半盤降級模式：八字僅排前三柱六字（不排時柱與大運）、紫微不排十二宮僅列生年干支四化、占星以當日正午計算行星位置且不輸出四軸與十二宮。",
    });
  }

  const calibration: TimeCalibrationResult = {
    civil_datetime: unknownTime
      ? `${year}-${pad2(month)}-${pad2(day)} (時辰未知)`
      : `${year}-${pad2(month)}-${pad2(day)} ${pad2(hour)}:${pad2(minute)}:00`,
    standard_datetime_post_dst: unknownTime
      ? `${year}-${pad2(month)}-${pad2(day)} (正午基準 12:00:00)`
      : formatYmdHms(new Date(stdVirtualMs)),
    timezone_offset: tzOffset,
    location_name: input.locationName || "自訂座標",
    latitude: input.latitude,
    longitude: input.longitude,
    dst_enabled: dstEnabled,
    dst_applied: dstApplied,
    dst_rule_note: dstNote,
    utc_iso: utcDate.toISOString(),
    longitude_offset_minutes: longitudeOffsetMinutes,
    eot_minutes: eotMinutes,
    true_solar_datetime: trueSolarDateStr,
    true_solar_hour_branch: trueSolarBranch,
    calibrated_year: calDateObj.getUTCFullYear(),
    calibrated_month: calDateObj.getUTCMonth() + 1,
    calibrated_day: calDateObj.getUTCDate(),
    calibrated_hour: unknownTime ? 12 : calDateObj.getUTCHours(),
    calibrated_minute: unknownTime ? 0 : calDateObj.getUTCMinutes(),
    calibrated_second: unknownTime ? 0 : calDateObj.getUTCSeconds(),
  };

  return { calibration, warnings, utcDate };
}
