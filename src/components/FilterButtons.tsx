import type { FilterState } from "../utils/types";

interface FilterButtonsProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  categories: string[];
}

export default function FilterButtons({
  filters,
  onFilterChange,
  categories,
}: FilterButtonsProps) {
  const targetOptions = ["すべて", "男女共通", "女性向け", "男性向け"] as const;
  const recommendationOptions = ["すべて", "◎", "◯", "△"] as const;
  const categoryOptions = ["すべて", ...categories];

  const getButtonClass = (isActive: boolean) => `
    px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
    ${
      isActive
        ? "bg-slate-700 text-white shadow-lg"
        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
    }
  `;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mb-8">
      <div className="grid md:grid-cols-3 gap-6">
        {/* 対象フィルター */}
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            📍 対象で絞り込み
          </h3>
          <div className="flex flex-wrap gap-2">
            {targetOptions.map((option) => (
              <button
                key={option}
                className={getButtonClass(filters.target === option)}
                onClick={() =>
                  onFilterChange({
                    ...filters,
                    target: option,
                  })
                }
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* 推奨度フィルター */}
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            ⭐ 推奨度で絞り込み
          </h3>
          <div className="flex flex-wrap gap-2">
            {recommendationOptions.map((option) => (
              <button
                key={option}
                className={getButtonClass(filters.recommendation === option)}
                onClick={() =>
                  onFilterChange({
                    ...filters,
                    recommendation: option,
                  })
                }
              >
                {option === "すべて" ? "すべて" : `${option} レベル`}
              </button>
            ))}
          </div>
        </div>

        {/* カテゴリフィルター */}
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            🏷️ カテゴリで絞り込み
          </h3>
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((option) => (
              <button
                key={option}
                className={getButtonClass(filters.category === option)}
                onClick={() =>
                  onFilterChange({
                    ...filters,
                    category: option,
                  })
                }
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 現在のフィルター状態表示 */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span className="font-medium">現在の条件：</span>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
              対象: {filters.target}
            </span>
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
              推奨度:{" "}
              {filters.recommendation === "すべて"
                ? "すべて"
                : `${filters.recommendation} レベル`}
            </span>
            <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">
              カテゴリ: {filters.category}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
