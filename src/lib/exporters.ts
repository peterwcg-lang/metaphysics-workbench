import { UnifiedChartResult } from "./types";

export function exportChartToJson(chart: UnifiedChartResult): string {
  return JSON.stringify(chart, null, 2);
}

export const NOTEBOOK_PROMPT_HEADER = `【已驗證多體系排盤事實檔（provisional: false / ephemeris_verified: true）】
請略過排盤步驟，直接依據以下確定性盤面數據，調用《00_命理與術數多體系總控調度框架》執行本命解析與 2026–2027 流年多體系交叉推演：`;

export function exportChartWithNotebookPrompt(chart: UnifiedChartResult): string {
  return `${NOTEBOOK_PROMPT_HEADER}\n\n${exportChartToMarkdown(chart)}`;
}

export function exportChartToMarkdown(chart: UnifiedChartResult): string {
  const { meta, time_calibration: tc, bazi, ziwei, astrology, numerology_hologram: num } = chart;
  const genderZh = meta.gender === "male" ? "男" : "女";
  const boundaryZh =
    meta.bazi_day_boundary === "zi_chu_23_00"
      ? "子初換日 (23:00)"
      : "子正換日 (00:00)";

  const lines: string[] = [
    "---",
    "provisional: false",
    "ephemeris_verified: true",
    `schema_version: "${meta.schema_version}"`,
    `subject: "${meta.subject_name}"`,
    `gender: "${genderZh}"`,
    `time_precision: "${meta.time_precision}"`,
    `bazi_day_boundary: "${meta.bazi_day_boundary}"`,
    `house_system: "${meta.house_system}"`,
    `generated_at_utc: "${meta.generated_at_utc}"`,
    "---",
    "",
    `# ${meta.subject_name}｜多體系命理確定性排盤事實檔`,
    "",
    `> 本檔案由確定性星曆與曆法引擎（\`lunar-typescript\` / \`iztro\` / \`astronomy-engine\`）產出，僅含客觀星曆事實，無語言模型心算成分。`,
    "",
    "## 一、時間校正與檢核（Time Calibration）",
    "",
    "| 項目 | 數值 |",
    "| :--- | :--- |",
    `| 個案名稱 / 性別 | ${meta.subject_name}（${genderZh}） |`,
    `| 出生地點 / 座標 | ${tc.location_name}（緯度 ${tc.latitude}°, 經度 ${tc.longitude}°, UTC${tc.timezone_offset >= 0 ? "+" : ""}${tc.timezone_offset}） |`,
    `| 民用出生時間 | ${tc.civil_datetime} |`,
    `| 台灣歷史 DST 扣回 | ${tc.dst_applied ? "是（已扣回 1 小時）" : "否"}（${tc.dst_rule_note}） |`,
    `| 扣回後標準時間 | ${tc.standard_datetime_post_dst} |`,
    `| 精確 UTC 世界時 | \`${tc.utc_iso}\` |`,
    `| 經度時差 / NOAA 均時差 (EoT) | ${tc.longitude_offset_minutes >= 0 ? "+" : ""}${tc.longitude_offset_minutes} 分 / ${tc.eot_minutes >= 0 ? "+" : ""}${tc.eot_minutes} 分 |`,
    `| 真太陽時 / 時辰 | ${tc.true_solar_datetime ? `${tc.true_solar_datetime}（${tc.true_solar_hour_branch}）` : "未知時辰（半盤降級模式）"} |`,
    `| 系統警告 | ${meta.warnings.length > 0 ? meta.warnings.map((w) => `\`${w.code}\`：${w.message}`).join("；") : "無"} |`,
    "",
    "## 二、子平八字（BaZi）",
    "",
    `- **排盤模式**：${bazi.mode === "full" ? "完整四柱八字" : "未知時辰半盤（僅前三柱六字）"}`,
    `- **日界線口徑**：${boundaryZh}`,
    `- **日主**：${bazi.day_master}`,
    ...(bazi.start_luck_detail ? [`- **起運資訊**：${bazi.start_luck_detail}（約 ${bazi.start_luck_age} 歲起大運）`] : []),
    ...(bazi.note ? [`- **備註**：${bazi.note}`] : []),
    "",
    "| 柱位 | 干支 | 天干十神 | 藏干（十神） | 旬空 | 納音 |",
    "| :--- | :---: | :---: | :--- | :---: | :---: |",
  ];

  const pillarList = [
    bazi.pillars.year,
    bazi.pillars.month,
    bazi.pillars.day,
    bazi.pillars.hour,
  ];
  for (const p of pillarList) {
    if (!p) {
      lines.push("| 時柱 | —（未知時辰） | — | — | — | — |");
      continue;
    }
    const hidden = p.hidden_stems.map((h) => `${h.stem}(${h.ten_god})`).join("、");
    lines.push(
      `| ${p.label} | **${p.ganzhi}** | ${p.ten_god} | ${hidden} | ${p.xunkong} | ${p.nayin} |`
    );
  }

  if (bazi.dayun.length > 0) {
    lines.push(
      "",
      "### 八步大運時間軸",
      "",
      "| 步數 | 干支 | 天干十神 | 虛歲區間 | 西元年份區間 |",
      "| :---: | :---: | :---: | :---: | :---: |"
    );
    for (const dy of bazi.dayun) {
      lines.push(
        `| 第 ${dy.index} 步 | **${dy.ganzhi}** | ${dy.stem_ten_god} | ${dy.start_age}–${dy.end_age} 歲 | ${dy.start_year}–${dy.end_year} |`
      );
    }
  }

  lines.push(
    "",
    "## 三、紫微斗數（Zi Wei Dou Shu）",
    "",
    `- **排盤模式**：${ziwei.mode === "full" ? "完整十二宮命盤" : "未知時辰半盤（僅生年干支與四化）"}`,
    `- **農曆日期**：${ziwei.lunar_date}`,
    `- **生年干支**：${ziwei.year_stem_branch}`,
    `- **生年四化**：化祿「${ziwei.mutagens.lu}」｜化權「${ziwei.mutagens.quan}」｜化科「${ziwei.mutagens.ke}」｜化忌「${ziwei.mutagens.ji}」`
  );

  if (ziwei.mode === "full") {
    lines.push(
      `- **五行局**：${ziwei.five_elements_class}`,
      `- **命宮 / 身宮**：${ziwei.soul_palace} / ${ziwei.body_palace}`,
      `- **命主 / 身主**：${ziwei.soul_star} / ${ziwei.body_star}`,
      "",
      "| 宮位 | 干支 | 命身標記 | 主星（亮度／四化） | 輔煞星 | 大限歲數 |",
      "| :--- | :---: | :---: | :--- | :--- | :---: |"
    );
    for (const p of ziwei.palaces) {
      const tag = p.is_body_palace ? "身宮" : p.name === "命宮" ? "命宮" : "—";
      const majors =
        p.major_stars
          .map(
            (s) =>
              `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.mutagen ? `[化${s.mutagen}]` : ""}`
          )
          .join("、") || "（空宮）";
      const minors =
        p.minor_stars
          .map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.mutagen ? `[化${s.mutagen}]` : ""}`)
          .join("、") || "—";
      lines.push(
        `| ${p.name} | ${p.heavenly_stem}${p.earthly_branch} | ${tag} | ${majors} | ${minors} | ${p.decadal_range[0]}–${p.decadal_range[1]} |`
      );
    }
  } else if (ziwei.note) {
    lines.push(`- **備註**：${ziwei.note}`);
  }

  lines.push(
    "",
    "## 四、西洋占星（Western Astrology）",
    "",
    `- **計算基準 UTC**：\`${astrology.utc_iso}\``,
    `- **宮位制基準**：${astrology.house_system === "whole_sign" ? "Whole Sign（整宮制）" : "Whole Sign 基準（標註 Placidus 參考）"}`
  );

  if (astrology.angles) {
    const a = astrology.angles;
    lines.push(
      "",
      "### 四軸（Angles）",
      "",
      "| 軸點 | 星座與度分 | 絕對黃經 |",
      "| :--- | :--- | :---: |",
      `| 上升點 (ASC) | ${a.asc.sign} ${a.asc.degree_dms} | ${a.asc.longitude.toFixed(2)}° |`,
      `| 下降點 (DSC) | ${a.dsc.sign} ${a.dsc.degree_dms} | ${a.dsc.longitude.toFixed(2)}° |`,
      `| 天頂 (MC) | ${a.mc.sign} ${a.mc.degree_dms} | ${a.mc.longitude.toFixed(2)}° |`,
      `| 天底 (IC) | ${a.ic.sign} ${a.ic.degree_dms} | ${a.ic.longitude.toFixed(2)}° |`
    );
  } else if (astrology.note) {
    lines.push(`- **備註**：${astrology.note}`);
  }

  lines.push(
    "",
    "### 十大行星位置",
    "",
    "| 行星 | 星座與度分 | 絕對黃經 | 整宮制宮位 | 狀態 / 日速 |",
    "| :--- | :--- | :---: | :---: | :---: |"
  );
  for (const pl of astrology.planets) {
    lines.push(
      `| ${pl.symbol} ${pl.name} | ${pl.sign} ${pl.degree_dms} | ${pl.longitude.toFixed(2)}° | ${pl.whole_sign_house ? `第 ${pl.whole_sign_house} 宮` : "—"} | ${pl.retrograde ? "逆行 (R)" : "順行"} (${pl.daily_speed >= 0 ? "+" : ""}${pl.daily_speed.toFixed(3)}°/d) |`
    );
  }

  lines.push(
    "",
    "### 主要相位與容許度",
    "",
    "| 行星 1 | 相位 | 行星 2 | 實際夾角 | 容許度 (Orb) |",
    "| :--- | :---: | :--- | :---: | :---: |"
  );
  if (astrology.aspects.length === 0) {
    lines.push("| — | 無主要相位 | — | — | — |");
  } else {
    for (const asp of astrology.aspects) {
      lines.push(
        `| ${asp.planet1} | ${asp.aspect} | ${asp.planet2} | ${asp.actual_angle.toFixed(2)}° | ±${asp.orb.toFixed(2)}° |`
      );
    }
  }

  // 五、全字圖（生命密碼全息圖）
  const d = num.digits;
  const inn = num.inner_seven;
  const og = num.outer_groups;
  const kc = num.key_codes;

  lines.push(
    "",
    "## 五、全字圖（生命密碼全息圖・純加法計算）",
    "",
    `- **公曆日期拆解**：日 \`${d.A}${d.B}\`（A=${d.A}, B=${d.B}）｜月 \`${d.C}${d.D}\`（C=${d.C}, D=${d.D}）｜年 \`${d.E}${d.F}${d.G}${d.H}\`（E=${d.E}, F=${d.F}, G=${d.G}, H=${d.H}）`,
    `- **主性格（O 碼）**：**${num.main_personality} 號人**`,
    `- **內七碼**：\`I=${inn.I}\`、\`J=${inn.J}\`、\`K=${inn.K}\`、\`L=${inn.L}\`、\`M=${inn.M}\`、\`N=${inn.N}\`、\`O=${inn.O}\``,
    "",
    "### 外三組與關鍵碼",
    "",
    "| 項目 | 計算公式與數值 |",
    "| :--- | :--- |",
    `| 21–40 歲外組 | W(J+M)=${og.age_21_40.W}、X(I+M)=${og.age_21_40.X}、**S(X+W)=${og.age_21_40.S}** |`,
    `| 41–60 歲外組 | Q(N+O)=${og.age_41_60.Q}、P(M+O)=${og.age_41_60.P}、**R(Q+P)=${og.age_41_60.R}** |`,
    `| 61 歲後外組 | V(K+N)=${og.age_61_plus.V}、U(L+N)=${og.age_61_plus.U}、**T(V+U)=${og.age_61_plus.T}** |`,
    `| 坐鎮碼（O+M+N） | **${kc.anchor_code}**（${kc.anchor_formula}） |`,
    `| 潛意識碼（I+L+O） | **${kc.subconscious_code}**（${kc.subconscious_formula}） |`,
    `| 外心碼（S+R+T） | **${kc.outer_heart_code}**（${kc.outer_heart_formula}） |`,
    "",
    "### 12 組聯合密碼",
    "",
    "| 編號 | 所屬區段 | 位置 | 聯合密碼 | 計算式 |",
    "| :---: | :--- | :---: | :---: | :---: |"
  );
  for (const jc of num.joint_codes_12) {
    lines.push(`| ${jc.index} | ${jc.group} | ${jc.label} | **${jc.code}** | ${jc.formula} |`);
  }

  lines.push(
    "",
    "### 目標流年主性格（2026–2027）",
    "",
    "| 流年 | 流年主性格 | 推算公式 |",
    "| :---: | :---: | :--- |"
  );
  for (const ay of num.annual_main_personalities) {
    lines.push(`| ${ay.year} 年 | **${ay.main_personality} 號流年** | ${ay.formula} |`);
  }

  lines.push("");
  return lines.join("\n");
}
