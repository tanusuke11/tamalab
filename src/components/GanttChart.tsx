import type { SupplementData, PregnancyStage } from "../utils/types";
import { getUsageStatusColor, getRecommendationColor } from "../utils/dataParser";

interface GanttChartProps {
  supplements: SupplementData[];
  onSupplementClick?: (supplement: SupplementData) => void;
}

export default function GanttChart({
  supplements,
  onSupplementClick,
}: GanttChartProps) {
  const stages: PregnancyStage[] = [
    "採卵準備期",
    "採卵",
    "移植準備期",
    "移植",
    "妊娠初期",
    "妊娠中期",
    "妊娠後期",
    "出産",
  ];

  const stageLabels = {
    採卵準備期: "採卵準備",
    採卵: "採卵",
    移植準備期: "移植準備",
    移植: "移植",
    妊娠初期: "妊娠初期",
    妊娠中期: "妊娠中期",
    妊娠後期: "妊娠後期",
    出産: "出産",
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "推奨":
        return "◯";
      case "中止":
        return "×";
      case "医師相談必要":
        return "⚠";
      case "-":
        return "−";
      default:
        return "−";
    }
  };

  const getStatusTitle = (status: string) => {
    switch (status) {
      case "推奨":
        return "推奨";
      case "中止":
        return "中止";
      case "医師相談必要":
        return "医師相談必要";
      case "-":
        return "該当なし";
      default:
        return "該当なし";
    }
  };

  const getRecommendationIcon = (level: string) => {
    switch (level) {
      case "◎":
        return "◎";
      case "◯":
        return "◯";
      case "△":
        return "△";
      case "×":
        return "×";
      case "-":
        return "−";
      default:
        return "−";
    }
  };

  const getTargetBackgroundColor = (target: string) => {
    switch (target) {
      case "男女共通":
        return "bg-green-50/80 hover:bg-green-100";
      case "女性向け":
        return "bg-pink-50/80 hover:bg-pink-100";
      case "男性向け":
        return "bg-blue-50/80 hover:bg-blue-100";
      default:
        return "bg-gray-50/80 hover:bg-gray-100";
    }
  };

  return (
    <section className="py-8 px-4 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            📅 服用時期ガイド
          </h2>
          <p className="text-gray-600 mb-4">
            体外・顕微授精周期に焦点をあてたサプリメントの服用推奨時期
          </p>

          {/* 凡例 */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="font-medium text-gray-700">服用推奨時期：</span>
              <div className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: "#4CAF50" }}
                ></div>
                <span>推奨 (✓)</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: "#F44336" }}
                ></div>
                <span>中止 (×)</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: "#FF9800" }}
                ></div>
                <span>医師相談必要 (⚠)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-gray-200"></div>
                <span>該当なし (−)</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="font-medium text-gray-700">推奨度バッジ：</span>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: "#4A90E2" }}
                >
                  ◎
                </div>
                <span>強く推奨</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: "#50E3C2" }}
                >
                  ◯
                </div>
                <span>推奨</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: "#F5A623" }}
                >
                  △
                </div>
                <span>要検討</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: "#D0021B" }}
                >
                  ×
                </div>
                <span>非推奨</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="font-medium text-gray-700">対象：</span>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-green-50 border border-green-200"></div>
                <span>男女共通</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-pink-50 border border-pink-200"></div>
                <span>女性向け</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-50 border border-blue-200"></div>
                <span>男性向け</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="bg-gray-50">
                  <th className="sticky left-0 bg-gray-50 px-4 py-3 text-left font-semibold text-gray-800 border-r border-gray-200 min-w-[200px]">
                    成分名
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-800 min-w-[60px]">
                    時間帯
                  </th>
                  {stages.map((stage) => (
                    <th
                      key={stage}
                      className="px-3 py-3 text-center font-semibold text-gray-800 border-r border-gray-100 min-w-[80px]"
                    >
                      <div className="text-xs">{stageLabels[stage]}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {supplements.map((supplement, index) => (
                  <tr
                    key={supplement.成分名}
                    className={`border-b border-gray-100 transition-colors ${
                      onSupplementClick ? "cursor-pointer" : ""
                    } ${getTargetBackgroundColor(supplement.対象)}`}
                    onClick={() => onSupplementClick?.(supplement)}
                  >
                    <td className="sticky left-0 bg-inherit px-4 py-1 border-r border-gray-200">
                      <div className="inline-flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-gray-800">
                          {supplement.成分名}
                        </span>
                        
                        {/* 女性推奨度バッジ */}
                        {supplement.推奨度_女性 && supplement.推奨度_女性 !== "-" && (
                          <div
                            className="inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold"
                            style={{
                              backgroundColor: getRecommendationColor(supplement.推奨度_女性),
                            }}
                            title={`女性推奨度: ${supplement.推奨度_女性}`}
                          >
                            {getRecommendationIcon(supplement.推奨度_女性)}
                          </div>
                        )}
                        
                        {/* 男性推奨度バッジ（男女共通または男性向けの場合のみ表示） */}
                        {(supplement.対象 === "男女共通" || supplement.対象 === "男性向け") && 
                         supplement.推奨度_男性 && supplement.推奨度_男性 !== "-" && (
                          <div
                            className="inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold border-2 border-white"
                            style={{
                              backgroundColor: getRecommendationColor(supplement.推奨度_男性),
                            }}
                            title={`男性推奨度: ${supplement.推奨度_男性}`}
                          >
                            {getRecommendationIcon(supplement.推奨度_男性)}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-1">
                      <div className="text-sm text-gray-700">
                        {supplement.服用タイミング || "−"}
                      </div>
                    </td>

                    {stages.map((stage) => {
                      const status = supplement[stage];
                      return (
                        <td
                          key={stage}
                          className="px-3 py-1 text-center border-r border-gray-100"
                        >
                          <div
                            className="inline-flex items-center justify-center w-16 h-8 rounded text-white text-sm font-bold"
                            style={{
                              backgroundColor: getUsageStatusColor(status),
                            }}
                            title={`${stageLabels[stage]}: ${getStatusTitle(
                              status
                            )}`}
                          >
                            {getStatusLabel(status)}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-500">
          <p>※ 表をスクロールして全ての妊活ステージを確認できます。</p>
          {onSupplementClick && (
            <p>※ 行をクリックすると成分の詳細情報が表示されます。</p>
          )}
        </div>
      </div>
    </section>
  );
}
