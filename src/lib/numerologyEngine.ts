import type { NumerologyAnnualYear, NumerologyHologramResult, NumerologyJointCode } from "./types";

/**
 * 標準全字圖縮減加法：大於 9 則將各位數字拆開相加，直到縮減為 1–9
 */
export function reduceToSingleDigit(n: number): number {
  let val = Math.abs(Math.floor(n));
  while (val > 9) {
    let sum = 0;
    while (val > 0) {
      sum += val % 10;
      val = Math.floor(val / 10);
    }
    val = sum;
  }
  return val;
}

function calcAnnualPersonalYear(
  targetYear: number,
  birthM: number,
  birthI: number,
  birthJ: number
): NumerologyAnnualYear {
  const yStr = String(targetYear).padStart(4, "0");
  const e = Number(yStr[0]);
  const f = Number(yStr[1]);
  const g = Number(yStr[2]);
  const h = Number(yStr[3]);
  const k = reduceToSingleDigit(e + f);
  const l = reduceToSingleDigit(g + h);
  const n = reduceToSingleDigit(k + l);
  const mainPersonality = reduceToSingleDigit(birthM + n);
  return {
    year: targetYear,
    year_code_k: k,
    year_code_l: l,
    year_code_n: n,
    main_personality: mainPersonality,
    formula: `日(${birthI})+月(${birthJ})→M(${birthM}) + ${targetYear}年N(${n}) = ${mainPersonality}`,
  };
}

/**
 * 依據公曆出生年月日（日 AB、月 CD、年 EFGH）計算標準全字圖（生命密碼全息圖）
 */
export function calculateNumerologyHologram(
  birthDate: string,
  targetYears: number[] = [2026, 2027]
): NumerologyHologramResult {
  const [yRaw, mRaw, dRaw] = birthDate.split("-");
  const yStr = String(yRaw || "1990").padStart(4, "0");
  const mStr = String(mRaw || "01").padStart(2, "0");
  const dStr = String(dRaw || "01").padStart(2, "0");

  // 日 AB、月 CD、年 EFGH
  const A = Number(dStr[0]);
  const B = Number(dStr[1]);
  const C = Number(mStr[0]);
  const D = Number(mStr[1]);
  const E = Number(yStr[0]);
  const F = Number(yStr[1]);
  const G = Number(yStr[2]);
  const H = Number(yStr[3]);

  // 內七碼
  const I = reduceToSingleDigit(A + B);
  const J = reduceToSingleDigit(C + D);
  const K = reduceToSingleDigit(E + F);
  const L = reduceToSingleDigit(G + H);
  const M = reduceToSingleDigit(I + J);
  const N = reduceToSingleDigit(K + L);
  const O = reduceToSingleDigit(M + N); // 主性格

  // 外三組
  // 21–40 歲
  const W = reduceToSingleDigit(J + M);
  const X = reduceToSingleDigit(I + M);
  const S = reduceToSingleDigit(X + W);

  // 41–60 歲
  const Q = reduceToSingleDigit(N + O);
  const P = reduceToSingleDigit(M + O);
  const R = reduceToSingleDigit(Q + P);

  // 61 歲後
  const V = reduceToSingleDigit(K + N);
  const U = reduceToSingleDigit(L + N);
  const T = reduceToSingleDigit(V + U);

  // 關鍵碼
  const anchorCode = reduceToSingleDigit(O + M + N); // 坐鎮碼 O+M+N
  const subconsciousCode = reduceToSingleDigit(I + L + O); // 潛意識碼 I+L+O
  const outerHeartCode = reduceToSingleDigit(S + R + T); // 外心碼 S+R+T

  // 12 組聯合密碼
  const jointCodes: NumerologyJointCode[] = [
    { index: 1, group: "內三角", label: "I-J-M", code: `${I}-${J}-${M}`, formula: `${I}+${J}=${M}` },
    { index: 2, group: "內三角", label: "K-L-N", code: `${K}-${L}-${N}`, formula: `${K}+${L}=${N}` },
    { index: 3, group: "內三角", label: "M-N-O", code: `${M}-${N}-${O}`, formula: `${M}+${N}=${O}` },
    { index: 4, group: "21–40歲", label: "I-M-X", code: `${I}-${M}-${X}`, formula: `${I}+${M}=${X}` },
    { index: 5, group: "21–40歲", label: "J-M-W", code: `${J}-${M}-${W}`, formula: `${J}+${M}=${W}` },
    { index: 6, group: "21–40歲", label: "X-W-S", code: `${X}-${W}-${S}`, formula: `${X}+${W}=${S}` },
    { index: 7, group: "41–60歲", label: "M-O-P", code: `${M}-${O}-${P}`, formula: `${M}+${O}=${P}` },
    { index: 8, group: "41–60歲", label: "N-O-Q", code: `${N}-${O}-${Q}`, formula: `${N}+${O}=${Q}` },
    { index: 9, group: "41–60歲", label: "P-Q-R", code: `${P}-${Q}-${R}`, formula: `${P}+${Q}=${R}` },
    { index: 10, group: "61歲後", label: "K-N-V", code: `${K}-${N}-${V}`, formula: `${K}+${N}=${V}` },
    { index: 11, group: "61歲後", label: "L-N-U", code: `${L}-${N}-${U}`, formula: `${L}+${N}=${U}` },
    { index: 12, group: "61歲後", label: "V-U-T", code: `${V}-${U}-${T}`, formula: `${V}+${U}=${T}` },
  ];

  const annualMainPersonalities = targetYears.map((yr) =>
    calcAnnualPersonalYear(yr, M, I, J)
  );

  return {
    birth_date_gregorian: `${yStr}-${mStr}-${dStr}`,
    digits: { A, B, C, D, E, F, G, H },
    inner_seven: { I, J, K, L, M, N, O },
    main_personality: O,
    outer_groups: {
      age_21_40: { W, X, S },
      age_41_60: { Q, P, R },
      age_61_plus: { V, U, T },
    },
    key_codes: {
      anchor_code: anchorCode,
      anchor_formula: `O(${O})+M(${M})+N(${N})=${anchorCode}`,
      subconscious_code: subconsciousCode,
      subconscious_formula: `I(${I})+L(${L})+O(${O})=${subconsciousCode}`,
      outer_heart_code: outerHeartCode,
      outer_heart_formula: `S(${S})+R(${R})+T(${T})=${outerHeartCode}`,
    },
    joint_codes_12: jointCodes,
    annual_main_personalities: annualMainPersonalities,
  };
}
