export interface LocationPreset {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number;
}

export const LOCATION_PRESETS: LocationPreset[] = [
  // 台灣－北部（7）
  { id: "keelung", name: "基隆市", region: "台灣北部", latitude: 25.1276, longitude: 121.7392, timezoneOffset: 8 },
  { id: "taipei", name: "台北市", region: "台灣北部", latitude: 25.033, longitude: 121.5654, timezoneOffset: 8 },
  { id: "new-taipei", name: "新北市", region: "台灣北部", latitude: 25.012, longitude: 121.4657, timezoneOffset: 8 },
  { id: "taoyuan", name: "桃園市", region: "台灣北部", latitude: 24.9936, longitude: 121.301, timezoneOffset: 8 },
  { id: "hsinchu-city", name: "新竹市", region: "台灣北部", latitude: 24.8138, longitude: 120.9675, timezoneOffset: 8 },
  { id: "hsinchu-county", name: "新竹縣", region: "台灣北部", latitude: 24.8387, longitude: 121.0177, timezoneOffset: 8 },
  { id: "yilan", name: "宜蘭縣", region: "台灣北部", latitude: 24.757, longitude: 121.753, timezoneOffset: 8 },

  // 台灣－中部（5）
  { id: "miaoli", name: "苗栗縣", region: "台灣中部", latitude: 24.5602, longitude: 120.8214, timezoneOffset: 8 },
  { id: "taichung", name: "台中市", region: "台灣中部", latitude: 24.1477, longitude: 120.6736, timezoneOffset: 8 },
  { id: "changhua", name: "彰化縣", region: "台灣中部", latitude: 24.0518, longitude: 120.5161, timezoneOffset: 8 },
  { id: "nantou", name: "南投縣", region: "台灣中部", latitude: 23.9609, longitude: 120.9718, timezoneOffset: 8 },
  { id: "yunlin", name: "雲林縣", region: "台灣中部", latitude: 23.7092, longitude: 120.4313, timezoneOffset: 8 },

  // 台灣－南部（5）
  { id: "chiayi-city", name: "嘉義市", region: "台灣南部", latitude: 23.4801, longitude: 120.4491, timezoneOffset: 8 },
  { id: "chiayi-county", name: "嘉義縣", region: "台灣南部", latitude: 23.4518, longitude: 120.2555, timezoneOffset: 8 },
  { id: "tainan", name: "台南市", region: "台灣南部", latitude: 22.9999, longitude: 120.2269, timezoneOffset: 8 },
  { id: "kaohsiung", name: "高雄市", region: "台灣南部", latitude: 22.6273, longitude: 120.3014, timezoneOffset: 8 },
  { id: "pingtung", name: "屏東縣", region: "台灣南部", latitude: 22.669, longitude: 120.4861, timezoneOffset: 8 },

  // 台灣－東部（2）
  { id: "hualien", name: "花蓮縣", region: "台灣東部", latitude: 23.9872, longitude: 121.6016, timezoneOffset: 8 },
  { id: "taitung", name: "台東縣", region: "台灣東部", latitude: 22.7583, longitude: 121.1444, timezoneOffset: 8 },

  // 台灣－離島（3）
  { id: "penghu", name: "澎湖縣", region: "台灣離島", latitude: 23.5711, longitude: 119.5793, timezoneOffset: 8 },
  { id: "kinmen", name: "金門縣", region: "台灣離島", latitude: 24.4321, longitude: 118.3171, timezoneOffset: 8 },
  { id: "lienchiang", name: "連江縣（馬祖）", region: "台灣離島", latitude: 26.1505, longitude: 119.9289, timezoneOffset: 8 },

  // 國際常用城市
  { id: "hongkong", name: "香港", region: "海外城市", latitude: 22.3193, longitude: 114.1694, timezoneOffset: 8 },
  { id: "macau", name: "澳門", region: "海外城市", latitude: 22.1987, longitude: 113.5439, timezoneOffset: 8 },
  { id: "tokyo", name: "東京", region: "海外城市", latitude: 35.6762, longitude: 139.6503, timezoneOffset: 9 },
  { id: "osaka", name: "大阪", region: "海外城市", latitude: 34.6937, longitude: 135.5023, timezoneOffset: 9 },
  { id: "seoul", name: "首爾", region: "海外城市", latitude: 37.5665, longitude: 126.978, timezoneOffset: 9 },
  { id: "singapore", name: "新加坡", region: "海外城市", latitude: 1.3521, longitude: 103.8198, timezoneOffset: 8 },
  { id: "kuala-lumpur", name: "吉隆坡", region: "海外城市", latitude: 3.139, longitude: 101.6869, timezoneOffset: 8 },
  { id: "sydney", name: "雪梨", region: "海外城市", latitude: -33.8688, longitude: 151.2093, timezoneOffset: 10 },
  { id: "london", name: "倫敦", region: "海外城市", latitude: 51.5074, longitude: -0.1278, timezoneOffset: 0 },
  { id: "newyork", name: "紐約", region: "海外城市", latitude: 40.7128, longitude: -74.006, timezoneOffset: -5 },
  { id: "los-angeles", name: "洛杉磯", region: "海外城市", latitude: 34.0522, longitude: -118.2437, timezoneOffset: -8 },
  { id: "vancouver", name: "溫哥華", region: "海外城市", latitude: 49.2827, longitude: -123.1207, timezoneOffset: -8 },
];

export const LOCATION_REGIONS = [
  "台灣北部",
  "台灣中部",
  "台灣南部",
  "台灣東部",
  "台灣離島",
  "海外城市",
];
