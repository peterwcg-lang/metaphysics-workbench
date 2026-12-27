export interface LocationPreset {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number;
}

export const LOCATION_PRESETS: LocationPreset[] = [
  { id: "taipei", name: "台北", region: "台灣", latitude: 25.033, longitude: 121.5654, timezoneOffset: 8 },
  { id: "new-taipei", name: "新北", region: "台灣", latitude: 25.012, longitude: 121.4657, timezoneOffset: 8 },
  { id: "taoyuan", name: "桃園", region: "台灣", latitude: 24.9936, longitude: 121.301, timezoneOffset: 8 },
  { id: "hsinchu", name: "新竹", region: "台灣", latitude: 24.8138, longitude: 120.9675, timezoneOffset: 8 },
  { id: "taichung", name: "台中", region: "台灣", latitude: 24.1477, longitude: 120.6736, timezoneOffset: 8 },
  { id: "tainan", name: "台南", region: "台灣", latitude: 22.9999, longitude: 120.2269, timezoneOffset: 8 },
  { id: "kaohsiung", name: "高雄", region: "台灣", latitude: 22.6273, longitude: 120.3014, timezoneOffset: 8 },
  { id: "hualien", name: "花蓮", region: "台灣", latitude: 23.9872, longitude: 121.6016, timezoneOffset: 8 },
  { id: "hongkong", name: "香港", region: "港澳", latitude: 22.3193, longitude: 114.1694, timezoneOffset: 8 },
  { id: "tokyo", name: "東京", region: "日本", latitude: 35.6762, longitude: 139.6503, timezoneOffset: 9 },
  { id: "singapore", name: "新加坡", region: "東南亞", latitude: 1.3521, longitude: 103.8198, timezoneOffset: 8 },
  { id: "london", name: "倫敦", region: "歐洲", latitude: 51.5074, longitude: -0.1278, timezoneOffset: 0 },
  { id: "newyork", name: "紐約", region: "美洲", latitude: 40.7128, longitude: -74.006, timezoneOffset: -5 },
];
