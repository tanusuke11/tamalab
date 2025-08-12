import { useEffect, useRef } from "preact/hooks";
import type { SupplementData } from "../utils/types";
import { prepareEvidenceScoreChartData } from "../utils/chartUtils";

interface RecommendationChartProps {
  supplements: SupplementData[];
  onSupplementClick?: (supplement: SupplementData) => void;
}

export default function RecommendationChart({
  supplements,
  onSupplementClick,
}: RecommendationChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current || supplements.length === 0) return;

    // 動的にPlotly.jsを読み込み
    const loadPlotly = async () => {
      try {
        const Plotly = await import("plotly.js-dist-min");
        const { data, layout, config } =
          prepareEvidenceScoreChartData(supplements);

        await Plotly.newPlot(chartRef.current, data, layout, config);

        // クリックイベントの設定
        if (onSupplementClick) {
          chartRef.current.on("plotly_click", function (eventData: any) {
            const pointIndex = eventData.points[0]?.pointIndex;
            if (pointIndex !== undefined) {
              // どちらのデータ系列でも同じy値（成分名）を使用
              const supplementName = data[0].y[pointIndex];
              const supplement = supplements.find(
                (s) => s.成分名 === supplementName
              );
              if (supplement) {
                onSupplementClick(supplement);
              }
            }
          });
        }
      } catch (error) {
        console.error("Failed to load Plotly.js:", error);
        // フォールバック表示
        if (chartRef.current) {
          chartRef.current.innerHTML = `
            <div class="p-8 text-center text-gray-500">
              <p>チャートの読み込みに失敗しました</p>
              <p class="text-sm mt-2">ブラウザを更新してお試しください</p>
            </div>
          `;
        }
      }
    };

    loadPlotly();

    // クリーンアップ
    return () => {
      if (chartRef.current && (window as any).Plotly) {
        (window as any).Plotly.purge(chartRef.current);
      }
    };
  }, [supplements, onSupplementClick]);

  return (
    <section className="py-8 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            📊 エビデンススコア
          </h2>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div
            ref={chartRef}
            className="w-full min-h-[400px]"
            style={{
              minHeight: `${Math.max(400, supplements.length * 25 + 100)}px`,
            }}
          ></div>
        </div>

        <div className="mt-4 text-sm text-gray-500">
          <p>
            ※
            エビデンススコアは科学的根拠の強さを数値化したものです（スコアが高いほど根拠が強い）
          </p>
        </div>
      </div>
    </section>
  );
}
