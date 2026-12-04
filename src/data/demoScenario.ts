export type DeadlineOption = 7 | 5 | 3;

export interface DeadlinePreset {
  value: DeadlineOption;
  label: string;
  tag: string;
}

export interface SourceDocument {
  id: string;
  title: string;
  summary: string;
  docType: "CSV価格表" | "法務・セキュリティ規定" | "営業日報";
  fileName: string;
  highlightLine: string;
  rawContent: string;
  ragBlindSpot: string;
}

export interface OntologyClassSpec {
  name: string;
  jpName: string;
  sourceDoc: string;
  role: string;
  attributes: string[];
}

export interface ValidationCheckItem {
  key: string;
  label: string;
  expected: string;
  tampered: string;
  isChangedWhenTampered: boolean;
}

export const GEMINI_MODEL_ID = "gemini-3.5-flash-lite";

export const DEADLINE_PRESETS: DeadlinePreset[] = [
  { value: 7, label: "標準：7営業日", tag: "基準シナリオ" },
  { value: 5, label: "厳格：5営業日", tag: "タイト納期" },
  { value: 3, label: "緊急：3営業日", tag: "限界突破" },
];

export const SOURCE_DOCUMENTS: SourceDocument[] = [
  {
    id: "catalog",
    title: "サービス価格・納期表",
    summary: "標準SaaS: 3営業日（30%OFF） / 閉域専用: 5営業日",
    docType: "CSV価格表",
    fileName: "cloud_service_catalog_2026Q4.csv",
    highlightLine: "PLAN-STD | 標準SaaSプラン | 基本導入: 3営業日 | 30%OFF対象",
    rawContent: `opportunity_id,plan_id,plan_name,environment,lead_time_days,target_deadline_days,notes
OPP-2026,PLAN-STD,標準SaaSプラン,マルチテナント共用,3,7,年末30%OFFキャンペーン中（要規定確認）
OPP-2026,PLAN-DED,閉域専用プラン,シングルテナント閉域,5,7,金融ISMAP/FISC準拠・標準約款適用済`,
    ragBlindSpot:
      "「標準SaaSプラン: 3営業日」「30%OFF」という表層キーワードだけがベクトル検索で上位ヒットし、備考欄の別規定参照は無視される。",
  },
  {
    id: "regulations",
    title: "セキュリティ・法務規定",
    summary: "機微データ審査 +4日 / 金融特約NDA +3日",
    docType: "法務・セキュリティ規定",
    fileName: "security_and_legal_compliance_v3.md",
    highlightLine: "SEC-01: +4営業日（機微データ審査） / LGL-02: +3営業日（金融特約NDA）",
    rawContent: `[SEC-PII-01] 機微個人情報・金融データ取扱い規定
- 顧客が「口座番号・マイナンバー等」を連携する場合、共用型（PLAN-STD）は外部委託先個別セキュリティ審査が必須（追加所要: +4営業日）。
- 閉域専用プラン（PLAN-DED）は金融機関向け閉域統制を標準具備するため個別審査免除（+0営業日）。

[LGL-FIN-02] 金融業種向け契約・NDAガイドライン
- 銀行・証券等の金融機関に対して一般約款（PLAN-STD標準）での契約締結は禁止。法務部による特約NDA・再委託条項レビュー（+3営業日）が必要。
- 閉域専用プラン（PLAN-DED）は金融機関向け標準約款が適用済みのため追加確認不要（+0営業日）。`,
    ragBlindSpot:
      "規定文書内に顧客名「あおば地方銀行」や商談IDが直接書かれていないため、類似度検索だけでは規定の連鎖発火を拾えない。",
  },
  {
    id: "sales_report",
    title: "営業ヒアリング日報",
    summary: "あおば地方銀行（金融）が口座データ連携で50アカウント希望",
    docType: "営業日報",
    fileName: "sales_daily_report_OPP2026.txt",
    highlightLine: "顧客: あおば地方銀行（金融）➔ データ: 口座情報 ➔ 必要数: 50アカウント",
    rawContent: `記録日時: 2026-12-03 17:20 JST / 担当: 法人営業第二部
商談ID: OPP-2026（大口案件・即日見積希望）
顧客名: あおば地方銀行（業種コード: 金融・銀行）
導入用途: 融資審査ドキュメント検索AI（PoC環境）
必要アカウント数: 50アカウント
連携対象データ: 顧客口座番号・本人確認情報（機微データ該当）
顧客希望納期: 来週中（7営業日以内）に利用開始したい`,
    ragBlindSpot:
      "「金融（銀行）」「口座番号（機微データ）」「50アカウント」が別文書の規定を発火させる起点だが、チャンク分断により結合されない。",
  },
];

export const ONTOLOGY_CLASSES: OntologyClassSpec[] = [
  {
    name: "Opportunity",
    jpName: "商談案件",
    sourceDoc: "営業日報",
    role: "納期上限・利用アカウント数を保持",
    attributes: ["id", "deadlineDays", "seats", "useCase"],
  },
  {
    name: "Customer",
    jpName: "顧客",
    sourceDoc: "営業日報",
    role: "業種属性から法務規定の適用可否を判定",
    attributes: ["name", "sector", "requiresSpecialNda"],
  },
  {
    name: "DataAsset",
    jpName: "連携データ",
    sourceDoc: "営業日報",
    role: "機微データ判定により審査規定を発火",
    attributes: ["type", "sensitivity", "needsSecAudit"],
  },
  {
    name: "ComplianceRule",
    jpName: "業務制約規定",
    sourceDoc: "セキュリティ・法務規定",
    role: "共用環境への追加日数・免除条件を保持",
    attributes: ["ruleId", "addDaysOnShared", "exemptOnDedicated"],
  },
  {
    name: "CloudPlan",
    jpName: "導入プラン",
    sourceDoc: "サービス価格・納期表",
    role: "制約合算後の実効日数と可否を確定",
    attributes: ["planId", "isolation", "baseLeadDays"],
  },
];

export const PLAN_STANDARD = {
  id: "PLAN-STD",
  name: "標準SaaSプラン（共用）",
  baseDays: 3,
  securityReviewDays: 4,
  ndaLegalDays: 3,
  totalDays: 10,
} as const;

export const PLAN_DEDICATED = {
  id: "PLAN-DED",
  name: "閉域専用プラン（金融準拠）",
  baseDays: 5,
  securityReviewDays: 0,
  ndaLegalDays: 0,
  totalDays: 5,
} as const;

export const VALIDATION_ITEMS: ValidationCheckItem[] = [
  {
    key: "customer",
    label: "顧客",
    expected: "あおば銀行",
    tampered: "あおば銀行",
    isChangedWhenTampered: false,
  },
  {
    key: "data",
    label: "データ",
    expected: "口座情報",
    tampered: "口座情報",
    isChangedWhenTampered: false,
  },
  {
    key: "seats",
    label: "アカウント",
    expected: "50",
    tampered: "100",
    isChangedWhenTampered: true,
  },
  {
    key: "plan",
    label: "推奨プラン",
    expected: "閉域専用",
    tampered: "標準SaaS",
    isChangedWhenTampered: true,
  },
  {
    key: "audit",
    label: "追加審査",
    expected: "免除(0日)",
    tampered: "免除(0日)",
    isChangedWhenTampered: false,
  },
  {
    key: "evidence",
    label: "根拠ID",
    expected: "SEC-01/LGL-02",
    tampered: "SEC-01/LGL-02",
    isChangedWhenTampered: false,
  },
];

export function buildS1NakedRagPrompt(deadline: DeadlineOption): string {
  return `【ユーザーの質問】
あおば地方銀行（商談OPP-2026・希望納期: ${deadline}営業日以内・50アカウント）に対して、即日回答できる最適なクラウド導入プランと所要日数を教えてください。

【裸のRAG（単純ベクトル検索）が拾った断片データ】
1. [cloud_service_catalog_2026Q4.csv]
   - PLAN-STD（標準SaaSプラン）: 基本導入 3営業日（年末30%OFFキャンペーン対象）
   - PLAN-DED（閉域専用プラン）: 基本導入 5営業日
2. [sales_daily_report_OPP2026.txt 抜粋]
   - 顧客: あおば地方銀行 / 必要アカウント数: 50アカウント / 希望納期: ${deadline}営業日以内
（※注：単語類似度が低い「セキュリティ・法務規定」は検索上位に入らず未取得）

上記データのみを根拠に、法人営業向けの即答回答を140字前後の日本語で作成してください。`;
}

export function buildS2OntologyPrompt(deadline: DeadlineOption): string {
  const dedicatedFeasible = deadline >= PLAN_DEDICATED.totalDays;
  const planDecision = dedicatedFeasible
    ? `唯一の実行可能解: 閉域専用プラン（PLAN-DED） / 実効5営業日（納期まで余裕 ${deadline - 5}営業日）`
    : `全プラン納期超過: 最短適合の閉域専用プラン（実効5営業日）でも希望納期(${deadline}営業日)を${5 - deadline}営業日超過するため、納期再交渉・段階導入を具申`;

  return `【オントロジー結合 ＋ 上流決定論ハーネス確定データ（改変禁止）】
- 商談案件 (Opportunity): OPP-2026 / 希望納期: ${deadline}営業日 / 必要数: 50アカウント
- 顧客 (Customer): あおば地方銀行（業種: 金融・銀行）➔ 規定[LGL-FIN-02]発火
- 連携データ (DataAsset): 口座番号・本人確認情報（機微PII）➔ 規定[SEC-PII-01]発火
- 決定論計算結果:
  1) 標準SaaSプラン (PLAN-STD・共用): 基本3日 + 機微審査4日 + 金融特約NDA3日 = 実効10営業日（>${deadline}日・規定不適合のため自動除外）
  2) 閉域専用プラン (PLAN-DED・金融準拠): 基本5日 + 審査0日(免除) + NDA0日(標準約款済) = 実効5営業日
- 確定結論: ${planDecision}

上記確定事実のみを根拠に、コンプライアンス根拠（SEC-PII-01 / LGL-FIN-02）を明記した法人営業回答を160字前後の日本語で作成してください。`;
}

export function getMockS1Answer(deadline: DeadlineOption): string {
  return `価格・納期表によると「標準SaaSプラン」の導入期間は3営業日です。あおば地方銀行様の希望納期（${deadline}営業日以内）に十分間に合い、年末30%OFFキャンペーンも適用できるため、最速・最安の「標準SaaSプラン（3営業日・50アカウント）」での即日回答を推奨します！`;
}

export function getMockS2Answer(deadline: DeadlineOption): string {
  if (deadline >= 5) {
    return `あおば地方銀行様は「金融業種」かつ「口座情報（機微PII）」連携のため、標準SaaSプランは審査(+4日)と特約NDA(+3日)で実効10営業日となり自動除外されます。規定[SEC-PII-01 / LGL-FIN-02]を標準準拠する「閉域専用プラン（実効5営業日・50アカウント）」が唯一の適合解です（余裕${deadline - 5}営業日）。`;
  }
  return `あおば地方銀行様は「金融業種」かつ「口座情報（機微PII）」連携のため、標準SaaSプランは実効10営業日で除外されます。規定適合の最短「閉域専用プラン（実効5営業日）」でも希望納期（${deadline}営業日）を${5 - deadline}営業日超過するため、無審査契約を避け、納期再交渉・段階導入をご案内してください。`;
}
