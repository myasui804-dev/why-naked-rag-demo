"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bot,
  Clock,
  Layers,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Wifi,
  WifiOff,
  Zap,
} from "lucide-react";
import {
  DEADLINE_PRESETS,
  GEMINI_MODEL_ID,
  getMockS1Answer,
  getMockS2Answer,
  type DeadlineOption,
  type SourceDocument,
} from "@/data/demoScenario";
import {
  ScenarioS1Section,
  type StoryStage,
} from "@/components/ScenarioS1Section";
import { ScenarioS2Section } from "@/components/ScenarioS2Section";
import { SourceDocumentModal } from "@/components/SourceDocumentModal";

type ExecutionMode = "ai" | "mock";
type ConnectionState = "idle" | "connecting" | "connected" | "error";

const STAGE_PROGRESS: { id: StoryStage; label: string }[] = [
  { id: "s1_input", label: "1. S1データ" },
  { id: "s1_answer", label: "2. 裸のRAG回答" },
  { id: "s1_wrong", label: "3. 事故判明" },
  { id: "s2_objects", label: "4. オブジェクト定義" },
  { id: "s2_injected", label: "5. データ注入" },
  { id: "s2_prompt", label: "6. 構造化プロンプト送信" },
  { id: "s2_complete", label: "7. 正答＆結論" },
];

export function RagComparisonDemo() {
  const [stage, setStage] = useState<StoryStage>("s1_input");
  const [executionMode, setExecutionMode] = useState<ExecutionMode>("ai");
  const [connectionState, setConnectionState] = useState<ConnectionState>("idle");
  const [pingLatencyMs, setPingLatencyMs] = useState<number | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const [deadline, setDeadline] = useState<DeadlineOption>(7);
  const [isS1Loading, setIsS1Loading] = useState(false);
  const [isS2Loading, setIsS2Loading] = useState(false);
  const [isPinging, setIsPinging] = useState(false);

  const [s1Answer, setS1Answer] = useState<string>(() => getMockS1Answer(7));
  const [s1LatencyMs, setS1LatencyMs] = useState<number | null>(null);
  const [s2Answer, setS2Answer] = useState<string>(() => getMockS2Answer(7));
  const [s2LatencyMs, setS2LatencyMs] = useState<number | null>(null);
  const [hasS2Response, setHasS2Response] = useState(false);

  const [isTampered, setIsTampered] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<SourceDocument | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const mockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelInFlight = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (mockTimerRef.current) {
      clearTimeout(mockTimerRef.current);
      mockTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelInFlight();
    };
  }, [cancelInFlight]);

  const callS1 = useCallback(
    async (targetDeadline: DeadlineOption, mode: ExecutionMode) => {
      cancelInFlight();
      setAiError(null);
      setStage((prev) => (prev === "s1_input" ? "s1_answer" : prev));

      if (mode === "mock") {
        setIsS1Loading(true);
        mockTimerRef.current = setTimeout(() => {
          setS1Answer(getMockS1Answer(targetDeadline));
          setS1LatencyMs(null);
          setIsS1Loading(false);
          mockTimerRef.current = null;
        }, 380);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setIsS1Loading(true);
      setConnectionState("connecting");

      try {
        const res = await fetch("/api/rag-demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "run_s1", deadline: targetDeadline }),
          signal: controller.signal,
        });
        const data = (await res.json()) as {
          ok: boolean;
          s1Answer?: string;
          s1LatencyMs?: number;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Gemini API のS1推論に失敗しました。");
        }
        setS1Answer(data.s1Answer || getMockS1Answer(targetDeadline));
        setS1LatencyMs(data.s1LatencyMs ?? null);
        if (data.s1LatencyMs !== undefined) {
          setPingLatencyMs(data.s1LatencyMs);
        }
        setConnectionState("connected");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setAiError(
          err instanceof Error ? err.message : "AI接続中にエラーが発生しました。",
        );
        setConnectionState("error");
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsS1Loading(false);
        }
      }
    },
    [cancelInFlight],
  );

  const callS2 = useCallback(
    async (
      targetDeadline: DeadlineOption,
      mode: ExecutionMode,
      nextStage: "s2_prompt" | "s2_complete" = "s2_prompt",
    ) => {
      cancelInFlight();
      setAiError(null);
      setIsApproved(false);
      setHasS2Response(false);
      setStage(nextStage);

      if (mode === "mock") {
        setIsS2Loading(true);
        mockTimerRef.current = setTimeout(() => {
          setS2Answer(getMockS2Answer(targetDeadline));
          setS2LatencyMs(null);
          setHasS2Response(true);
          setIsS2Loading(false);
          mockTimerRef.current = null;
        }, 380);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setIsS2Loading(true);
      setConnectionState("connecting");

      try {
        const res = await fetch("/api/rag-demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "run_s2", deadline: targetDeadline }),
          signal: controller.signal,
        });
        const data = (await res.json()) as {
          ok: boolean;
          s2Answer?: string;
          s2LatencyMs?: number;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Gemini API のS2推論に失敗しました。");
        }
        setS2Answer(data.s2Answer || getMockS2Answer(targetDeadline));
        setS2LatencyMs(data.s2LatencyMs ?? null);
        setHasS2Response(true);
        if (data.s2LatencyMs !== undefined) {
          setPingLatencyMs(data.s2LatencyMs);
        }
        setConnectionState("connected");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setAiError(
          err instanceof Error ? err.message : "AI接続中にエラーが発生しました。",
        );
        setConnectionState("error");
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsS2Loading(false);
        }
      }
    },
    [cancelInFlight],
  );

  const handleRevealS2Answer = useCallback(() => {
    setStage("s2_complete");
    if (!hasS2Response && !isS2Loading) {
      void callS2(deadline, executionMode, "s2_complete");
    }
  }, [callS2, deadline, executionMode, hasS2Response, isS2Loading]);

  const handleReconnectAi = useCallback(async () => {
    cancelInFlight();
    setExecutionMode("ai");
    setAiError(null);
    setIsPinging(true);
    setConnectionState("connecting");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const pingRes = await fetch("/api/rag-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ping", deadline }),
        signal: controller.signal,
      });
      const pingData = (await pingRes.json()) as {
        ok: boolean;
        latencyMs?: number;
        error?: string;
      };
      if (!pingRes.ok || !pingData.ok) {
        throw new Error(pingData.error || "Gemini API への再接続に失敗しました。");
      }
      setPingLatencyMs(pingData.latencyMs ?? null);
      setConnectionState("connected");

      if (stage === "s2_prompt" || stage === "s2_complete") {
        setIsPinging(false);
        await callS2(deadline, "ai", stage);
        return;
      }
      if (
        stage === "s1_answer" ||
        stage === "s1_wrong" ||
        stage === "s2_objects" ||
        stage === "s2_injected"
      ) {
        setIsPinging(false);
        await callS1(deadline, "ai");
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setAiError(
        err instanceof Error ? err.message : "AI再接続中にエラーが発生しました。",
      );
      setConnectionState("error");
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsPinging(false);
    }
  }, [callS1, callS2, cancelInFlight, deadline, stage]);

  const handleModeChange = useCallback(
    (nextMode: ExecutionMode) => {
      cancelInFlight();
      setExecutionMode(nextMode);
      setAiError(null);
      setIsS1Loading(false);
      setIsS2Loading(false);
      setIsPinging(false);

      if (nextMode === "mock") {
        setConnectionState("idle");
        setS1Answer(getMockS1Answer(deadline));
        setS1LatencyMs(null);
        setS2Answer(getMockS2Answer(deadline));
        setS2LatencyMs(null);
        setHasS2Response(stage === "s2_prompt" || stage === "s2_complete");
      } else {
        setConnectionState("idle");
        setHasS2Response(false);
      }
    },
    [cancelInFlight, deadline, stage],
  );

  const handleSelectDeadline = useCallback(
    (nextDeadline: DeadlineOption) => {
      setDeadline(nextDeadline);
      setIsApproved(false);

      if (executionMode === "mock") {
        setS1Answer(getMockS1Answer(nextDeadline));
        setS2Answer(getMockS2Answer(nextDeadline));
        return;
      }

      if (stage === "s2_prompt" || stage === "s2_complete") {
        void callS2(nextDeadline, "ai", stage);
      } else if (
        stage === "s1_answer" ||
        stage === "s1_wrong" ||
        stage === "s2_objects" ||
        stage === "s2_injected"
      ) {
        void callS1(nextDeadline, "ai");
      }
    },
    [callS1, callS2, executionMode, stage],
  );

  const handleReset = useCallback(() => {
    cancelInFlight();
    setStage("s1_input");
    setIsS1Loading(false);
    setIsS2Loading(false);
    setHasS2Response(false);
    setAiError(null);
    setIsApproved(false);
    setIsTampered(false);
  }, [cancelInFlight]);

  const handleToggleTamper = useCallback((tampered: boolean) => {
    setIsTampered(tampered);
    if (tampered) {
      setIsApproved(false);
    }
  }, []);

  const handleExpandAll = useCallback(async () => {
    if (executionMode === "mock") {
      setStage("s2_complete");
      setS1Answer(getMockS1Answer(deadline));
      setS2Answer(getMockS2Answer(deadline));
      setHasS2Response(true);
      return;
    }

    cancelInFlight();
    setAiError(null);
    setStage("s2_complete");
    setIsS1Loading(true);
    setIsS2Loading(true);
    setHasS2Response(false);
    setConnectionState("connecting");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/rag-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run", deadline }),
        signal: controller.signal,
      });
      const data = (await res.json()) as {
        ok: boolean;
        s1Answer?: string;
        s1LatencyMs?: number;
        s2Answer?: string;
        s2LatencyMs?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Gemini API 一括実行に失敗しました。");
      }
      setS1Answer(data.s1Answer || getMockS1Answer(deadline));
      setS1LatencyMs(data.s1LatencyMs ?? null);
      setS2Answer(data.s2Answer || getMockS2Answer(deadline));
      setS2LatencyMs(data.s2LatencyMs ?? null);
      setHasS2Response(true);
      if (data.s2LatencyMs !== undefined) {
        setPingLatencyMs(data.s2LatencyMs);
      }
      setConnectionState("connected");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setAiError(
        err instanceof Error ? err.message : "AI一括実行中にエラーが発生しました。",
      );
      setConnectionState("error");
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsS1Loading(false);
        setIsS2Loading(false);
      }
    }
  }, [cancelInFlight, deadline, executionMode]);

  const showS2Section =
    stage === "s2_objects" ||
    stage === "s2_injected" ||
    stage === "s2_prompt" ||
    stage === "s2_complete";
  const showConclusion = stage === "s2_complete" && !isS2Loading && !aiError;
  const currentStepIndex = STAGE_PROGRESS.findIndex((s) => s.id === stage);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col gap-6 px-4 py-5 sm:px-8 sm:py-7">
      {/* Header & Control Panel */}
      <header className="rounded-2xl border border-slate-800 bg-[#0b1322] p-5 shadow-xl shadow-black/50 sm:p-6">
        <div className="flex flex-col gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/45 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-200 sm:text-sm">
                <ShieldAlert className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                AI業務適用の構造リスクと解決アーキテクチャ
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 font-mono text-xs font-semibold text-slate-300">
                ステップ進行型ライブデモ · 法人クラウド導入シナリオ
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              なぜ「裸のRAG」では事故が起こるのか？
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300 sm:text-lg">
              各ステップのボタンを押しながら、S1（裸のRAGの失敗）からS2（オントロジー定義・データ注入・決定論ハーネスによる解決）までを対話的に進められます。
            </p>
          </div>

          {/* Step Progress Bar */}
          <nav
            aria-label="デモ進行ステップ"
            className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-[#060b14] p-2.5"
          >
            {STAGE_PROGRESS.map((step, idx) => {
              const reached = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              return (
                <div
                  key={step.id}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold sm:text-sm ${
                    isCurrent
                      ? "bg-cyan-500 text-slate-950"
                      : reached
                        ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40"
                        : "bg-slate-900 text-slate-500"
                  }`}
                >
                  <span>{step.label}</span>
                </div>
              );
            })}
          </nav>

          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            {/* Left: AI vs Mock switcher + Reconnect */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                role="group"
                aria-label="実行エンジン切替"
                className="inline-flex rounded-xl border border-slate-700 bg-[#060b14] p-1"
              >
                <button
                  type="button"
                  aria-pressed={executionMode === "ai"}
                  onClick={() => handleModeChange("ai")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
                    executionMode === "ai"
                      ? "bg-cyan-500 text-slate-950 shadow-sm"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Bot className="h-4 w-4" aria-hidden="true" />
                  <span>AI実接続 ({GEMINI_MODEL_ID})</span>
                </button>
                <button
                  type="button"
                  aria-pressed={executionMode === "mock"}
                  onClick={() => handleModeChange("mock")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
                    executionMode === "mock"
                      ? "bg-emerald-500 text-slate-950 shadow-sm"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  <span>ローカルモック</span>
                </button>
              </div>

              {executionMode === "ai" && (
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${
                      connectionState === "connected"
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                        : connectionState === "connecting"
                          ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                          : connectionState === "error"
                            ? "border-rose-500/60 bg-rose-500/20 text-rose-200"
                            : "border-slate-700 bg-slate-800 text-slate-300"
                    }`}
                  >
                    {connectionState === "error" ? (
                      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {connectionState === "connected" &&
                      `接続済み${pingLatencyMs !== null ? ` (${pingLatencyMs}ms)` : ""}`}
                    {connectionState === "connecting" && "Gemini API 接続中..."}
                    {connectionState === "error" && "接続エラー"}
                    {connectionState === "idle" && "未接続（質問ボタンで接続）"}
                  </span>

                  <button
                    type="button"
                    onClick={() => void handleReconnectAi()}
                    disabled={isPinging || isS1Loading || isS2Loading}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-950/50 px-3.5 py-2 text-xs font-bold text-cyan-100 transition-colors hover:bg-cyan-900/60 disabled:opacity-60 sm:text-sm"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isPinging ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    <span>AI再接続</span>
                  </button>
                </div>
              )}
            </div>

            {/* Right: Deadline presets + Reset / Expand All */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                role="group"
                aria-label="顧客希望納期プリセット"
                className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-700 bg-[#060b14] p-1"
              >
                <span className="inline-flex items-center gap-1.5 px-2.5 text-xs font-bold text-slate-300 sm:text-sm">
                  <Clock className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  顧客希望納期:
                </span>
                {DEADLINE_PRESETS.map((preset) => {
                  const active = deadline === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectDeadline(preset.value)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors sm:text-sm ${
                        active
                          ? preset.value === 3
                            ? "bg-rose-600 text-white"
                            : "bg-cyan-500 text-slate-950"
                          : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800/80 px-3.5 py-2 text-xs font-bold text-slate-200 transition-colors hover:bg-slate-700 hover:text-white sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>最初から</span>
              </button>

              <button
                type="button"
                onClick={() => void handleExpandAll()}
                disabled={isS1Loading || isS2Loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800/80 px-3.5 py-2 text-xs font-bold text-cyan-200 transition-colors hover:border-cyan-400/60 hover:bg-slate-700 disabled:opacity-60 sm:text-sm"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>全ステップ一括表示</span>
              </button>
            </div>
          </div>

          {executionMode === "ai" && aiError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/60 bg-rose-950/45 px-4 py-3 text-sm text-rose-100"
            >
              <span>
                <strong>AI接続エラー：</strong>
                {aiError}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleReconnectAi()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  AI再接続を試す
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange("mock")}
                  className="rounded-lg border border-slate-500 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-100 hover:bg-slate-700"
                >
                  ローカルモックへ切替
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Sequential Interactive Story */}
      <main className="flex flex-col gap-6">
        <ScenarioS1Section
          stage={stage}
          deadline={deadline}
          executionMode={executionMode}
          isLoading={isS1Loading}
          answer={s1Answer}
          latencyMs={s1LatencyMs}
          errorMessage={executionMode === "ai" ? aiError : null}
          onSelectDoc={setSelectedDoc}
          onAskS1={() => void callS1(deadline, executionMode)}
          onRevealWrong={() => setStage("s1_wrong")}
          onGoToS2={() => setStage("s2_objects")}
          onRetryAi={() => void handleReconnectAi()}
        />

        {showS2Section && (
          <ScenarioS2Section
            stage={stage}
            deadline={deadline}
            executionMode={executionMode}
            isLoading={isS2Loading}
            hasS2Response={hasS2Response}
            answer={s2Answer}
            latencyMs={s2LatencyMs}
            errorMessage={executionMode === "ai" ? aiError : null}
            isTampered={isTampered}
            onToggleTamper={handleToggleTamper}
            isApproved={isApproved}
            onApprove={() => setIsApproved((prev) => !prev)}
            onInjectData={() => setStage("s2_injected")}
            onSendS2PromptToLlm={() => void callS2(deadline, executionMode, "s2_prompt")}
            onRevealS2Answer={handleRevealS2Answer}
            onRetryAi={() => void handleReconnectAi()}
          />
        )}
      </main>

      {/* Footer Conclusion Banner (revealed after S2-4 completes) */}
      {showConclusion && (
        <footer className="animate-reveal rounded-2xl border-2 border-cyan-400/50 bg-gradient-to-r from-[#0b1322] via-[#0e223d] to-[#0b1322] px-6 py-5 text-center shadow-xl">
          <p className="text-base font-extrabold leading-relaxed tracking-wide text-slate-100 sm:text-xl">
            <span className="text-cyan-300">結論：</span>
            裸のRAGは「似た文章を探す」だけのため規定の連鎖を見落として事故を起こします。業務適用には
            <span className="mx-1.5 inline-block rounded-lg bg-emerald-500/20 px-2.5 py-0.5 text-emerald-300 ring-1 ring-emerald-400/45">
              「オントロジー（オブジェクト定義＋データ注入） × 決定論ハーネス」
            </span>
            が不可欠です。
          </p>
        </footer>
      )}

      {/* Native Modal Dialog for Source Documents */}
      <SourceDocumentModal doc={selectedDoc} onClose={() => setSelectedDoc(null)} />
    </div>
  );
}
