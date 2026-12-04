"use client";

import type { DeadlineOption } from "@/data/demoScenario";

interface OntologyClassDiagramSvgProps {
  mode: "schema" | "instance";
  deadline?: DeadlineOption;
}

export function OntologyClassDiagramSvg({
  mode,
  deadline = 7,
}: OntologyClassDiagramSvgProps) {
  const isInstance = mode === "instance";
  const dedicatedFeasible = deadline >= 5;

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-cyan-500/30 bg-[#050a14] p-3">
      <svg
        role="img"
        aria-label={
          isInstance
            ? "データが設定されたオントロジー・クラス図（インスタンス図）"
            : "オントロジーのオブジェクト定義クラス図"
        }
        viewBox="0 0 1160 400"
        className="h-auto w-full min-w-[760px]"
      >
        <defs>
          <marker
            id={`arrow-${mode}-cyan`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee" />
          </marker>
          <marker
            id={`arrow-${mode}-amber`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24" />
          </marker>
          <marker
            id={`arrow-${mode}-emerald`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
          </marker>
          <marker
            id={`arrow-${mode}-rose`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185" />
          </marker>
        </defs>

        {/* Subtle grid background */}
        <rect width="1160" height="400" rx="10" fill="#050a14" />

        {/* === RELATION LINES === */}
        {/* Opportunity -> Customer */}
        <line
          x1="270"
          y1="95"
          x2="420"
          y2="95"
          stroke="#22d3ee"
          strokeWidth="2.2"
          markerEnd={`url(#arrow-${mode}-cyan)`}
        />
        <rect x="295" y="72" width="102" height="20" rx="4" fill="#081224" />
        <text
          x="346"
          y="86"
          textAnchor="middle"
          fill="#67e8f9"
          fontSize="12"
          fontWeight="700"
        >
          対象顧客 1..1
        </text>

        {/* Opportunity -> DataAsset */}
        <line
          x1="150"
          y1="168"
          x2="150"
          y2="232"
          stroke="#fbbf24"
          strokeWidth="2.2"
          markerEnd={`url(#arrow-${mode}-amber)`}
        />
        <rect x="86" y="188" width="128" height="20" rx="4" fill="#081224" />
        <text
          x="150"
          y="202"
          textAnchor="middle"
          fill="#fde68a"
          fontSize="12"
          fontWeight="700"
        >
          連携データ 1..*
        </text>

        {/* Customer -> ComplianceRule */}
        <line
          x1="560"
          y1="168"
          x2="560"
          y2="232"
          stroke="#fbbf24"
          strokeWidth="2.2"
          markerEnd={`url(#arrow-${mode}-amber)`}
        />
        <rect x="492" y="188" width="136" height="20" rx="4" fill="#081224" />
        <text
          x="560"
          y="202"
          textAnchor="middle"
          fill="#fde68a"
          fontSize="12"
          fontWeight="700"
        >
          業種規定発火 1..*
        </text>

        {/* DataAsset -> ComplianceRule */}
        <line
          x1="270"
          y1="305"
          x2="420"
          y2="305"
          stroke="#fbbf24"
          strokeWidth="2.2"
          markerEnd={`url(#arrow-${mode}-amber)`}
        />
        <rect x="288" y="282" width="116" height="20" rx="4" fill="#081224" />
        <text
          x="346"
          y="296"
          textAnchor="middle"
          fill="#fde68a"
          fontSize="12"
          fontWeight="700"
        >
          機微審査発火
        </text>

        {/* Opportunity -> CloudPlan */}
        <line
          x1="700"
          y1="95"
          x2="855"
          y2="95"
          stroke="#34d399"
          strokeWidth="2.2"
          markerEnd={`url(#arrow-${mode}-emerald)`}
        />
        <rect x="720" y="72" width="116" height="20" rx="4" fill="#081224" />
        <text
          x="778"
          y="86"
          textAnchor="middle"
          fill="#6ee7b7"
          fontSize="12"
          fontWeight="700"
        >
          候補プラン 1..*
        </text>

        {/* ComplianceRule -> CloudPlan */}
        <path
          d="M 700 305 L 780 305 L 780 155 L 855 155"
          fill="none"
          stroke={isInstance ? "#fb7185" : "#22d3ee"}
          strokeWidth="2.2"
          strokeDasharray="6 4"
          markerEnd={`url(#arrow-${mode}-${isInstance ? "rose" : "cyan"})`}
        />
        <rect x="720" y="220" width="122" height="22" rx="4" fill="#081224" />
        <text
          x="781"
          y="235"
          textAnchor="middle"
          fill={isInstance ? "#fda4af" : "#67e8f9"}
          fontSize="12"
          fontWeight="700"
        >
          {isInstance ? "日数加算・制約" : "制約適用・検証"}
        </text>

        {/* === CLASS 1: Opportunity === */}
        <g transform="translate(24, 24)">
          <rect
            width="246"
            height="144"
            rx="10"
            fill="#0b1629"
            stroke="#22d3ee"
            strokeWidth="2"
          />
          <rect width="246" height="36" rx="10" fill="#0e2942" />
          <rect y="24" width="246" height="12" fill="#0e2942" />
          <text
            x="123"
            y="24"
            textAnchor="middle"
            fill="#e0f2fe"
            fontSize="14"
            fontWeight="800"
          >
            {isInstance ? "opp: Opportunity（商談）" : "«Class» Opportunity（商談）"}
          </text>
          <line x1="0" y1="36" x2="246" y2="36" stroke="#22d3ee" strokeOpacity="0.4" />
          <text x="14" y="60" fill="#cbd5e1" fontSize="13" fontFamily="monospace">
            {isInstance ? "id = 'OPP-2026'" : "+ id: string"}
          </text>
          <text
            x="14"
            y="84"
            fill={isInstance ? "#67e8f9" : "#cbd5e1"}
            fontSize="13"
            fontWeight={isInstance ? "700" : "400"}
            fontFamily="monospace"
          >
            {isInstance ? `deadlineDays = ${deadline} 営業日` : "+ deadlineDays: number"}
          </text>
          <text x="14" y="108" fill="#cbd5e1" fontSize="13" fontFamily="monospace">
            {isInstance ? "seats = 50 アカウント" : "+ seats: number"}
          </text>
          <text x="14" y="132" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            {isInstance ? "useCase = '融資審査AI'" : "+ useCase: string"}
          </text>
        </g>

        {/* === CLASS 2: Customer === */}
        <g transform="translate(420, 24)">
          <rect
            width="280"
            height="144"
            rx="10"
            fill="#0b1629"
            stroke="#22d3ee"
            strokeWidth="2"
          />
          <rect width="280" height="36" rx="10" fill="#0e2942" />
          <rect y="24" width="280" height="12" fill="#0e2942" />
          <text
            x="140"
            y="24"
            textAnchor="middle"
            fill="#e0f2fe"
            fontSize="14"
            fontWeight="800"
          >
            {isInstance ? "cust: Customer（顧客）" : "«Class» Customer（顧客）"}
          </text>
          <line x1="0" y1="36" x2="280" y2="36" stroke="#22d3ee" strokeOpacity="0.4" />
          <text x="14" y="60" fill="#cbd5e1" fontSize="13" fontFamily="monospace">
            {isInstance ? "name = 'あおば地方銀行'" : "+ name: string"}
          </text>
          <text
            x="14"
            y="84"
            fill={isInstance ? "#fde68a" : "#cbd5e1"}
            fontSize="13"
            fontWeight={isInstance ? "700" : "400"}
            fontFamily="monospace"
          >
            {isInstance ? "sector = '金融・銀行'" : "+ sector: '金融' | '一般'"}
          </text>
          <text
            x="14"
            y="108"
            fill={isInstance ? "#fde68a" : "#cbd5e1"}
            fontSize="13"
            fontWeight={isInstance ? "700" : "400"}
            fontFamily="monospace"
          >
            {isInstance ? "requiresSpecialNda = true" : "+ requiresSpecialNda: boolean"}
          </text>
          <text x="14" y="132" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            {isInstance ? "source = 営業ヒアリング日報" : "+ getApplicableRules()"}
          </text>
        </g>

        {/* === CLASS 3: DataAsset === */}
        <g transform="translate(24, 232)">
          <rect
            width="246"
            height="144"
            rx="10"
            fill="#141322"
            stroke="#fbbf24"
            strokeWidth="2"
          />
          <rect width="246" height="36" rx="10" fill="#2e210b" />
          <rect y="24" width="246" height="12" fill="#2e210b" />
          <text
            x="123"
            y="24"
            textAnchor="middle"
            fill="#fef3c7"
            fontSize="14"
            fontWeight="800"
          >
            {isInstance ? "data: DataAsset（データ）" : "«Class» DataAsset（データ）"}
          </text>
          <line x1="0" y1="36" x2="246" y2="36" stroke="#fbbf24" strokeOpacity="0.4" />
          <text x="14" y="60" fill="#e2e8f0" fontSize="13" fontFamily="monospace">
            {isInstance ? "type = '口座番号・本人確認'" : "+ type: string"}
          </text>
          <text
            x="14"
            y="84"
            fill={isInstance ? "#fde68a" : "#cbd5e1"}
            fontSize="13"
            fontWeight={isInstance ? "700" : "400"}
            fontFamily="monospace"
          >
            {isInstance ? "sensitivity = '機微PII'" : "+ sensitivity: '機微' | '公開'"}
          </text>
          <text
            x="14"
            y="108"
            fill={isInstance ? "#fde68a" : "#cbd5e1"}
            fontSize="13"
            fontWeight={isInstance ? "700" : "400"}
            fontFamily="monospace"
          >
            {isInstance ? "needsSecAudit = true" : "+ needsSecAudit: boolean"}
          </text>
          <text x="14" y="132" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            {isInstance ? "source = 営業ヒアリング日報" : "+ matchPolicy()"}
          </text>
        </g>

        {/* === CLASS 4: ComplianceRule === */}
        <g transform="translate(420, 232)">
          <rect
            width="280"
            height="144"
            rx="10"
            fill="#19101a"
            stroke="#fbbf24"
            strokeWidth="2"
          />
          <rect width="280" height="36" rx="10" fill="#36181c" />
          <rect y="24" width="280" height="12" fill="#36181c" />
          <text
            x="140"
            y="24"
            textAnchor="middle"
            fill="#ffe4e6"
            fontSize="14"
            fontWeight="800"
          >
            {isInstance ? "rules: ComplianceRule（規定）" : "«Class» ComplianceRule（規定）"}
          </text>
          <line x1="0" y1="36" x2="280" y2="36" stroke="#fbbf24" strokeOpacity="0.4" />
          <text
            x="14"
            y="60"
            fill={isInstance ? "#fda4af" : "#cbd5e1"}
            fontSize="13"
            fontWeight={isInstance ? "700" : "400"}
            fontFamily="monospace"
          >
            {isInstance ? "SEC-PII-01: 共用型は審査 +4日" : "+ ruleId: string"}
          </text>
          <text
            x="14"
            y="84"
            fill={isInstance ? "#fda4af" : "#cbd5e1"}
            fontSize="13"
            fontWeight={isInstance ? "700" : "400"}
            fontFamily="monospace"
          >
            {isInstance ? "LGL-FIN-02: 共用型はNDA +3日" : "+ addDaysOnShared: number"}
          </text>
          <text
            x="14"
            y="108"
            fill={isInstance ? "#6ee7b7" : "#cbd5e1"}
            fontSize="13"
            fontWeight={isInstance ? "700" : "400"}
            fontFamily="monospace"
          >
            {isInstance ? "閉域専用: 上記2規定を免除 (+0日)" : "+ exemptOnDedicated: boolean"}
          </text>
          <text x="14" y="132" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            {isInstance ? "source = セキュリティ・法務規定" : "+ calcDelay(plan)"}
          </text>
        </g>

        {/* === CLASS 5: CloudPlan (or Evaluated Plans in Instance Mode) === */}
        <g transform="translate(856, 24)">
          <rect
            width="280"
            height={isInstance ? "352" : "180"}
            rx="10"
            fill="#07191a"
            stroke="#34d399"
            strokeWidth="2"
          />
          <rect width="280" height="36" rx="10" fill="#0b2d2b" />
          <rect y="24" width="280" height="12" fill="#0b2d2b" />
          <text
            x="140"
            y="24"
            textAnchor="middle"
            fill="#d1fae5"
            fontSize="14"
            fontWeight="800"
          >
            {isInstance ? "plans: 決定論評価結果" : "«Class» CloudPlan（プラン）"}
          </text>
          <line x1="0" y1="36" x2="280" y2="36" stroke="#34d399" strokeOpacity="0.4" />

          {!isInstance ? (
            <>
              <text x="14" y="62" fill="#cbd5e1" fontSize="13" fontFamily="monospace">
                {"+ planId: 'PLAN-STD' | 'PLAN-DED'"}
              </text>
              <text x="14" y="86" fill="#cbd5e1" fontSize="13" fontFamily="monospace">
                {"+ isolation: '共用' | '閉域専用'"}
              </text>
              <text x="14" y="110" fill="#cbd5e1" fontSize="13" fontFamily="monospace">
                + baseLeadDays: number
              </text>
              <text x="14" y="134" fill="#6ee7b7" fontSize="13" fontFamily="monospace">
                + effectiveDays(): number
              </text>
              <text x="14" y="158" fill="#6ee7b7" fontSize="13" fontFamily="monospace">
                + isFeasible(deadline): bool
              </text>
            </>
          ) : (
            <>
              {/* PLAN-STD Instance Card */}
              <rect
                x="14"
                y="50"
                width="252"
                height="130"
                rx="8"
                fill="#1d0d16"
                stroke="#fb7185"
                strokeWidth="1.5"
              />
              <text x="26" y="72" fill="#fecdd3" fontSize="13" fontWeight="800">
                PLAN-STD（標準SaaS・共用）
              </text>
              <text x="26" y="94" fill="#e2e8f0" fontSize="12" fontFamily="monospace">
                基本: 3日 + 審査: 4日 + NDA: 3日
              </text>
              <text
                x="26"
                y="118"
                fill="#fda4af"
                fontSize="14"
                fontWeight="800"
                fontFamily="monospace"
              >
                実効 = 10日 (&gt; {deadline}日)
              </text>
              <rect x="26" y="132" width="134" height="28" rx="6" fill="#9f1239" />
              <text x="93" y="151" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">
                ❌ 規定・納期除外
              </text>

              {/* PLAN-DED Instance Card */}
              <rect
                x="14"
                y="196"
                width="252"
                height="138"
                rx="8"
                fill={dedicatedFeasible ? "#09251e" : "#1d0d16"}
                stroke={dedicatedFeasible ? "#34d399" : "#fb7185"}
                strokeWidth="1.8"
              />
              <text x="26" y="218" fill="#d1fae5" fontSize="13" fontWeight="800">
                PLAN-DED（閉域専用・金融）
              </text>
              <text x="26" y="240" fill="#e2e8f0" fontSize="12" fontFamily="monospace">
                基本: 5日 + 審査: 0日 + NDA: 0日
              </text>
              <text
                x="26"
                y="264"
                fill={dedicatedFeasible ? "#6ee7b7" : "#fda4af"}
                fontSize="14"
                fontWeight="800"
                fontFamily="monospace"
              >
                {`実効 = 5日 (${dedicatedFeasible ? "≦" : ">"} ${deadline}日)`}
              </text>
              <rect
                x="26"
                y="278"
                width="172"
                height="30"
                rx="6"
                fill={dedicatedFeasible ? "#059669" : "#9f1239"}
              />
              <text x="112" y="298" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">
                {dedicatedFeasible
                  ? `⭕ 唯一解確定(余裕${deadline - 5}日)`
                  : `❌ ${5 - deadline}日超過(再交渉)`}
              </text>
            </>
          )}
        </g>
      </svg>
    </div>
  );
}
