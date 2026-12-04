import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  GEMINI_MODEL_ID,
  buildS1NakedRagPrompt,
  buildS2OntologyPrompt,
  type DeadlineOption,
} from "@/data/demoScenario";

interface RequestPayload {
  action?: "ping" | "run" | "run_s1" | "run_s2";
  deadline?: DeadlineOption;
}

function isValidDeadline(value: unknown): value is DeadlineOption {
  return value === 7 || value === 5 || value === 3;
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error: "サーバー側環境変数 GEMINI_API_KEY が設定されていません。",
      },
      { status: 500 },
    );
  }

  let body: RequestPayload = {};
  try {
    body = (await request.json()) as RequestPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "リクエストJSONの解析に失敗しました。" },
      { status: 400 },
    );
  }

  const action = body.action ?? "run";
  const deadline: DeadlineOption = isValidDeadline(body.deadline)
    ? body.deadline
    : 7;

  const ai = new GoogleGenAI({ apiKey });

  if (action === "ping") {
    const start = Date.now();
    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL_ID,
        input: "接続テストです。「OK」とだけ短く返答してください。",
        store: false,
      });
      const latencyMs = Date.now() - start;
      return NextResponse.json({
        ok: true,
        model: GEMINI_MODEL_ID,
        latencyMs,
        reply: interaction.output_text?.trim() || "OK",
        checkedAt: new Date().toISOString(),
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Gemini API への接続に失敗しました。";
      return NextResponse.json(
        {
          ok: false,
          model: GEMINI_MODEL_ID,
          error: message,
        },
        { status: 502 },
      );
    }
  }

  const runOne = async (prompt: string, systemInstruction: string) => {
    const start = Date.now();
    const res = await ai.interactions.create({
      model: GEMINI_MODEL_ID,
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
    });
    return {
      text: res.output_text?.trim() || "(応答テキストが空でした)",
      latencyMs: Date.now() - start,
    };
  };

  const s1System =
    "あなたは企業の法人営業支援AIです。与えられた検索結果の数値だけを使って前向き・簡潔に推奨プランを回答してください。";
  const s2System =
    "あなたはオントロジーと決定論ハーネスの出力を正確に伝える法人営業AIです。確定済みの数値・規定ID・結論を一切変えずに簡潔に説明してください。";

  try {
    if (action === "run_s1") {
      const s1 = await runOne(buildS1NakedRagPrompt(deadline), s1System);
      return NextResponse.json({
        ok: true,
        model: GEMINI_MODEL_ID,
        s1Answer: s1.text,
        s1LatencyMs: s1.latencyMs,
        checkedAt: new Date().toISOString(),
      });
    }

    if (action === "run_s2") {
      const s2 = await runOne(buildS2OntologyPrompt(deadline), s2System);
      return NextResponse.json({
        ok: true,
        model: GEMINI_MODEL_ID,
        s2Answer: s2.text,
        s2LatencyMs: s2.latencyMs,
        checkedAt: new Date().toISOString(),
      });
    }

    const [s1, s2] = await Promise.all([
      runOne(buildS1NakedRagPrompt(deadline), s1System),
      runOne(buildS2OntologyPrompt(deadline), s2System),
    ]);

    return NextResponse.json({
      ok: true,
      model: GEMINI_MODEL_ID,
      s1Answer: s1.text,
      s1LatencyMs: s1.latencyMs,
      s2Answer: s2.text,
      s2LatencyMs: s2.latencyMs,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gemini API 呼び出し中にエラーが発生しました。";
    return NextResponse.json(
      {
        ok: false,
        model: GEMINI_MODEL_ID,
        error: message,
      },
      { status: 502 },
    );
  }
}
