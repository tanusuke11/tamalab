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
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!chartRef.current || supplements.length === 0) return;

    // 動的にChart.jsを読み込み
    const loadChart = async () => {
      try {
        const { Chart, registerables } = await import("chart.js");
        Chart.register(...registerables);

        const { data, options } = prepareEvidenceScoreChartData(supplements);

        // 既存のチャートインスタンスを破棄
        if (chartInstanceRef.current) {
          chartInstanceRef.current.destroy();
        }

        // クリックイベントの設定
        if (onSupplementClick) {
          options.onClick = (event: any, elements: any[], chart: any) => {
            if (elements.length > 0) {
              const elementIndex = elements[0].index;
              const supplementsWithEvidence = supplements.filter(
                (s) =>
                  s.エビデンススコア_女性 > 0 || s.エビデンススコア_男性 > 0
              );
              const supplement = supplementsWithEvidence[elementIndex];
              if (supplement) {
                onSupplementClick(supplement);
              }
            }
          };
        }

        // チャートを作成
        if (chartRef.current) {
          chartInstanceRef.current = new Chart(chartRef.current, {
            type: "bar",
            data: data,
            options: options,
          });
        }
      } catch (error) {
        console.error("Failed to load Chart.js:", error);
        // フォールバック表示
        if (chartRef.current && chartRef.current.parentElement) {
          chartRef.current.parentElement.innerHTML = `
            <div class="p-8 text-center text-gray-500">
              <p>チャートの読み込みに失敗しました</p>
              <p class="text-sm mt-2">ブラウザを更新してお試しください</p>
            </div>
          `;
        }
      }
    };

    loadChart();

    // クリーンアップ
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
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
          <canvas
            ref={chartRef}
            className="w-full"
            style={{
              height: `${Math.max(400, supplements.length * 25 + 100)}px`,
            }}
          ></canvas>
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
