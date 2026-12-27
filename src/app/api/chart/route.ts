import { NextRequest, NextResponse } from "next/server";
import { generateUnifiedChart } from "@/lib/chartEngine";
import { exportChartToMarkdown } from "@/lib/exporters";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      endpoint: "/api/chart",
      method: "POST",
      description:
        "多體系命理確定性排盤 API（八字 lunar-typescript / 紫微 iztro / 占星 astronomy-engine），供 Webhook、n8n 與 AI Agent 串接。",
      example_payload: {
        name: "測試個案",
        gender: "female",
        birthDate: "1990-05-15",
        birthTime: "14:30",
        unknownTime: false,
        locationName: "台北",
        latitude: 25.033,
        longitude: 121.5654,
        timezoneOffset: 8,
        baziDayBoundary: "zi_zheng_00_00",
        taiwanDstAutoDeduct: true,
        houseSystem: "whole_sign",
      },
      query_params: {
        format: "json (default) | markdown",
      },
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const chart = generateUnifiedChart(body);
    const format = req.nextUrl.searchParams.get("format");

    if (format === "markdown" || format === "md") {
      const md = exportChartToMarkdown(chart);
      return new NextResponse(md, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "Content-Type": "text/markdown; charset=utf-8",
        },
      });
    }

    return NextResponse.json(chart, { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    const message = err instanceof Error ? err.message : "排盤計算發生未預期錯誤";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
