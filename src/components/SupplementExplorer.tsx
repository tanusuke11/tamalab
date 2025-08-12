import type { SupplementData } from "../utils/types";
import FilterButtons from "./FilterButtons";
import SupplementCard from "./SupplementCard";

interface SupplementExplorerProps {
  supplements: SupplementData[];
  onSupplementClick?: (supplement: SupplementData) => void;
}

export default function SupplementExplorer({
  supplements,
  onSupplementClick,
}: SupplementExplorerProps) {
  // 推奨度別にサプリメントをグループ化
  const groupedSupplements = {
    excellent: supplements.filter(
      (s) => s.推奨度_女性 === "◎" || s.推奨度_男性 === "◎"
    ),
    good: supplements.filter(
      (s) =>
        (s.推奨度_女性 === "◯" || s.推奨度_男性 === "◯") &&
        s.推奨度_女性 !== "◎" &&
        s.推奨度_男性 !== "◎"
    ),
    caution: supplements.filter(
      (s) =>
        (s.推奨度_女性 === "△" || s.推奨度_男性 === "△") &&
        s.推奨度_女性 !== "◎" &&
        s.推奨度_男性 !== "◎" &&
        s.推奨度_女性 !== "◯" &&
        s.推奨度_男性 !== "◯"
    ),
    others: supplements.filter(
      (s) =>
        s.推奨度_女性 === "×" ||
        s.推奨度_男性 === "×" ||
        (s.推奨度_女性 === "-" && s.推奨度_男性 === "-")
    ),
  };

  const renderSupplementGroup = (
    title: string,
    supplements: SupplementData[],
    color: string,
    icon: string
  ) => {
    if (supplements.length === 0) return null;

    return (
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-6">
          <div
            className={`w-12 h-12 rounded-full ${color} flex items-center justify-center text-white text-xl font-bold`}
          >
            {icon}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">{title}</h3>
            <p className="text-sm text-gray-600">{supplements.length}成分</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {supplements.map((supplement) => (
            <SupplementCard
              key={supplement.成分名}
              supplement={supplement}
              onClick={
                onSupplementClick
                  ? () => onSupplementClick(supplement)
                  : undefined
              }
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <section className="py-8 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            🔍 成分エクスプローラー
          </h2>
          <p className="text-gray-600 mb-4">
            推奨度レベル別に整理されたサプリメント成分一覧
          </p>

          <div className="bg-blue-50 rounded-lg p-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-blue-500 rounded-full text-white flex items-center justify-center text-xs font-bold">
                  ◎
                </div>
                <span className="text-gray-700">
                  極めて推奨：{groupedSupplements.excellent.length}成分
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-teal-400 rounded-full text-white flex items-center justify-center text-xs font-bold">
                  ◯
                </div>
                <span className="text-gray-700">
                  推奨：{groupedSupplements.good.length}成分
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-amber-500 rounded-full text-white flex items-center justify-center text-xs font-bold">
                  △
                </div>
                <span className="text-gray-700">
                  慎重に検討：{groupedSupplements.caution.length}成分
                </span>
              </div>
            </div>
          </div>
        </div>

        {renderSupplementGroup(
          "極めて推奨（◎）",
          groupedSupplements.excellent,
          "bg-blue-500",
          "◎"
        )}

        {renderSupplementGroup(
          "推奨（◯）",
          groupedSupplements.good,
          "bg-teal-400",
          "◯"
        )}

        {renderSupplementGroup(
          "慎重に検討（△）",
          groupedSupplements.caution,
          "bg-amber-500",
          "△"
        )}

        {supplements.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              該当するサプリメントが見つかりません
            </h3>
            <p className="text-gray-500">
              フィルター条件を変更してお試しください
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
