import { Solar } from "lunar-typescript";
import {
  BaziDaYunStep,
  BaziDayBoundary,
  BaziPillar,
  BaziResult,
  Gender,
  TimeCalibrationResult,
} from "./types";

const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];

/**
 * 確定性十神對照表（依日主與目標天干陰陽五行生剋推算）
 */
function computeTenGod(dayMaster: string, targetStem: string): string {
  const dmIdx = STEMS.indexOf(dayMaster);
  const tgIdx = STEMS.indexOf(targetStem);
  if (dmIdx < 0 || tgIdx < 0) return "";
  const dmElem = Math.floor(dmIdx / 2); // 0木 1火 2土 3金 4水
  const tgElem = Math.floor(tgIdx / 2);
  const samePolarity = dmIdx % 2 === tgIdx % 2;
  const rel = (tgElem - dmElem + 5) % 5;
  // 0同我 1我生 2我剋 3剋我 4生我
  if (rel === 0) return samePolarity ? "比肩" : "劫財";
  if (rel === 1) return samePolarity ? "食神" : "傷官";
  if (rel === 2) return samePolarity ? "偏財" : "正財";
  if (rel === 3) return samePolarity ? "七殺" : "正官";
  return samePolarity ? "偏印" : "正印";
}

function buildHiddenStems(
  hideGans: string[],
  shiShenZhi: string[]
): Array<{ stem: string; ten_god: string }> {
  return hideGans.map((stem, idx) => ({
    stem,
    ten_god: shiShenZhi[idx] || "",
  }));
}

export function calculateBazi(
  calibration: TimeCalibrationResult,
  gender: Gender,
  dayBoundary: BaziDayBoundary,
  unknownTime: boolean
): BaziResult {
  const solar = Solar.fromYmdHms(
    calibration.calibrated_year,
    calibration.calibrated_month,
    calibration.calibrated_day,
    calibration.calibrated_hour,
    calibration.calibrated_minute,
    calibration.calibrated_second
  );
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  // lunar-typescript sect: 2 = 00:00 換日（子正，晚子時日柱算當天）；1 = 23:00 換日（子初，晚子時日柱算明天）
  const sect = dayBoundary === "zi_chu_23_00" ? 1 : 2;
  ec.setSect(sect);

  const dayMaster = ec.getDayGan();

  const yearPillar: BaziPillar = {
    label: "年柱",
    stem: ec.getYearGan(),
    branch: ec.getYearZhi(),
    ganzhi: ec.getYear(),
    ten_god: ec.getYearShiShenGan(),
    hidden_stems: buildHiddenStems(ec.getYearHideGan(), ec.getYearShiShenZhi()),
    xunkong: ec.getYearXunKong(),
    nayin: ec.getYearNaYin(),
  };

  const monthPillar: BaziPillar = {
    label: "月柱",
    stem: ec.getMonthGan(),
    branch: ec.getMonthZhi(),
    ganzhi: ec.getMonth(),
    ten_god: ec.getMonthShiShenGan(),
    hidden_stems: buildHiddenStems(ec.getMonthHideGan(), ec.getMonthShiShenZhi()),
    xunkong: ec.getMonthXunKong(),
    nayin: ec.getMonthNaYin(),
  };

  const dayPillar: BaziPillar = {
    label: "日柱",
    stem: ec.getDayGan(),
    branch: ec.getDayZhi(),
    ganzhi: ec.getDay(),
    ten_god: "日主",
    hidden_stems: buildHiddenStems(ec.getDayHideGan(), ec.getDayShiShenZhi()),
    xunkong: ec.getDayXunKong(),
    nayin: ec.getDayNaYin(),
  };

  if (unknownTime) {
    return {
      mode: "half_day_only",
      day_boundary_rule: dayBoundary,
      day_master: dayMaster,
      pillars: {
        year: yearPillar,
        month: monthPillar,
        day: dayPillar,
        hour: null,
      },
      start_luck_age: null,
      start_luck_detail: null,
      dayun: [],
      note: "未知時辰半盤降級模式：僅排年、月、日三柱六字，不推算時柱與起運大運。",
    };
  }

  const hourPillar: BaziPillar = {
    label: "時柱",
    stem: ec.getTimeGan(),
    branch: ec.getTimeZhi(),
    ganzhi: ec.getTime(),
    ten_god: ec.getTimeShiShenGan(),
    hidden_stems: buildHiddenStems(ec.getTimeHideGan(), ec.getTimeShiShenZhi()),
    xunkong: ec.getTimeXunKong(),
    nayin: ec.getTimeNaYin(),
  };

  const genderNum = gender === "male" ? 1 : 0;
  const yun = ec.getYun(genderNum, sect);
  const startY = yun.getStartYear();
  const startM = yun.getStartMonth();
  const startD = yun.getStartDay();
  const startDetail = `出生後 ${startY} 年 ${startM} 月 ${startD} 天起運`;

  const rawDaYun = yun.getDaYun(9);
  const dayun: BaziDaYunStep[] = [];
  for (let i = 1; i < rawDaYun.length && dayun.length < 8; i++) {
    const dy = rawDaYun[i];
    const gz = dy.getGanZhi();
    if (!gz) continue;
    dayun.push({
      index: dayun.length + 1,
      start_age: dy.getStartAge(),
      end_age: dy.getEndAge(),
      start_year: dy.getStartYear(),
      end_year: dy.getEndYear(),
      ganzhi: gz,
      stem_ten_god: computeTenGod(dayMaster, gz.slice(0, 1)),
    });
  }

  return {
    mode: "full",
    day_boundary_rule: dayBoundary,
    day_master: dayMaster,
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    start_luck_age: dayun.length > 0 ? dayun[0].start_age : startY,
    start_luck_detail: startDetail,
    dayun,
  };
}
