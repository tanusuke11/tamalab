import type { SupplementData } from "../utils/types";
import { getRecommendationColor } from "../utils/dataParser";

interface SupplementCardProps {
  supplement: SupplementData;
  onClick?: () => void;
}

export default function SupplementCard({
  supplement,
  onClick,
}: SupplementCardProps) {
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

  const getTargetColor = (target: string) => {
    switch (target) {
      case "男女共通":
        return "bg-purple-100 text-purple-800";
      case "女性向け":
        return "bg-pink-100 text-pink-800";
      case "男性向け":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getCategoryColor = (category: string) => {
    if (category.includes("抗酸化")) return "bg-green-100 text-green-700";
    if (category.includes("ホルモン")) return "bg-orange-100 text-orange-700";
    if (category.includes("神経系")) return "bg-indigo-100 text-indigo-700";
    if (category.includes("代謝")) return "bg-yellow-100 text-yellow-700";
    if (category.includes("免疫")) return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-700";
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${
        onClick ? "cursor-pointer hover:border-blue-300" : ""
      }`}
      id={`card-${supplement.成分名}`}
      onClick={onClick}
    >
      {/* ヘッダー */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            {supplement.成分名}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${getTargetColor(
                supplement.対象
              )}`}
            >
              {supplement.対象}
            </span>
            {supplement.カテゴリ.split(",").map((category, index) => (
              <span
                key={index}
                className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(
                  category.trim()
                )}`}
              >
                {category.trim()}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 推奨度 */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <div className="text-sm text-gray-500 mb-1">女性推奨度</div>
          <div
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-white font-bold text-lg"
            style={{
              backgroundColor: getRecommendationColor(supplement.推奨度_女性),
            }}
          >
            {getRecommendationIcon(supplement.推奨度_女性)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            スコア: {supplement.エビデンススコア_女性}
          </div>
        </div>
        <div className="text-center">
          <div className="text-sm text-gray-500 mb-1">男性推奨度</div>
          <div
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-white font-bold text-lg"
            style={{
              backgroundColor: getRecommendationColor(supplement.推奨度_男性),
            }}
          >
            {getRecommendationIcon(supplement.推奨度_男性)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            スコア: {supplement.エビデンススコア_男性}
          </div>
        </div>
      </div>

      {/* 作用機序 */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">作用機序</h4>
        <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
          {supplement.作用機序}
        </p>
      </div>

      {/* 期待効果 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {supplement.不妊への期待効果_女性 &&
          supplement.不妊への期待効果_女性 !== "-" && (
            <div>
              <h4 className="text-sm font-semibold text-pink-700 mb-1">
                女性への効果
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                {supplement.不妊への期待効果_女性}
              </p>
            </div>
          )}
        {supplement.不妊への期待効果_男性 &&
          supplement.不妊への期待効果_男性 !== "-" && (
            <div>
              <h4 className="text-sm font-semibold text-blue-700 mb-1">
                男性への効果
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                {supplement.不妊への期待効果_男性}
              </p>
            </div>
          )}
      </div>

      {/* 服用情報 */}
      <div className="border-t border-gray-100 pt-4">
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="font-medium text-gray-700">推奨タイミング：</span>
            <span className="text-gray-600">
              {supplement.服用タイミング || "−"}
            </span>
          </div>
          <div>
            <span className="font-medium text-gray-700">1日服用量：</span>
            <span className="text-gray-600">
              {supplement["1日服用量目安"]
                ? supplement["1日服用量目安"].substring(0, 20) +
                  (supplement["1日服用量目安"].length > 20 ? "..." : "")
                : "−"}
            </span>
          </div>
        </div>
      </div>

      {onClick && (
        <div className="mt-4 text-right">
          <span className="text-sm text-blue-600 hover:text-blue-800">
            詳細を見る →
          </span>
        </div>
      )}
    </div>
  );
}
