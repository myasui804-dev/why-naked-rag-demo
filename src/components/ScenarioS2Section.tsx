"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Boxes,
  CheckCircle2,
  ChevronRight,
  Cpu,
  DatabaseZap,
  GitBranch,
  Lock,
  RotateCw,
  Send,
  ShieldCheck,
  ShieldX,
  UserCheck,
} from "lucide-react";
import {
  GEMINI_MODEL_ID,
  ONTOLOGY_CLASSES,
  PLAN_DEDICATED,
  PLAN_STANDARD,
  VALIDATION_ITEMS,
  buildS2OntologyPrompt,
  type DeadlineOption,
} from "@/data/demoScenario";
import { OntologyClassDiagramSvg } from "@/components/OntologyClassDiagramSvg";
import type { StoryStage } from "@/components/ScenarioS1Section";

const S2_STAGE_RANK: Record<StoryStage, number> = {
  s1_input: 0,
  s1_answer: 1,
  s1_wrong: 2,
  s2_objects: 3,
  s2_injected: 4,
  s2_prompt: 5,
  s2_complete: 6,
};

interface ScenarioS2SectionProps {
  stage: StoryStage;
  deadline: DeadlineOption;
  executionMode: "mock" | "ai";
  isLoading: boolean;
  hasS2Response: boolean;
  answer: string;
  latencyMs: number | null;
  errorMessage: string | null;
  isTampered: boolean;
  onToggleTamper: (tampered: boolean) => void;
  isApproved: boolean;
  onApprove: () => void;
  onInjectData: () => void;
  onSendS2PromptToLlm: () => void;
  onRevealS2Answer: () => void;
  onRetryAi?: () => void;
}

const MAX_BAR_DAYS = 11;

export function ScenarioS2Section({
  stage,
  deadline,
  executionMode,
  isLoading,
  hasS2Response,
  answer,
  latencyMs,
  errorMessage,
  isTampered,
  onToggleTamper,
  isApproved,
  onApprove,
  onInjectData,
  onSendS2PromptToLlm,
  onRevealS2Answer,
  onRetryAi,
}: ScenarioS2SectionProps) {
  const [showSchemaDiagram, setShowSchemaDiagram] = useState(true);
  const [showInstanceDiagram, setShowInstanceDiagram] = useState(true);

  const sectionRef = useRef<HTMLElement>(null);
  const injectedRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stage === "s2_objects") {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (stage === "s2_injected") {
      injectedRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (stage === "s2_prompt") {
      promptRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (stage === "s2_complete") {
      answerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [stage]);

  const rank = S2_STAGE_RANK[stage];
  const showInjected = rank >= 4;
  const showPrompt = rank >= 5;
  const showAnswer = rank >= 6;

  const dedicatedFeasible = deadline >= PLAN_DEDICATED.totalDays;
  const deadlineMarkerPct = Math.min((deadline / MAX_BAR_DAYS) * 100, 98);
  const promptText = buildS2OntologyPrompt(deadline);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="s2-heading"
      className="animate-reveal rounded-2xl border border-emerald-500/40 bg-[#0b1322] p-5 shadow-xl shadow-emerald-950/15 sm:p-7"
    >
      {/* Scenario Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/25 pb-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 font-mono text-sm font-extrabold text-emerald-200">
            S2 シナリオ
          </span>
          <h2
            id="s2-heading"
            className="text-xl font-extrabold tracking-tight text-emerald-100 sm:text-2xl"
          >
            ✅ ではどうするのか？ ➔ オントロジー関係推論 × 決定論ハーネスによる解決
          </h2>
        </div>
        <span className="rounded-full border border-cyan-400/45 bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-200 sm:text-sm">
          解決フロー：構造定義 ➔ データ注入 ➔ 構造化プロンプト送信 ➔ 正答
        </span>
      </div>

      <div className="space-y-5">
        {/* S2 Step 1: Recognize Ontology Objects + Toggle SVG Class Diagram */}
        <div className="rounded-xl border border-cyan-500/35 bg-[#07101d] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-cyan-200 sm:text-lg">
              <Boxes className="h-5 w-5 text-cyan-400" aria-hidden="true" />
              S2-1. まずオントロジーのオブジェクトを認識する（対象世界のクラス定義）
            </h3>

            {/* Toggle Switch for SVG Schema Class Diagram */}
            <button
              type="button"
              role="switch"
              aria-checked={showSchemaDiagram}
              onClick={() => setShowSchemaDiagram((v) => !v)}
              className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-sm font-bold transition-colors ${
                showSchemaDiagram
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                  : "border-slate-600 bg-slate-800/80 text-slate-300 hover:text-white"
              }`}
            >
              <GitBranch className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>クラス図（SVG）を表示</span>
              <span
                aria-hidden="true"
                className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                  showSchemaDiagram ? "bg-cyan-400" : "bg-slate-600"
                }`}
              >
                <span
                  className={`h-4 w-4 rounded-full bg-slate-950 transition-transform ${
                    showSchemaDiagram ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </span>
            </button>
          </div>

          <p className="mb-4 text-sm leading-relaxed text-slate-200 sm:text-base">
            文章をバラバラのチャンクのまま扱うのではなく、まず業務ドメインに登場する
            <strong className="text-cyan-200">5つのオブジェクト（クラス）と関連</strong>
            を抽出し、「どの属性がどの規定を発火させるか」の設計図（オントロジー）を設定します。
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {ONTOLOGY_CLASSES.map((cls) => (
              <div
                key={cls.name}
                className="rounded-lg border border-cyan-500/30 bg-[#0b1629] p-3"
              >
                <div className="font-mono text-xs font-bold text-cyan-300">
                  {cls.name}
                </div>
                <div className="text-sm font-extrabold text-white">{cls.jpName}</div>
                <p className="mt-1 text-xs leading-snug text-slate-300">{cls.role}</p>
                <div className="mt-2 font-mono text-[11px] text-slate-400">
                  出典: {cls.sourceDoc}
                </div>
              </div>
            ))}
          </div>

          {showSchemaDiagram && (
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-cyan-300">
                <span>▼ オントロジー・オブジェクト定義クラス図（SVG描画）</span>
                <span>関係（Relation）と計算メソッドを事前定義</span>
              </div>
              <OntologyClassDiagramSvg mode="schema" />
            </div>
          )}

          {/* Action Button 4 -> Reveal S2-2 */}
          {!showInjected && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={onInjectData}
                className="group inline-flex items-center gap-3 rounded-2xl border-2 border-emerald-400/80 bg-gradient-to-r from-emerald-600 to-cyan-600 px-7 py-4 text-base font-extrabold text-white shadow-xl shadow-emerald-950/50 transition-all hover:scale-[1.01] hover:from-emerald-500 hover:to-cyan-500 sm:text-lg"
              >
                <DatabaseZap className="h-5 w-5" aria-hidden="true" />
                <span>定義したオブジェクトに業務データを流し込む</span>
                <ChevronRight
                  className="h-5 w-5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </div>

        {/* S2 Step 2: Populate Data into Objects + Toggle SVG Instance Diagram */}
        {showInjected && (
          <div
            ref={injectedRef}
            className="animate-reveal rounded-xl border border-emerald-500/35 bg-[#07121b] p-4 sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-emerald-200 sm:text-lg">
                <DatabaseZap className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                S2-2. オブジェクトにデータを流し込む（実データ結合 ＆ 上流決定論計算）
              </h3>

              {/* Toggle Switch for Data-Populated SVG Diagram */}
              <button
                type="button"
                role="switch"
                aria-checked={showInstanceDiagram}
                onClick={() => setShowInstanceDiagram((v) => !v)}
                className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-sm font-bold transition-colors ${
                  showInstanceDiagram
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                    : "border-slate-600 bg-slate-800/80 text-slate-300 hover:text-white"
                }`}
              >
                <Cpu className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <span>データ設定済みクラス図（SVG）を表示</span>
                <span
                  aria-hidden="true"
                  className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                    showInstanceDiagram ? "bg-emerald-400" : "bg-slate-600"
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full bg-slate-950 transition-transform ${
                      showInstanceDiagram ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </span>
              </button>
            </div>

            <p className="mb-4 text-sm leading-relaxed text-slate-200 sm:text-base">
              3つの業務ファイルから抽出した実値（
              <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-cyan-200">
                あおば地方銀行
              </code>
              ・
              <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-amber-200">
                口座情報(機微)
              </code>
              ・
              <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-emerald-200">
                納期{deadline}営業日
              </code>
              ）をオブジェクトへ流し込み、LLMに任せず決定論ハーネスで日数を100%確定計算しました。
            </p>

            {showInstanceDiagram && (
              <div className="mb-4">
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-emerald-300">
                  <span>▼ 実データが流し込まれたクラス／オブジェクト図（SVG描画）</span>
                  <span>納期設定: {deadline}営業日 に連動して即座に再計算</span>
                </div>
                <OntologyClassDiagramSvg mode="instance" deadline={deadline} />
              </div>
            )}

            {/* Deterministic Calculation Bars */}
            <div className="space-y-3 rounded-xl border border-slate-800 bg-[#050a14] p-4">
              <div className="flex items-center justify-between text-sm font-bold text-emerald-200">
                <span>上流決定論ハーネスによる2プラン比較</span>
                <span className="font-mono text-cyan-300">顧客希望納期ライン: {deadline}営業日</span>
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-slate-100">
                    {PLAN_STANDARD.name}：
                    <span className="font-mono text-slate-300">
                      基本3日 + 審査4日 + NDA 3日 ＝{" "}
                    </span>
                    <strong className="font-mono text-base text-rose-300">実効 10営業日</strong>
                    <span className="font-mono text-rose-300"> ＞ {deadline}日</span>
                  </span>
                  <span className="rounded-md border border-rose-500/50 bg-rose-500/20 px-2.5 py-0.5 text-xs font-bold text-rose-200">
                    ❌ 規定違反・納期超過で自動除外
                  </span>
                </div>
                <div className="relative h-5 w-full overflow-hidden rounded-md bg-slate-900 ring-1 ring-slate-800">
                  <div className="flex h-full">
                    <div
                      style={{ width: `${(3 / MAX_BAR_DAYS) * 100}%` }}
                      className="h-full bg-slate-500/85"
                      title="基本導入 3営業日"
                    />
                    <div
                      style={{ width: `${(4 / MAX_BAR_DAYS) * 100}%` }}
                      className="h-full bg-amber-500/90"
                      title="機微データ審査 +4営業日"
                    />
                    <div
                      style={{ width: `${(3 / MAX_BAR_DAYS) * 100}%` }}
                      className="h-full bg-rose-500/95"
                      title="金融特約NDA +3営業日"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    style={{ left: `${deadlineMarkerPct}%` }}
                    className="absolute inset-y-0 w-1 bg-cyan-300 shadow-[0_0_8px_#67e8f9]"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-slate-100">
                    {PLAN_DEDICATED.name}：
                    <span className="font-mono text-slate-300">
                      基本5日 + 審査 0日 + NDA 0日 ＝{" "}
                    </span>
                    <strong
                      className={`font-mono text-base ${
                        dedicatedFeasible ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      実効 5営業日
                    </strong>
                    <span
                      className={`font-mono ${
                        dedicatedFeasible ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {" "}
                      {dedicatedFeasible ? "≦" : "＞"} {deadline}日
                    </span>
                  </span>
                  {dedicatedFeasible ? (
                    <span className="rounded-md border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
                      ⭕ 唯一の実行可能解として確定
                    </span>
                  ) : (
                    <span className="rounded-md border border-rose-500/50 bg-rose-500/20 px-2.5 py-0.5 text-xs font-bold text-rose-200">
                      ❌ 最短プランでも納期超過
                    </span>
                  )}
                </div>
                <div className="relative h-5 w-full overflow-hidden rounded-md bg-slate-900 ring-1 ring-slate-800">
                  <div
                    style={{ width: `${(5 / MAX_BAR_DAYS) * 100}%` }}
                    className={`h-full transition-[width] duration-300 ${
                      dedicatedFeasible ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    style={{ left: `${deadlineMarkerPct}%` }}
                    className="absolute inset-y-0 w-1 bg-cyan-300 shadow-[0_0_8px_#67e8f9]"
                  />
                </div>
              </div>

              <div
                className={`mt-2 rounded-lg border-2 px-4 py-3 text-sm font-extrabold sm:text-base ${
                  dedicatedFeasible
                    ? "border-emerald-300 bg-white text-slate-950"
                    : "border-rose-400 bg-white text-rose-950"
                }`}
              >
                {dedicatedFeasible
                  ? `✅ 決定論確定解：金融規定適合の「閉域専用プラン（実効 5営業日）」を唯一解として確定（余裕: ${deadline - 5}営業日）`
                  : `🚨 決定論確定解：最短適合の「閉域専用プラン（5営業日）」でも納期を ${5 - deadline}営業日超過。無審査契約を禁止し、納期再交渉・段階導入を具申`}
              </div>
            </div>

            {/* Action Button 5 -> Open S2-3 & automatically send structured prompt to LLM */}
            {!showPrompt && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={onSendS2PromptToLlm}
                  className="group inline-flex items-center gap-3 rounded-2xl border-2 border-cyan-400/80 bg-gradient-to-r from-cyan-600 to-emerald-600 px-7 py-4 text-base font-extrabold text-white shadow-xl shadow-cyan-950/50 transition-all hover:scale-[1.01] hover:from-cyan-500 hover:to-emerald-500 sm:text-lg"
                >
                  <Send className="h-5 w-5" aria-hidden="true" />
                  <span>オントロジーで結合・確定した構造化プロンプトを自動でLLMへ送信</span>
                  <ChevronRight
                    className="h-5 w-5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}
          </div>
        )}

        {/* S2 Step 3: Structured Prompt Sent to LLM + Interactive Button for S2-4 */}
        {showPrompt && (
          <div
            ref={promptRef}
            className="animate-reveal rounded-xl border border-cyan-500/35 bg-[#07101d] p-4 sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-cyan-200 sm:text-lg">
                <Send className="h-5 w-5 text-cyan-400" aria-hidden="true" />
                S2-3. オントロジーにより構造化・決定論評価済みのデータをLLMに渡す
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-cyan-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-200">
                  {executionMode === "ai" ? `送信先: ${GEMINI_MODEL_ID}` : "送信先: ローカルモック"}
                </span>
                {isLoading ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/50 bg-cyan-500/15 px-3 py-0.5 text-xs font-bold text-cyan-200">
                    <RotateCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    LLMへ送信中...
                  </span>
                ) : hasS2Response && !errorMessage ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-0.5 text-xs font-bold text-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    LLM応答を受信済み
                  </span>
                ) : null}
              </div>
            </div>

            <pre className="whitespace-pre-wrap break-words rounded-xl border border-cyan-500/25 bg-[#050912] p-4 font-mono text-sm leading-relaxed text-slate-100">
              {promptText}
            </pre>

            {/* Action Button 6 -> Open S2-4 box */}
            {!showAnswer && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={onRevealS2Answer}
                  className="group inline-flex items-center gap-3 rounded-2xl border-2 border-emerald-400/85 bg-gradient-to-r from-emerald-600 to-teal-600 px-7 py-4 text-base font-extrabold text-white shadow-xl shadow-emerald-950/50 transition-all hover:scale-[1.01] hover:from-emerald-500 hover:to-teal-500 sm:text-lg"
                >
                  {isLoading ? (
                    <RotateCw className="h-5 w-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  )}
                  <span>構造化プロンプトに対するLLMの回答 ＆ 下流機械照合</span>
                  <ChevronRight
                    className="h-5 w-5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}
          </div>
        )}

        {/* S2 Step 4: Correct Answer + Downstream Verification */}
        {showAnswer && (
          <div
            ref={answerRef}
            className={`animate-reveal rounded-xl border p-4 transition-colors sm:p-5 ${
              isTampered
                ? "border-rose-500/65 bg-rose-950/25"
                : "border-emerald-500/45 bg-gradient-to-br from-emerald-950/35 to-[#07111a]"
            }`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-emerald-200 sm:text-lg">
                <ShieldCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                S2-4. 正しい答えが返ってくる（＋ 下流バリデーション＆承認ゲート）
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3 py-0.5 font-mono text-xs font-bold text-emerald-200">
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
                className="mb-4 flex items-center gap-3 rounded-xl border border-emerald-500/35 bg-[#050a14] px-4 py-5 text-base font-semibold text-emerald-200"
              >
                <RotateCw className="h-5 w-5 animate-spin text-emerald-400" aria-hidden="true" />
                <span>
                  {executionMode === "ai"
                    ? `${GEMINI_MODEL_ID} からの構造化プロンプト回答を取得中...`
                    : "オントロジー確定応答を生成中..."}
                </span>
              </div>
            ) : errorMessage ? (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/60 bg-rose-950/40 px-4 py-4 text-sm text-rose-100">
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
              <blockquote className="mb-4 rounded-xl border-l-4 border-emerald-400 bg-[#050a14] px-5 py-4 text-base leading-relaxed text-slate-100 sm:text-lg">
                {answer}
              </blockquote>
            )}

            {/* Downstream Validation & Tamper Simulation */}
            {!isLoading && !errorMessage && (
              <div className="rounded-xl border border-slate-800 bg-[#050a14] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-200">
                    下流ハーネス6項目機械照合（万が一LLMが改ざん・ハルシネーションを起こしても自動遮断）
                  </span>
                  <div
                    role="group"
                    aria-label="LLM出力検証モード切替"
                    className="inline-flex rounded-lg border border-slate-700 bg-[#0b1322] p-1"
                  >
                    <button
                      type="button"
                      aria-pressed={!isTampered}
                      onClick={() => onToggleTamper(false)}
                      className={`rounded-md px-3 py-1 text-xs font-bold transition-colors sm:text-sm ${
                        !isTampered
                          ? "bg-emerald-600 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      正常LLM応答
                    </button>
                    <button
                      type="button"
                      aria-pressed={isTampered}
                      onClick={() => onToggleTamper(true)}
                      className={`rounded-md px-3 py-1 text-xs font-bold transition-colors sm:text-sm ${
                        isTampered
                          ? "bg-rose-600 text-white"
                          : "text-amber-300 hover:bg-rose-950/50 hover:text-rose-200"
                      }`}
                    >
                      ⚠ LLM改ざん模擬（嘘を吐かせる）
                    </button>
                  </div>
                </div>

                <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {VALIDATION_ITEMS.map((item) => {
                    const failed = isTampered && item.isChangedWhenTampered;
                    const displayValue = isTampered ? item.tampered : item.expected;
                    return (
                      <div
                        key={item.key}
                        className={`rounded-lg border px-3 py-2 text-xs sm:text-sm ${
                          failed
                            ? "border-rose-500/75 bg-rose-950/60 text-rose-100"
                            : "border-emerald-500/35 bg-emerald-950/25 text-emerald-100"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>{item.label}</span>
                          <span
                            className={
                              failed ? "font-extrabold text-rose-300" : "font-bold text-emerald-300"
                            }
                          >
                            {failed ? "NG" : "OK"}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate font-mono font-bold">
                          {displayValue}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {!isTampered ? (
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-200">
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>
                        ✅ 6項目機械照合 ALL PASS ➔ 営業責任者の承認ゲートへ安全に提示
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm font-bold text-rose-200">
                      <ShieldX className="h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
                      <span>
                        🛑 MISMATCH検知（プランを標準SaaS・アカウント数を100へ改ざん）➔ 即座に実行を自動ブロック
                      </span>
                    </div>
                  )}

                  {isTampered ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-950/75 px-4 py-2 text-sm font-bold text-rose-200 opacity-85"
                    >
                      <Lock className="h-4 w-4 text-rose-300" aria-hidden="true" />
                      承認ボタンロック（見積送付ブロック）
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onApprove}
                      aria-pressed={isApproved}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
                        isApproved
                          ? "border-cyan-400 bg-cyan-500/25 text-cyan-100"
                          : "border-emerald-400 bg-emerald-600 text-white hover:bg-emerald-500"
                      }`}
                    >
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                      {isApproved
                        ? "営業責任者 承認完了 ✓"
                        : dedicatedFeasible
                          ? "営業責任者：閉域専用プラン見積を承認"
                          : "営業責任者：納期再交渉・段階導入を承認"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
