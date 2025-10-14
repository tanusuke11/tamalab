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
  const targetOptions = ["男女共通", "女性向け", "男性向け"] as const;
  const recommendationOptions = ["◎", "◯", "△"] as const;
  const categoryOptions = categories;

  const toggleFilter = <T extends string>(
    filterKey: keyof FilterState,
    value: T
  ) => {
    const currentFilters = filters[filterKey] as T[];

    const newFilters = currentFilters.includes(value)
      ? currentFilters.filter((item) => item !== value)
      : [...currentFilters, value];

    onFilterChange({
      ...filters,
      [filterKey]: newFilters,
    });
  };

  const clearFilterCategory = (filterKey: keyof FilterState) => {
    onFilterChange({
      ...filters,
      [filterKey]: [],
    });
  };

  const clearAllFilters = () => {
    onFilterChange({
      target: [],
      recommendation: [],
      category: [],
    });
  };

  const isFilterActive = (filterKey: keyof FilterState, value: string) => {
    return (filters[filterKey] as string[]).includes(value);
  };

  const hasActiveFilters =
    filters.target.length > 0 ||
    filters.recommendation.length > 0 ||
    filters.category.length > 0;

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
            <button
              className={getButtonClass(filters.target.length === 0)}
              onClick={() => clearFilterCategory("target")}
            >
              すべて
            </button>
            {targetOptions.map((option) => (
              <button
                key={option}
                className={getButtonClass(isFilterActive("target", option))}
                onClick={() => toggleFilter("target", option)}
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
            <button
              className={getButtonClass(filters.recommendation.length === 0)}
              onClick={() => clearFilterCategory("recommendation")}
            >
              すべて
            </button>
            {recommendationOptions.map((option) => (
              <button
                key={option}
                className={getButtonClass(
                  isFilterActive("recommendation", option)
                )}
                onClick={() => toggleFilter("recommendation", option)}
              >
                {`${option} レベル`}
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
            <button
              className={getButtonClass(filters.category.length === 0)}
              onClick={() => clearFilterCategory("category")}
            >
              すべて
            </button>
            {categoryOptions.map((option) => (
              <button
                key={option}
                className={getButtonClass(isFilterActive("category", option))}
                onClick={() => toggleFilter("category", option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 現在のフィルター状態表示 */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
          <span className="font-medium">現在の条件：</span>
          {!hasActiveFilters && (
            <span className="text-gray-400">すべて表示</span>
          )}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 flex-wrap">
              {filters.target.length > 0 && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                  対象: {filters.target.join(", ")}
                </span>
              )}
              {filters.recommendation.length > 0 && (
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
                  推奨度: {filters.recommendation.join(", ")}
                </span>
              )}
              {filters.category.length > 0 && (
                <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">
                  カテゴリ: {filters.category.join(", ")}
                </span>
              )}
              <button
                onClick={clearAllFilters}
                className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
              >
                すべてクリア
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
