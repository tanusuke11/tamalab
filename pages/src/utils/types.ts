// 推奨度の型定義
export type RecommendationLevel = "◎" | "◯" | "△" | "×" | "-";

// 服用推奨状況の型定義
export type UsageStatus = "推奨" | "中止" | "医師相談必要" | "-";

// サプリメント成分の型定義
export interface SupplementData {
  成分名: string;
  対象: "男女共通" | "女性向け" | "男性向け";
  カテゴリ: string;
  作用機序: string;
  不妊への期待効果_女性: string;
  推奨度_女性: RecommendationLevel;
  エビデンス_女性: string;
  エビデンススコア_女性: number;
  不妊への期待効果_男性: string;
  推奨度_男性: RecommendationLevel;
  エビデンス_男性: string;
  エビデンススコア_男性: number;
  参考文献1: string;
  参考文献1リンク: string;
  参考文献2: string;
  参考文献2リンク: string;
  参考文献3: string;
  参考文献3リンク: string;
  参考文献4: string;
  参考文献4リンク: string;
  服用期間_女性: string;
  服用タイミング: string;
  採卵準備期: UsageStatus;
  採卵: UsageStatus;
  移植準備期: UsageStatus;
  移植: UsageStatus;
  妊娠初期: UsageStatus;
  妊娠中期: UsageStatus;
  妊娠後期: UsageStatus;
  出産: UsageStatus;
  服用タイミングの理由: string;
  "1日服用量目安": string;
  過剰摂取の可否と注意点: string;
}

// 参考文献の型定義
export interface Reference {
  title: string;
  url: string;
}

// フィルター状態の型定義
export interface FilterState {
  target: ("男女共通" | "女性向け" | "男性向け")[];
  recommendation: ("◎" | "◯" | "△")[];
  category: string[];
  timing: string[];
}

// 妊活ステージの型定義
export type PregnancyStage =
  | "採卵準備期"
  | "採卵"
  | "移植準備期"
  | "移植"
  | "妊娠初期"
  | "妊娠中期"
  | "妊娠後期"
  | "出産";

// チャートデータの型定義
export interface ChartDataPoint {
  name: string;
  female: number;
  male: number;
  target: string;
}
