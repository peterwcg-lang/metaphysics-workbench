export type Gender = "male" | "female";
export type BaziDayBoundary = "zi_zheng_00_00" | "zi_chu_23_00";
export type HouseSystem = "whole_sign" | "placidus_note";
export type TimePrecision = "exact" | "unknown_hour";

export interface ChartInput {
  name?: string;
  gender: Gender;
  birthDate: string; // YYYY-MM-DD
  birthTime?: string; // HH:MM
  unknownTime?: boolean;
  locationName?: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number; // e.g., 8 for UTC+8, -5 for UTC-5
  baziDayBoundary?: BaziDayBoundary;
  taiwanDstAutoDeduct?: boolean;
  houseSystem?: HouseSystem;
}

export interface ChartWarning {
  code: "W_BOUNDARY_NEAR" | "W_TIME_PRECISION_LOW";
  severity: "warning" | "info";
  message: string;
}

export interface TimeCalibrationResult {
  civil_datetime: string;
  standard_datetime_post_dst: string;
  timezone_offset: number;
  location_name: string;
  latitude: number;
  longitude: number;
  dst_enabled: boolean;
  dst_applied: boolean;
  dst_rule_note: string;
  utc_iso: string;
  longitude_offset_minutes: number;
  eot_minutes: number;
  true_solar_datetime: string | null;
  true_solar_hour_branch: string | null;
  calibrated_year: number;
  calibrated_month: number;
  calibrated_day: number;
  calibrated_hour: number;
  calibrated_minute: number;
  calibrated_second: number;
}

export interface BaziPillar {
  label: string;
  stem: string;
  branch: string;
  ganzhi: string;
  ten_god: string;
  hidden_stems: Array<{ stem: string; ten_god: string }>;
  xunkong: string;
  nayin: string;
}

export interface BaziDaYunStep {
  index: number;
  start_age: number;
  end_age: number;
  start_year: number;
  end_year: number;
  ganzhi: string;
  stem_ten_god: string;
}

export interface BaziResult {
  mode: "full" | "half_day_only";
  day_boundary_rule: BaziDayBoundary;
  day_master: string;
  pillars: {
    year: BaziPillar;
    month: BaziPillar;
    day: BaziPillar;
    hour: BaziPillar | null;
  };
  start_luck_age: number | null;
  start_luck_detail: string | null;
  dayun: BaziDaYunStep[];
  note?: string;
}

export interface ZiweiStarItem {
  name: string;
  type: string;
  brightness: string;
  mutagen: string;
}

export interface ZiweiPalace {
  index: number;
  name: string;
  is_body_palace: boolean;
  is_original_palace: boolean;
  heavenly_stem: string;
  earthly_branch: string;
  major_stars: ZiweiStarItem[];
  minor_stars: ZiweiStarItem[];
  adjective_stars: string[];
  decadal_range: [number, number];
  ages: number[];
}

export interface ZiweiResult {
  mode: "full" | "half_year_only";
  lunar_date: string;
  solar_date_calibrated: string;
  year_stem_branch: string;
  five_elements_class: string | null;
  soul_palace: string | null;
  body_palace: string | null;
  soul_star: string | null;
  body_star: string | null;
  mutagens: {
    lu: string;
    quan: string;
    ke: string;
    ji: string;
  };
  palaces: ZiweiPalace[];
  note?: string;
}

export interface ZodiacPosition {
  longitude: number;
  sign: string;
  sign_en: string;
  degree_in_sign: number;
  degree_dms: string;
  whole_sign_house: number | null;
}

export interface AstroPlanet extends ZodiacPosition {
  id: string;
  name: string;
  symbol: string;
  retrograde: boolean;
  daily_speed: number;
}

export interface AstroAspect {
  planet1: string;
  planet2: string;
  aspect: string;
  aspect_en: string;
  exact_angle: number;
  actual_angle: number;
  orb: number;
  nature: "harmonious" | "challenging" | "conjunction";
}

export interface AstrologyResult {
  mode: "full" | "no_houses";
  house_system: HouseSystem;
  utc_iso: string;
  angles: {
    asc: ZodiacPosition;
    dsc: ZodiacPosition;
    mc: ZodiacPosition;
    ic: ZodiacPosition;
  } | null;
  planets: AstroPlanet[];
  aspects: AstroAspect[];
  note?: string;
}

export interface NumerologyJointCode {
  index: number;
  group: string;
  label: string;
  code: string;
  formula: string;
}

export interface NumerologyAnnualYear {
  year: number;
  year_code_k: number;
  year_code_l: number;
  year_code_n: number;
  main_personality: number;
  formula: string;
}

export interface NumerologyHologramResult {
  birth_date_gregorian: string;
  digits: {
    A: number;
    B: number;
    C: number;
    D: number;
    E: number;
    F: number;
    G: number;
    H: number;
  };
  inner_seven: {
    I: number;
    J: number;
    K: number;
    L: number;
    M: number;
    N: number;
    O: number;
  };
  main_personality: number;
  outer_groups: {
    age_21_40: { W: number; X: number; S: number };
    age_41_60: { Q: number; P: number; R: number };
    age_61_plus: { V: number; U: number; T: number };
  };
  key_codes: {
    anchor_code: number;
    anchor_formula: string;
    subconscious_code: number;
    subconscious_formula: string;
    outer_heart_code: number;
    outer_heart_formula: string;
  };
  joint_codes_12: NumerologyJointCode[];
  annual_main_personalities: NumerologyAnnualYear[];
}

export interface UnifiedChartResult {
  meta: {
    schema_version: string;
    generated_at_utc: string;
    subject_name: string;
    gender: Gender;
    time_precision: TimePrecision;
    bazi_day_boundary: BaziDayBoundary;
    house_system: HouseSystem;
    provisional: false;
    ephemeris_verified: true;
    engines: {
      bazi: string;
      ziwei: string;
      astrology: string;
      numerology_hologram: string;
    };
    warnings: ChartWarning[];
  };
  time_calibration: TimeCalibrationResult;
  bazi: BaziResult;
  ziwei: ZiweiResult;
  astrology: AstrologyResult;
  numerology_hologram: NumerologyHologramResult;
}
