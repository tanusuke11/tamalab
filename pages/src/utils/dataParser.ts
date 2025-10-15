import type { SupplementData, RecommendationLevel, UsageStatus } from "./types";

// TSVデータをパースする関数
export function parseTSVData(tsvData: string): SupplementData[] {
  const lines = tsvData.split("\n");

  return lines
    .slice(1)
    .filter((line) => line.trim())
    .map((line) => {
      const values = line.split("\t");

      return {
        成分名: values[0] || "",
        対象: values[1] as "男女共通" | "女性向け" | "男性向け",
        カテゴリ: values[2] || "",
        作用機序: values[3] || "",
        不妊への期待効果_女性: values[4] || "",
        推奨度_女性: values[5] as RecommendationLevel,
        エビデンス_女性: values[6] || "",
        エビデンススコア_女性: parseInt(values[7]) || 0,
        不妊への期待効果_男性: values[8] || "",
        推奨度_男性: values[9] as RecommendationLevel,
        エビデンス_男性: values[10] || "",
        エビデンススコア_男性: parseInt(values[11]) || 0,
        服用タイミング: values[12] || "",
        服用タイミングの理由: values[13] || "",
        服用期間_女性: values[14] || "",
        採卵準備期: values[15] as UsageStatus,
        採卵: values[15] as UsageStatus, // 採卵準備期と同じ値を使用
        移植準備期: values[16] as UsageStatus,
        移植: values[16] as UsageStatus, // 移植準備期と同じ値を使用
        妊娠初期: values[17] as UsageStatus,
        妊娠中期: values[18] as UsageStatus, // 妊娠後期と同じ値を使用
        妊娠後期: values[18] as UsageStatus,
        出産: values[19] as UsageStatus, // 出産後の値を使用
        "1日服用量目安": values[20] || "",
        過剰摂取の可否と注意点: values[21] || "",
        参考文献1: values[22] || "",
        参考文献1リンク: values[23] || "",
        参考文献2: values[24] || "",
        参考文献2リンク: values[25] || "",
        参考文献3: values[26] || "",
        参考文献3リンク: values[27] || "",
        参考文献4: values[28] || "",
        参考文献4リンク: values[29] || "",
      };
    });
}

// 推奨度を数値に変換する関数
export function getRecommendationScore(level: RecommendationLevel): number {
  switch (level) {
    case "◎":
      return 4;
    case "◯":
      return 3;
    case "△":
      return 2;
    case "×":
      return 1;
    case "-":
      return 0;
    default:
      return 0;
  }
}

// 推奨度の色を取得する関数
export function getRecommendationColor(level: RecommendationLevel): string {
  switch (level) {
    case "◎":
      return "#4A90E2";
    case "◯":
      return "#50E3C2";
    case "△":
      return "#F5A623";
    case "×":
      return "#D0021B";
    case "-":
      return "#9CA3AF";
    default:
      return "#9CA3AF";
  }
}

// 服用状況の色を取得する関数
export function getUsageStatusColor(status: UsageStatus): string {
  switch (status) {
    case "推奨":
      return "#4CAF50";
    case "中止":
      return "#F44336";
    case "医師相談必要":
      return "#FF9800";
    case "-":
      return "#f0f0f0";
    default:
      return "#f0f0f0";
  }
}

// データをフィルタリングする関数
export function filterSupplements(
  data: SupplementData[],
  targetFilter: string[],
  recommendationFilter: string[],
  categoryFilter: string[] = [],
  timingFilter: string[] = []
): SupplementData[] {
  return data.filter((item) => {
    // 対象フィルター（空配列または配列に含まれる）
    if (targetFilter.length > 0 && !targetFilter.includes(item.対象)) {
      return false;
    }

    // 推奨度フィルター（対象フィルターの選択に応じて挙動を変える）
    if (recommendationFilter.length > 0) {
      // 対象フィルターが選択されていない場合は、女性または男性のどちらかがマッチすればOK
      if (targetFilter.length === 0) {
        const femaleMatch = recommendationFilter.includes(item.推奨度_女性);
        const maleMatch = recommendationFilter.includes(item.推奨度_男性);
        if (!femaleMatch && !maleMatch) {
          return false;
        }
      } else {
        // 対象フィルターが選択されている場合
        let shouldInclude = false;

        // 女性向けが選択されている場合は、女性推奨度を参照
        if (targetFilter.includes("女性向け")) {
          if (recommendationFilter.includes(item.推奨度_女性)) {
            shouldInclude = true;
          }
        }

        // 男性向けが選択されている場合は、男性推奨度を参照
        if (targetFilter.includes("男性向け")) {
          if (recommendationFilter.includes(item.推奨度_男性)) {
            shouldInclude = true;
          }
        }

        // 男女共通が選択されている場合は、女性または男性のどちらかがマッチすればOK
        if (targetFilter.includes("男女共通")) {
          const femaleMatch = recommendationFilter.includes(item.推奨度_女性);
          const maleMatch = recommendationFilter.includes(item.推奨度_男性);
          if (femaleMatch || maleMatch) {
            shouldInclude = true;
          }
        }

        if (!shouldInclude) {
          return false;
        }
      }
    }

    // カテゴリフィルター（空配列または配列のいずれかに含まれる）
    if (categoryFilter.length > 0) {
      const categories = item.カテゴリ.split(",").map((cat) => cat.trim());
      if (!categoryFilter.some((filter) => categories.includes(filter))) {
        return false;
      }
    }

    // 服用タイミングフィルター（空配列または配列のいずれかに含まれる）
    if (timingFilter.length > 0) {
      const timings = item.服用タイミング
        .split(",")
        .map((timing) => timing.trim());
      if (!timingFilter.some((filter) => timings.includes(filter))) {
        return false;
      }
    }

    return true;
  });
}

// 参考文献を整理する関数
export function getReferences(item: SupplementData) {
  const references = [];

  if (item.参考文献1 && item.参考文献1リンク) {
    references.push({
      title: item.参考文献1,
      url: item.参考文献1リンク,
    });
  }

  if (item.参考文献2 && item.参考文献2リンク) {
    references.push({
      title: item.参考文献2,
      url: item.参考文献2リンク,
    });
  }

  if (item.参考文献3 && item.参考文献3リンク) {
    references.push({
      title: item.参考文献3,
      url: item.参考文献3リンク,
    });
  }

  if (item.参考文献4 && item.参考文献4リンク) {
    references.push({
      title: item.参考文献4,
      url: item.参考文献4リンク,
    });
  }

  return references;
}

// チャート用のデータを準備する関数
export function prepareChartData(data: SupplementData[]) {
  return data.map((item) => ({
    name: item.成分名,
    female: getRecommendationScore(item.推奨度_女性),
    male: getRecommendationScore(item.推奨度_男性),
    target: item.対象,
  }));
}

// ユニークなカテゴリを取得する関数
export function getUniqueCategories(data: SupplementData[]): string[] {
  const categories = data
    .map((item) => item.カテゴリ)
    .filter((cat) => cat && cat.trim())
    .flatMap((cat) => cat.split(",").map((c) => c.trim()))
    .filter((cat) => cat);
  return [...new Set(categories)].sort();
}

// ユニークな服用タイミングを取得する関数
export function getUniqueTimings(data: SupplementData[]): string[] {
  const timings = data
    .map((item) => item.服用タイミング)
    .filter((timing) => timing && timing.trim())
    .flatMap((timing) => timing.split(",").map((t) => t.trim()))
    .filter((timing) => timing);
  return [...new Set(timings)].sort();
}
