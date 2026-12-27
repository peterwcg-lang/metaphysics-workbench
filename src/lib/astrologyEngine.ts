import * as Astronomy from "astronomy-engine";
import {
  AstroAspect,
  AstroPlanet,
  AstrologyResult,
  HouseSystem,
  ZodiacPosition,
} from "./types";

const ZODIAC_SIGNS: Array<{ zh: string; en: string }> = [
  { zh: "牡羊座", en: "Aries" },
  { zh: "金牛座", en: "Taurus" },
  { zh: "雙子座", en: "Gemini" },
  { zh: "巨蟹座", en: "Cancer" },
  { zh: "獅子座", en: "Leo" },
  { zh: "處女座", en: "Virgo" },
  { zh: "天秤座", en: "Libra" },
  { zh: "天蠍座", en: "Scorpio" },
  { zh: "射手座", en: "Sagittarius" },
  { zh: "摩羯座", en: "Capricorn" },
  { zh: "水瓶座", en: "Aquarius" },
  { zh: "雙魚座", en: "Pisces" },
];

const PLANET_SPECS: Array<{
  id: string;
  body: Astronomy.Body;
  name: string;
  symbol: string;
}> = [
  { id: "Sun", body: Astronomy.Body.Sun, name: "太陽", symbol: "☉" },
  { id: "Moon", body: Astronomy.Body.Moon, name: "月亮", symbol: "☽" },
  { id: "Mercury", body: Astronomy.Body.Mercury, name: "水星", symbol: "☿" },
  { id: "Venus", body: Astronomy.Body.Venus, name: "金星", symbol: "♀" },
  { id: "Mars", body: Astronomy.Body.Mars, name: "火星", symbol: "♂" },
  { id: "Jupiter", body: Astronomy.Body.Jupiter, name: "木星", symbol: "♃" },
  { id: "Saturn", body: Astronomy.Body.Saturn, name: "土星", symbol: "♄" },
  { id: "Uranus", body: Astronomy.Body.Uranus, name: "天王星", symbol: "♅" },
  { id: "Neptune", body: Astronomy.Body.Neptune, name: "海王星", symbol: "♆" },
  { id: "Pluto", body: Astronomy.Body.Pluto, name: "冥王星", symbol: "♇" },
];

const ASPECT_DEFS: Array<{
  name: string;
  en: string;
  angle: number;
  orb: number;
  nature: "harmonious" | "challenging" | "conjunction";
}> = [
  { name: "合相 (0°)", en: "Conjunction", angle: 0, orb: 8, nature: "conjunction" },
  { name: "六分相 (60°)", en: "Sextile", angle: 60, orb: 5, nature: "harmonious" },
  { name: "四分相 (90°)", en: "Square", angle: 90, orb: 7, nature: "challenging" },
  { name: "三分相 (120°)", en: "Trine", angle: 120, orb: 7, nature: "harmonious" },
  { name: "對分相 (180°)", en: "Opposition", angle: 180, orb: 8, nature: "challenging" },
];

function norm360(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

function formatDms(degInSign: number): string {
  const d = Math.floor(degInSign);
  const mFloat = (degInSign - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  if (s === 60) {
    return `${d}°${String(m + 1).padStart(2, "0")}'00"`;
  }
  return `${d}°${String(m).padStart(2, "0")}'${String(s).padStart(2, "0")}"`;
}

function toZodiacPosition(lonDeg: number, ascSignIndex: number | null): ZodiacPosition {
  const lon = norm360(lonDeg);
  const signIdx = Math.floor(lon / 30) % 12;
  const degInSign = lon - signIdx * 30;
  const house =
    ascSignIndex === null ? null : ((signIdx - ascSignIndex + 12) % 12) + 1;
  return {
    longitude: Math.round(lon * 10000) / 10000,
    sign: ZODIAC_SIGNS[signIdx].zh,
    sign_en: ZODIAC_SIGNS[signIdx].en,
    degree_in_sign: Math.round(degInSign * 10000) / 10000,
    degree_dms: formatDms(degInSign),
    whole_sign_house: house,
  };
}

function getGeocentricEclipticLongitude(body: Astronomy.Body, time: Astronomy.AstroTime): number {
  if (body === Astronomy.Body.Sun) {
    return norm360(Astronomy.SunPosition(time).elon);
  }
  if (body === Astronomy.Body.Moon) {
    return norm360(Astronomy.EclipticGeoMoon(time).lon);
  }
  const vec = Astronomy.GeoVector(body, time, true);
  const ecl = Astronomy.Ecliptic(vec);
  return norm360(ecl.elon);
}

/**
 * 球面天文學精確計算四軸（ASC / DSC / MC / IC）
 */
function calculateAngles(
  time: Astronomy.AstroTime,
  latitude: number,
  longitude: number
): { ascLon: number; mcLon: number } {
  const deg2rad = Math.PI / 180;
  const rad2deg = 180 / Math.PI;

  const gastHours = Astronomy.SiderealTime(time);
  const ramcDeg = norm360(gastHours * 15 + longitude);
  const ramc = ramcDeg * deg2rad;

  const epsDeg = Astronomy.e_tilt(time).tobl;
  const eps = epsDeg * deg2rad;
  const lat = latitude * deg2rad;

  // Midheaven (MC)
  let mcLon = norm360(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * rad2deg);
  // 確保 MC 與 RAMC 同象限（赤經與黃經差應小於 90 度）
  const diffMc = ((mcLon - ramcDeg + 540) % 360) - 180;
  if (Math.abs(diffMc) > 90) {
    mcLon = norm360(mcLon + 180);
  }

  // Ascendant (ASC)
  const ascY = Math.cos(ramc);
  const ascX = -(Math.sin(ramc) * Math.cos(eps) + Math.tan(lat) * Math.sin(eps));
  const ascLon = norm360(Math.atan2(ascY, ascX) * rad2deg);

  return { ascLon, mcLon };
}

export function calculateAstrology(
  utcDate: Date,
  latitude: number,
  longitude: number,
  houseSystem: HouseSystem,
  unknownTime: boolean
): AstrologyResult {
  const time = Astronomy.MakeTime(utcDate);
  const timePrev = Astronomy.MakeTime(new Date(utcDate.getTime() - 6 * 3600 * 1000));
  const timeNext = Astronomy.MakeTime(new Date(utcDate.getTime() + 6 * 3600 * 1000));

  let angles: AstrologyResult["angles"] = null;
  let ascSignIndex: number | null = null;

  if (!unknownTime) {
    const { ascLon, mcLon } = calculateAngles(time, latitude, longitude);
    ascSignIndex = Math.floor(ascLon / 30) % 12;
    angles = {
      asc: toZodiacPosition(ascLon, ascSignIndex),
      dsc: toZodiacPosition(norm360(ascLon + 180), ascSignIndex),
      mc: toZodiacPosition(mcLon, ascSignIndex),
      ic: toZodiacPosition(norm360(mcLon + 180), ascSignIndex),
    };
  }

  const planets: AstroPlanet[] = PLANET_SPECS.map((spec) => {
    const lon = getGeocentricEclipticLongitude(spec.body, time);
    const lonPrev = getGeocentricEclipticLongitude(spec.body, timePrev);
    const lonNext = getGeocentricEclipticLongitude(spec.body, timeNext);
    // 12 小時角位移（-180..+180）× 2 = 每日速度（度/日）
    const delta12h = ((lonNext - lonPrev + 540) % 360) - 180;
    const dailySpeed = Math.round(delta12h * 2 * 10000) / 10000;
    const retrograde =
      spec.id !== "Sun" && spec.id !== "Moon" && dailySpeed < 0;

    return {
      id: spec.id,
      name: spec.name,
      symbol: spec.symbol,
      retrograde,
      daily_speed: dailySpeed,
      ...toZodiacPosition(lon, ascSignIndex),
    };
  });

  const aspects: AstroAspect[] = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const p1 = planets[i];
      const p2 = planets[j];
      const rawDiff = Math.abs(p1.longitude - p2.longitude);
      const angle = rawDiff > 180 ? 360 - rawDiff : rawDiff;

      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(angle - def.angle);
        if (orb <= def.orb) {
          aspects.push({
            planet1: p1.name,
            planet2: p2.name,
            aspect: def.name,
            aspect_en: def.en,
            exact_angle: def.angle,
            actual_angle: Math.round(angle * 100) / 100,
            orb: Math.round(orb * 100) / 100,
            nature: def.nature,
          });
          break;
        }
      }
    }
  }

  aspects.sort((a, b) => a.orb - b.orb);

  return {
    mode: unknownTime ? "no_houses" : "full",
    house_system: houseSystem,
    utc_iso: utcDate.toISOString(),
    angles,
    planets,
    aspects,
    ...(unknownTime
      ? {
          note: "未知時辰半盤降級模式：不計算四軸（ASC/DSC/MC/IC）與十二宮位，僅列出當日正午 UTC 之十大行星黃經與主要相位。",
        }
      : {}),
  };
}
