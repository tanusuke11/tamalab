import { useState, useEffect } from "preact/hooks";
import type { SupplementData, FilterState } from "../utils/types";
import {
  filterSupplements,
  getUniqueCategories,
  getUniqueTimings,
} from "../utils/dataParser";
import { useSupplements } from "../hooks/useSupplyments";

import Header from "./Header";
import TableOfContents from "./TableOfContents";
import IntroSection from "./IntroSection";
import FilterButtons from "./FilterButtons";
import RecommendationChart from "./RecommendationChart";
import GanttChart from "./GanttChart";
import SupplementExplorer from "./SupplementExplorer";
import SupplementModal from "./SupplementModal";
import ReferencesSection from "./ReferencesSection";
import ScrollToTopButton from "./ScrollToTopButton";
import HamburgerMenu from "./HamburgerMenu";

export default function SupplementApp() {
  // GASエンドポイントからデータを取得
  const {
    data: supplements,
    loading: isLoading,
    error,
    refetch,
    fromCache,
    clearCache,
  } = useSupplements();

  const [filteredSupplements, setFilteredSupplements] = useState<
    SupplementData[]
  >([]);
  const [filters, setFilters] = useState<FilterState>({
    target: [],
    recommendation: [],
    category: [],
    timing: [],
  });
  const [selectedSupplement, setSelectedSupplement] =
    useState<SupplementData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [timings, setTimings] = useState<string[]>([]);

  // データが読み込まれたときにカテゴリと服用タイミングを設定
  useEffect(() => {
    if (supplements.length > 0) {
      const uniqueCategories = getUniqueCategories(supplements);
      const uniqueTimings = getUniqueTimings(supplements);
      setCategories(uniqueCategories);
      setTimings(uniqueTimings);
      setFilteredSupplements(supplements);
    }
  }, [supplements]);

  // フィルターの適用
  useEffect(() => {
    const filtered = filterSupplements(
      supplements,
      filters.target,
      filters.recommendation,
      filters.category,
      filters.timing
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
          <h2 className="text-2xl font-bold text-gray-800 mb-4">ロード中</h2>
          <p className="text-gray-600">データを取得しています...</p>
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
          <div className="space-y-4">
            <div className="space-x-4">
              <button
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                onClick={refetch}
              >
                再取得
              </button>
              <button
                className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                onClick={clearCache}
              >
                キャッシュクリア
              </button>
            </div>
            <button
              className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              onClick={() => window.location.reload()}
            >
              ページを更新
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="top" className="min-h-screen">
      {/* ハンバーガーメニュー */}
      <HamburgerMenu />

      {/* ヘッダー */}
      <Header />

      {/* キャッシュ状態バナー */}
      {fromCache && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4">
          <div className="flex items-center justify-center gap-3">
            <div className="relative">
              <svg
                className="h-3 w-3 text-green-400 animate-slow-pulse"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="absolute -inset-1 bg-green-400 rounded-full opacity-30 animate-slow-ping"></div>
            </div>
            <p className="text-sm text-green-700">
              高速表示: キャッシュされたデータを表示中
            </p>
            <button
              onClick={refetch}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-green-600 hover:text-green-800 hover:bg-green-100 rounded-md transition-colors"
            >
              <svg
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              最新データに更新
            </button>
          </div>
        </div>
      )}

      {/* 目次セクション */}
      <TableOfContents />

      {/* はじめにセクション */}
      <div id="intro">
        <IntroSection />
      </div>

      {/* フィルターセクション */}
      <div id="filters" className="mt-8 px-4 ">
        <div className="max-w-6xl mx-auto">
          <FilterButtons
            filters={filters}
            onFilterChange={handleFilterChange}
            categories={categories}
            timings={timings}
          />
        </div>
      </div>

      {/* エビデンススコア */}
      <div id="evidence-score">
        <RecommendationChart
          supplements={filteredSupplements}
          onSupplementClick={handleSupplementClick}
        />
      </div>

      {/* 服用時期ガントチャート */}
      <div id="gantt-chart">
        <GanttChart
          supplements={filteredSupplements}
          onSupplementClick={handleSupplementClick}
        />
      </div>

      {/* サプリメントエクスプローラー */}
      <div id="explorer">
        <SupplementExplorer
          supplements={filteredSupplements}
          onSupplementClick={handleSupplementClick}
        />
      </div>

      {/* 参考文献セクション */}
      <div id="references">
        <ReferencesSection supplements={filteredSupplements} />
      </div>

      {/* モーダル */}
      <SupplementModal
        supplement={selectedSupplement}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      {/* スクロールトップボタン */}
      <ScrollToTopButton />

      {/* フッター */}
      <footer className="py-12 px-4 bg-gray-800 text-white">
        <div className="max-w-6xl mx-auto text-center">
          <h3 className="text-xl font-semibold mb-4">たまラボ</h3>
          <p className="text-gray-300 mb-6">
            不妊治療中の夫婦のための、妊活サプリナビ。エビデンスレベル、推奨度、服用ガイドを見える化して提供します。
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
                    if (s.参考文献4) count++;
                    return acc + count;
                  }, 0)}
                  件
                </p>
              </div>
            </div>

            <p className="mb-2">
              ⚠️
              本ページの内容は情報分析を目的としており、医学的アドバイスの代替ではありません。
            </p>
            <p>サプリメント摂取前には必ず医師にご相談ください。</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
