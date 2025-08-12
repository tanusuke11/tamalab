import { useState, useEffect } from "preact/hooks";
import type { SupplementData, FilterState } from "../utils/types";
import {
  parseTSVData,
  filterSupplements,
  getUniqueCategories,
} from "../utils/dataParser";

import Header from "./Header";
import IntroSection from "./IntroSection";
import FilterButtons from "./FilterButtons";
import RecommendationChart from "./RecommendationChart";
import GanttChart from "./GanttChart";
import SupplementExplorer from "./SupplementExplorer";
import SupplementModal from "./SupplementModal";
import ReferencesSection from "./ReferencesSection";

export default function SupplementApp() {
  const [supplements, setSupplements] = useState<SupplementData[]>([]);
  const [filteredSupplements, setFilteredSupplements] = useState<
    SupplementData[]
  >([]);
  const [filters, setFilters] = useState<FilterState>({
    target: "すべて",
    recommendation: "すべて",
    category: "すべて",
  });
  const [selectedSupplement, setSelectedSupplement] =
    useState<SupplementData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  // データの初期化
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch("/supplyments.tsv");
        if (!response.ok) {
          throw new Error("TSVファイルの読み込みに失敗しました");
        }
        const tsvData = await response.text();
        const parsedData = parseTSVData(tsvData);
        const uniqueCategories = getUniqueCategories(parsedData);
        setSupplements(parsedData);
        setFilteredSupplements(parsedData);
        setCategories(uniqueCategories);
        setIsLoading(false);
      } catch (err) {
        console.error("データの読み込みに失敗しました:", err);
        setError(
          "データの読み込みに失敗しました。ページを更新してお試しください。"
        );
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // フィルターの適用
  useEffect(() => {
    const filtered = filterSupplements(
      supplements,
      filters.target,
      filters.recommendation,
      filters.category
    );
    setFilteredSupplements(filtered);
  }, [supplements, filters]);

  // モーダルを開く
  const handleSupplementClick = (supplement: SupplementData) => {
    setSelectedSupplement(supplement);
    setIsModalOpen(true);
  };

  // モーダルを閉じる
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSupplement(null);
  };

  // フィルター変更
  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  // ローディング表示
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-8"></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            レポートを読み込んでいます
          </h2>
          <p className="text-gray-600">サプリメントデータを解析中...</p>
        </div>
      </div>
    );
  }

  // エラー表示
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-8">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            エラーが発生しました
          </h2>
          <p className="text-gray-600 mb-8">{error}</p>
          <button
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            onClick={() => window.location.reload()}
          >
            ページを更新
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* ヘッダー */}
      <Header />

      {/* はじめにセクション */}
      <IntroSection />

      {/* フィルターセクション */}
      <div className="mt-8 px-4 ">
        <div className="max-w-6xl mx-auto">
          <FilterButtons
            filters={filters}
            onFilterChange={handleFilterChange}
            categories={categories}
          />
        </div>
      </div>

      {/* 推奨度チャート */}
      <RecommendationChart
        supplements={filteredSupplements}
        onSupplementClick={handleSupplementClick}
      />

      {/* ガントチャート */}
      <GanttChart
        supplements={filteredSupplements}
        onSupplementClick={handleSupplementClick}
      />

      {/* フィルターセクション */}
      <div className="mt-8 px-4 ">
        <div className="max-w-6xl mx-auto">
          <FilterButtons
            filters={filters}
            onFilterChange={handleFilterChange}
            categories={categories}
          />
        </div>
      </div>

      {/* サプリメントエクスプローラー */}
      <SupplementExplorer
        supplements={filteredSupplements}
        onSupplementClick={handleSupplementClick}
      />

      {/* 参考文献セクション */}
      <ReferencesSection supplements={filteredSupplements} />

      {/* モーダル */}
      <SupplementModal
        supplement={selectedSupplement}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      {/* フッター */}
      <footer className="py-12 px-4 bg-gray-800 text-white">
        <div className="max-w-6xl mx-auto text-center">
          <h3 className="text-xl font-semibold mb-4">妊活サプリナビ</h3>
          <p className="text-gray-300 mb-6">
            科学的エビデンスに基づく妊活サプリメント情報を提供しています
          </p>

          <div className="border-t border-gray-700 pt-6 text-sm text-gray-400">
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <strong className="text-gray-300">総サプリメント数</strong>
                <p>{supplements.length}成分</p>
              </div>
              <div>
                <strong className="text-gray-300">参考文献数</strong>
                <p>
                  {supplements.reduce((acc, s) => {
                    let count = 0;
                    if (s.参考文献1) count++;
                    if (s.参考文献2) count++;
                    if (s.参考文献3) count++;
                    return acc + count;
                  }, 0)}
                  件
                </p>
              </div>
            </div>

            <p className="mb-2">
              ⚠️
              本レポートは情報提供を目的としており、医学的アドバイスの代替ではありません。
            </p>
            <p>サプリメント摂取前には必ず医師にご相談ください。</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
