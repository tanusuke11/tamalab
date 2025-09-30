import { useState, useEffect } from "preact/hooks";
import type { SupplementData, FilterState } from "../utils/types";
import {
  parseTSVData,
  filterSupplements,
  getUniqueCategories,
} from "../utils/dataParser";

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
          <h2 className="text-2xl font-bold text-gray-800 mb-4">ロード中</h2>
          <p className="text-gray-600">データを解析中...</p>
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
    <div id="top" className="min-h-screen">
      {/* ハンバーガーメニュー */}
      <HamburgerMenu />

      {/* ヘッダー */}
      <Header />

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
                    return acc + count;
                  }, 0)}
                  件
                </p>
              </div>
            </div>

            <p className="mb-2">
              ⚠️
              本レポートは情報分析を目的としており、医学的アドバイスの代替ではありません。
            </p>
            <p>サプリメント摂取前には必ず医師にご相談ください。</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
