import { astro } from "iztro";
import { Solar } from "lunar-typescript";
import { Gender, TimeCalibrationResult, ZiweiPalace, ZiweiResult, ZiweiStarItem } from "./types";

/**
 * 確定性生年四化表（中州／標準通用口徑）
 * [化祿, 化權, 化科, 化忌]
 */
const YEAR_STEM_MUTAGENS: Record<string, [string, string, string, string]> = {
  甲: ["廉貞", "破軍", "武曲", "太陽"],
  乙: ["天機", "天梁", "紫微", "太陰"],
  丙: ["天同", "天機", "文昌", "廉貞"],
  丁: ["太陰", "天同", "天機", "巨門"],
  戊: ["貪狼", "太陰", "右弼", "天機"],
  己: ["武曲", "貪狼", "天梁", "文曲"],
  庚: ["太陽", "武曲", "太陰", "天同"],
  辛: ["巨門", "太陽", "文曲", "文昌"],
  壬: ["天梁", "紫微", "左輔", "武曲"],
  癸: ["破軍", "巨門", "太陰", "貪狼"],
};

/**
 * 將真太陽時小時 (0–23) 對應至 iztro 時辰索引：
 * 0=早子(00:00–00:59), 1=丑(01–02), ..., 11=亥(21–22), 12=晚子(23:00–23:59)
 */
function hourToIztroTimeIndex(hour: number): number {
  if (hour === 0) return 0;
  if (hour === 23) return 12;
  return Math.floor((hour + 1) / 2);
}

function mapStars(
  stars: Array<{ name?: string; type?: string; brightness?: string; mutagen?: string }> | undefined
): ZiweiStarItem[] {
  if (!Array.isArray(stars)) return [];
  return stars.map((s) => ({
    name: String(s.name || ""),
    type: String(s.type || ""),
    brightness: String(s.brightness || ""),
    mutagen: String(s.mutagen || ""),
  }));
}

export function calculateZiwei(
  calibration: TimeCalibrationResult,
  gender: Gender,
  unknownTime: boolean
): ZiweiResult {
  const solar = Solar.fromYmdHms(
    calibration.calibrated_year,
    calibration.calibrated_month,
    calibration.calibrated_day,
    calibration.calibrated_hour,
    calibration.calibrated_minute,
    calibration.calibrated_second
  );
  const lunar = solar.getLunar();
  const yearGan = lunar.getYearGan();
  const yearGz = lunar.getYearInGanZhi();
  const [lu, quan, ke, ji] = YEAR_STEM_MUTAGENS[yearGan] || ["", "", "", ""];

  const solarDateStr = `${calibration.calibrated_year}-${calibration.calibrated_month}-${calibration.calibrated_day}`;

  if (unknownTime) {
    return {
      mode: "half_year_only",
      lunar_date: `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
      solar_date_calibrated: solarDateStr,
      year_stem_branch: yearGz,
      five_elements_class: null,
      soul_palace: null,
      body_palace: null,
      soul_star: null,
      body_star: null,
      mutagens: { lu, quan, ke, ji },
      palaces: [],
      note: "未知時辰半盤降級模式：紫微斗數不排十二宮與大限，僅列農曆生年干支與生年四化。",
    };
  }

  const timeIndex = hourToIztroTimeIndex(calibration.calibrated_hour);
  const genderStr = gender === "male" ? "男" : "女";
  const astrolabe = astro.bySolar(solarDateStr, timeIndex, genderStr, true, "zh-TW");

  const palaces: ZiweiPalace[] = (astrolabe.palaces || []).map((p, idx) => ({
    index: idx,
    name: String(p.name || ""),
    is_body_palace: Boolean(p.isBodyPalace),
    is_original_palace: Boolean(p.isOriginalPalace),
    heavenly_stem: String(p.heavenlyStem || ""),
    earthly_branch: String(p.earthlyBranch || ""),
    major_stars: mapStars(p.majorStars),
    minor_stars: mapStars(p.minorStars),
    adjective_stars: (p.adjectiveStars || []).map((s) => String(s.name || "")),
    decadal_range: [
      Number(p.decadal?.range?.[0] ?? 0),
      Number(p.decadal?.range?.[1] ?? 0),
    ],
    ages: Array.isArray(p.ages) ? p.ages.map(Number) : [],
  }));

  const soulPalaceObj = palaces.find((p) => p.name === "命宮");
  const bodyPalaceObj = palaces.find((p) => p.is_body_palace);

  return {
    mode: "full",
    lunar_date: String(astrolabe.lunarDate || ""),
    solar_date_calibrated: solarDateStr,
    year_stem_branch: yearGz,
    five_elements_class: String(astrolabe.fiveElementsClass || ""),
    soul_palace: soulPalaceObj
      ? `${soulPalaceObj.heavenly_stem}${soulPalaceObj.earthly_branch}宮`
      : String(astrolabe.earthlyBranchOfSoulPalace || ""),
    body_palace: bodyPalaceObj
      ? `${bodyPalaceObj.name}（${bodyPalaceObj.heavenly_stem}${bodyPalaceObj.earthly_branch}宮）`
      : String(astrolabe.earthlyBranchOfBodyPalace || ""),
    soul_star: String(astrolabe.soul || ""),
    body_star: String(astrolabe.body || ""),
    mutagens: { lu, quan, ke, ji },
    palaces,
  };
}
