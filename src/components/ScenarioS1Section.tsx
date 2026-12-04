"use client";

import { useEffect, useRef } from "react";
import {
  ArrowDown,
  Bot,
  ChevronRight,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  Flame,
  MessageSquareWarning,
  Play,
  RotateCw,
  Send,
  ShieldAlert,
} from "lucide-react";
import {
  GEMINI_MODEL_ID,
  PLAN_STANDARD,
  SOURCE_DOCUMENTS,
  buildS1NakedRagPrompt,
  type DeadlineOption,
  type SourceDocument,
} from "@/data/demoScenario";

export type StoryStage =
  | "s1_input"
  | "s1_answer"
  | "s1_wrong"
  | "s2_objects"
  | "s2_injected"
  | "s2_prompt"
  | "s2_complete";

const STAGE_ORDER: Record<StoryStage, number> = {
  s1_input: 0,
  s1_answer: 1,
  s1_wrong: 2,
  s2_objects: 3,
  s2_injected: 4,
  s2_prompt: 5,
  s2_complete: 6,
};

interface ScenarioS1SectionProps {
  stage: StoryStage;
  deadline: DeadlineOption;
  executionMode: "mock" | "ai";
  isLoading: boolean;
  answer: string;
  latencyMs: number | null;
  errorMessage: string | null;
  onSelectDoc: (doc: SourceDocument) => void;
  onAskS1: () => void;
  onRevealWrong: () => void;
  onGoToS2: () => void;
  onRetryAi?: () => void;
}

export function ScenarioS1Section({
  stage,
  deadline,
  executionMode,
  isLoading,
  answer,
  latencyMs,
  errorMessage,
  onSelectDoc,
  onAskS1,
  onRevealWrong,
  onGoToS2,
  onRetryAi,
}: ScenarioS1SectionProps) {
  const rank = STAGE_ORDER[stage];
  const showAnswer = rank >= 1;
  const showWrong = rank >= 2;

  const answerRef = useRef<HTMLDivElement>(null);
  const wrongRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stage === "s1_answer") {
      answerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (stage === "s1_wrong") {
      wrongRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [stage]);

  const excessDays = PLAN_STANDARD.totalDays - deadline;
  const promptText = buildS1NakedRagPrompt(deadline);

  return (
    <section
      aria-labelledby="s1-heading"
      className="rounded-2xl border border-amber-500/35 bg-[#0b1322] p-5 shadow-xl shadow-amber-950/15 sm:p-7"
    >
      {/* Scenario Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/25 pb-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-1 font-mono text-sm font-extrabold text-amber-200">
            S1 シナリオ
          </span>
          <h2
            id="s1-heading"
            className="text-xl font-extrabold tracking-tight text-amber-100 sm:text-2xl"
          >
            ⚠ 裸のRAG（単純検索＋LLM）だと、なぜ間違いが起きるのか？
          </h2>
        </div>
        <span className="rounded-full border border-rose-500/45 bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-200 sm:text-sm">
          失敗フロー：データ分断 ➔ 誤答 ➔ 重大事故
        </span>
      </div>

      <div className="space-y-5">
        {/* S1 Step 1: Data Passed to LLM */}
        <div className="rounded-xl border border-amber-500/30 bg-[#070d19] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-amber-200 sm:text-lg">
              <Database className="h-5 w-5 text-amber-400" aria-hidden="true" />
              S1-1. LLMにこういうデータを渡す（分断データの単純検索抜粋）
            </h3>
            <span className="text-xs text-slate-400 sm:text-sm">
              ※ 各カードをクリックすると元ファイル（CSV / 規程 / 日報）を確認できます
            </span>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {SOURCE_DOCUMENTS.map((doc) => {
              const isMissed = doc.id === "regulations";
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onSelectDoc(doc)}
                  className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    isMissed
                      ? "border-rose-500/45 bg-rose-950/15 hover:border-rose-400 hover:bg-rose-950/30"
                      : "border-amber-500/30 bg-[#0b1322] hover:border-amber-400/80 hover:bg-amber-950/20"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-200 sm:text-base">
                        <FileText className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                        {doc.title}
                      </span>
                      <ExternalLink
                        className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-amber-300"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 font-mono text-sm leading-relaxed text-slate-100">
                      {doc.summary}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-bold ${
                        isMissed
                          ? "bg-rose-500/20 text-rose-200"
                          : "bg-amber-500/20 text-amber-200"
                      }`}
                    >
                      {isMissed ? "裸のRAGでは検索漏れ！" : "検索でヒット"}
                    </span>
                    <span className="text-xs font-semibold text-slate-300 group-hover:text-white">
                      原票を見る →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-[#050912] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-300">
                <Send className="h-4 w-4" aria-hidden="true" />
                実際にLLMへ渡すプロンプト（規定間の関連が抜け落ちた状態）
              </span>
              <span className="rounded bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-200">
                {executionMode === "ai" ? `送信先: ${GEMINI_MODEL_ID}` : "送信先: ローカルモック"}
              </span>
            </div>
            <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-slate-200">
              {promptText}
            </pre>
          </div>

          {/* Interactive Action Button 1 */}
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onAskS1}
              disabled={isLoading}
              className="group inline-flex items-center gap-3 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-3.5 text-base font-extrabold text-white shadow-lg shadow-amber-950/50 transition-all hover:scale-[1.01] hover:from-amber-500 hover:to-orange-500 disabled:cursor-wait disabled:opacity-70 sm:text-lg"
            >
              {isLoading && stage === "s1_answer" ? (
                <RotateCw className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              )}
              <span>
                {showAnswer
                  ? "上記プロンプトをそのままLLMに再質問する"
                  : "上記プロンプトをそのままLLMに質問"}
              </span>
              <ChevronRight
                className="h-5 w-5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* S1 Step 2: LLM Answer */}
        {showAnswer && (
          <div
            ref={answerRef}
            className="animate-reveal rounded-xl border border-amber-500/45 bg-gradient-to-br from-amber-950/35 to-[#080f1d] p-4 sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-amber-200 sm:text-lg">
                <MessageSquareWarning className="h-5 w-5 text-amber-400" aria-hidden="true" />
                S1-2. こういう答えが返ってくる（自信満々な回答）
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-0.5 font-mono text-xs font-bold text-amber-200">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                {executionMode === "ai"
                  ? `LIVE AI: ${GEMINI_MODEL_ID}${latencyMs !== null ? ` (${latencyMs}ms)` : ""}`
                  : "LOCAL MOCK 応答"}
              </span>
            </div>

            {isLoading ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-3 rounded-xl border border-amber-500/35 bg-[#050a14] px-4 py-5 text-base font-semibold text-amber-200"
              >
                <RotateCw className="h-5 w-5 animate-spin text-amber-400" aria-hidden="true" />
                <span>
                  {executionMode === "ai"
                    ? `${GEMINI_MODEL_ID} へ接続してS1プロンプトの回答を取得中...`
                    : "裸のRAG応答を生成中..."}
                </span>
              </div>
            ) : errorMessage ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/60 bg-rose-950/40 px-4 py-4 text-sm text-rose-100">
                <span>⚠ AI呼び出しエラー：{errorMessage}</span>
                {onRetryAi && (
                  <button
                    type="button"
                    onClick={onRetryAi}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    AI再接続して再実行
                  </button>
                )}
              </div>
            ) : (
              <blockquote className="rounded-xl border-l-4 border-amber-400 bg-[#050a14] px-5 py-4 text-base leading-relaxed text-slate-100 sm:text-lg">
                {answer}
              </blockquote>
            )}

            <p className="mt-2.5 text-sm font-semibold text-amber-300">
              ※ AIは渡された検索結果だけで論理的に回答するため、「別文書にある追加審査・法務確認の連鎖」に気づけず堂々と標準SaaSプランを推奨します。
            </p>

            {/* Interactive Action Button 2 */}
            {!showWrong && !isLoading && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={onRevealWrong}
                  className="group inline-flex items-center gap-3 rounded-2xl border-2 border-rose-400/80 bg-gradient-to-r from-rose-600 to-red-600 px-6 py-3.5 text-base font-extrabold text-white shadow-lg shadow-rose-950/50 transition-all hover:scale-[1.01] hover:from-rose-500 hover:to-red-500 sm:text-lg"
                >
                  <ArrowDown className="h-5 w-5" aria-hidden="true" />
                  <span>実務の業務ルールと照合すると…</span>
                  <ChevronRight
                    className="h-5 w-5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}
          </div>
        )}

        {/* S1 Step 3: Why This Is Wrong */}
        {showWrong && (
          <div
            ref={wrongRef}
            className="animate-reveal rounded-xl border border-rose-500/55 bg-gradient-to-br from-rose-950/50 via-[#150b17] to-[#0b1322] p-4 sm:p-5"
          >
            <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-rose-200 sm:text-lg">
              <Flame className="h-5 w-5 text-rose-400" aria-hidden="true" />
              S1-3. これは間違いである（現場で発生する重大事故）
            </h3>

            <div className="rounded-xl border border-rose-500/35 bg-[#080a12] p-4">
              <div className="flex flex-wrap items-center gap-2 text-base text-slate-100 sm:text-lg">
                <span className="font-semibold text-slate-300">実際の所要日数：</span>
                <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono text-sm font-bold text-slate-100 sm:text-base">
                  基本 3日
                </span>
                <span aria-hidden="true" className="font-bold text-rose-400">＋</span>
                <span className="rounded-md bg-rose-950/85 px-2.5 py-1 font-mono text-sm font-bold text-rose-200 ring-1 ring-rose-500/40 sm:text-base">
                  機微データ審査 4日（SEC-PII-01）
                </span>
                <span aria-hidden="true" className="font-bold text-rose-400">＋</span>
                <span className="rounded-md bg-rose-950/85 px-2.5 py-1 font-mono text-sm font-bold text-rose-200 ring-1 ring-rose-500/40 sm:text-base">
                  金融特約NDA 3日（LGL-FIN-02）
                </span>
                <span aria-hidden="true" className="font-bold text-rose-400">＝</span>
                <strong className="rounded-md bg-rose-600/25 px-3 py-1 font-mono text-lg font-extrabold text-rose-200 ring-1 ring-rose-400/60">
                  実効 10営業日
                </strong>
              </div>

              <div className="mt-3.5 flex items-center gap-2.5 rounded-lg border border-rose-500/70 bg-rose-600/25 px-4 py-3 text-base font-extrabold text-rose-100">
                <ShieldAlert className="h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
                <span>
                  🚨 顧客希望納期（{deadline}営業日）を {excessDays}営業日超過 ＋ 無審査契約によるコンプライアンス違反（重大事故）
                </span>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-rose-100/95 sm:text-base">
              <strong className="font-extrabold text-white">結論（S1の教訓）：</strong>
              裸のRAGは「単語の類似度」で断片を拾うだけなので、規定の連鎖を見落として自信満々に間違えます。AIの言い切りがもっともらしいため、人間も誤りに気づけません。
            </p>

            {/* Interactive Action Button 3 -> S2 */}
            {rank === 2 && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={onGoToS2}
                  className="group inline-flex items-center gap-3 rounded-2xl border-2 border-cyan-400/80 bg-gradient-to-r from-cyan-600 to-emerald-600 px-7 py-4 text-base font-extrabold text-white shadow-xl shadow-cyan-950/50 transition-all hover:scale-[1.01] hover:from-cyan-500 hover:to-emerald-500 sm:text-lg"
                >
                  <Cpu className="h-5 w-5" aria-hidden="true" />
                  <span>では、どうすればこの事故を防げるのか？（S2シナリオへ）</span>
                  <ChevronRight
                    className="h-5 w-5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
