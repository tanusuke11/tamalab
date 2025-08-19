import type { SupplementData } from "./types";

// Chart.jsの型定義
export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    supplementData?: SupplementData[];
  }[];
}

export interface ChartOptions {
  responsive: boolean;
  maintainAspectRatio: boolean;
  indexAxis?: "x" | "y";
  plugins: {
    title: {
      display: boolean;
      text: string;
      font: {
        size: number;
      };
      color: string;
    };
    legend: {
      display: boolean;
      position?: "top" | "bottom" | "left" | "right";
    };
    tooltip: {
      callbacks?: {
        label?: (context: any) => string;
        afterLabel?: (context: any) => string;
      };
    };
  };
  scales: {
    x: {
      title: {
        display: boolean;
        text: string;
      };
      min?: number;
      max?: number;
      ticks?: {
        callback?: (value: any) => string;
      };
    };
    y: {
      title: {
        display: boolean;
        text: string;
      };
      min?: number;
      max?: number;
      ticks?: {
        callback?: (value: any) => string;
      };
    };
  };
  onClick?: (event: any, elements: any[], chart: any) => void;
}

// エビデンススコアチャート用のデータを準備
export function prepareEvidenceScoreChartData(supplements: SupplementData[]): {
  data: ChartData;
  options: ChartOptions;
} {
  // エビデンススコアが0より大きいサプリメントのみを対象
  const supplementsWithEvidence = supplements.filter(
    (s) => s.エビデンススコア_女性 > 0 || s.エビデンススコア_男性 > 0
  );

  // 女性のエビデンススコアでソート
  supplementsWithEvidence.sort(
    (a, b) => b.エビデンススコア_女性 - a.エビデンススコア_女性
  );

  const maxScore = Math.max(
    ...supplementsWithEvidence.flatMap((s) => [
      s.エビデンススコア_女性,
      s.エビデンススコア_男性,
    ])
  );
  const range = Math.ceil(maxScore * 1.1);

  const data: ChartData = {
    labels: supplementsWithEvidence.map((s) => s.成分名),
    datasets: [
      {
        label: "女性",
        data: supplementsWithEvidence.map((s) => s.エビデンススコア_女性),
        backgroundColor: "#EC4899",
        borderColor: "#EC4899",
        borderWidth: 1,
        supplementData: supplementsWithEvidence,
      },
      {
        label: "男性",
        data: supplementsWithEvidence.map((s) => s.エビデンススコア_男性),
        backgroundColor: "#3B82F6",
        borderColor: "#3B82F6",
        borderWidth: 1,
        supplementData: supplementsWithEvidence,
      },
    ],
  };

  const options: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y",
    plugins: {
      title: {
        display: false,
        text: "エビデンススコア比較（男女別）",
        font: {
          size: 18,
        },
        color: "#3C3633",
      },
      legend: {
        display: true,
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const dataIndex = context.dataIndex;
            const supplement = supplementsWithEvidence[dataIndex];
            const datasetLabel = context.dataset.label;
            const score =
              datasetLabel === "女性"
                ? supplement.エビデンススコア_女性
                : supplement.エビデンススコア_男性;
            return `${datasetLabel}エビデンススコア: ${score}`;
          },
          afterLabel: (context: any) => {
            const dataIndex = context.dataIndex;
            const supplement = supplementsWithEvidence[dataIndex];
            return `対象: ${supplement.対象}`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "エビデンススコア",
        },
        min: 0,
        max: 5,
      },
      y: {
        title: {
          display: true,
          text: "成分名",
        },
      },
    },
  };

  return { data, options };
}
