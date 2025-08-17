import type { SupplementData } from './types';
import { getRecommendationScore, getRecommendationColor } from './dataParser';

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
  indexAxis?: 'x' | 'y';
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
      position?: 'top' | 'bottom' | 'left' | 'right';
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

// 推奨度チャート用のデータを準備
export function prepareRecommendationChartData(supplements: SupplementData[]): {
  data: ChartData;
  options: ChartOptions;
} {
  // データの準備
  const femaleData = supplements.map(s => ({
    name: s.成分名,
    score: getRecommendationScore(s.推奨度_女性),
    level: s.推奨度_女性,
    target: s.対象,
    supplement: s
  })).filter(d => d.score > 0);

  // 女性データをスコア順にソート
  femaleData.sort((a, b) => b.score - a.score);

  const data: ChartData = {
    labels: femaleData.map(d => d.name),
    datasets: [
      {
        label: '女性',
        data: femaleData.map(d => d.score),
        backgroundColor: femaleData.map(d => getRecommendationColor(d.level)),
        borderColor: femaleData.map(d => getRecommendationColor(d.level)),
        borderWidth: 1,
        supplementData: femaleData.map(d => d.supplement)
      }
    ]
  };

  const options: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      title: {
        display: true,
        text: '妊活サプリメント推奨度サマリー（女性）',
        font: {
          size: 18
        },
        color: '#3C3633'
      },
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const dataIndex = context.dataIndex;
            const supplement = femaleData[dataIndex];
            return `推奨度: ${supplement.level}`;
          },
          afterLabel: (context: any) => {
            const dataIndex = context.dataIndex;
            const supplement = femaleData[dataIndex];
            return `対象: ${supplement.target}`;
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: '推奨度スコア'
        },
        min: 0,
        max: 4.5,
        ticks: {
          callback: (value: any) => {
            const scoreMap: { [key: number]: string } = {
              1: '×',
              2: '△',
              3: '◯',
              4: '◎'
            };
            return scoreMap[value] || value;
          }
        }
      },
      y: {
        title: {
          display: true,
          text: '成分名'
        }
      }
    }
  };

  return { data, options };
}

// 男女比較チャート用のデータを準備
export function prepareComparisonChartData(supplements: SupplementData[]): {
  data: ChartData;
  options: ChartOptions;
} {
  // 男女共通のサプリメントのみを対象
  const commonSupplements = supplements.filter(s => 
    s.対象 === '男女共通' && 
    (getRecommendationScore(s.推奨度_女性) > 0 || getRecommendationScore(s.推奨度_男性) > 0)
  );

  // 女性スコア順にソート
  commonSupplements.sort((a, b) => 
    getRecommendationScore(b.推奨度_女性) - getRecommendationScore(a.推奨度_女性)
  );

  const data: ChartData = {
    labels: commonSupplements.map(s => s.成分名),
    datasets: [
      {
        label: '女性',
        data: commonSupplements.map(s => getRecommendationScore(s.推奨度_女性)),
        backgroundColor: '#EC4899',
        borderColor: '#EC4899',
        borderWidth: 1,
        supplementData: commonSupplements
      },
      {
        label: '男性',
        data: commonSupplements.map(s => -getRecommendationScore(s.推奨度_男性)),
        backgroundColor: '#3B82F6',
        borderColor: '#3B82F6', 
        borderWidth: 1,
        supplementData: commonSupplements
      }
    ]
  };

  const options: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      title: {
        display: true,
        text: '男女別推奨度比較（男女共通サプリメント）',
        font: {
          size: 18
        },
        color: '#3C3633'
      },
      legend: {
        display: true,
        position: 'bottom'
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const dataIndex = context.dataIndex;
            const supplement = commonSupplements[dataIndex];
            const datasetLabel = context.dataset.label;
            const value = Math.abs(context.parsed.x);
            const level = datasetLabel === '女性' ? supplement.推奨度_女性 : supplement.推奨度_男性;
            return `${datasetLabel}推奨度: ${level}`;
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: '推奨度スコア（男性←→女性）'
        },
        min: -4.5,
        max: 4.5,
        ticks: {
          callback: (value: any) => {
            const scoreMap: { [key: number]: string } = {
              '-4': '◎', '-3': '◯', '-2': '△', '-1': '×',
              '0': '0',
              '1': '×', '2': '△', '3': '◯', '4': '◎'
            };
            return scoreMap[value] || value;
          }
        }
      },
      y: {
        title: {
          display: true,
          text: '成分名'
        }
      }
    }
  };

  return { data, options };
}

// エビデンススコアチャート用のデータを準備
export function prepareEvidenceScoreChartData(supplements: SupplementData[]): {
  data: ChartData;
  options: ChartOptions;
} {
  // エビデンススコアが0より大きいサプリメントのみを対象
  const supplementsWithEvidence = supplements.filter(s => 
    s.エビデンススコア_女性 > 0 || s.エビデンススコア_男性 > 0
  );

  // 女性のエビデンススコアでソート
  supplementsWithEvidence.sort((a, b) => 
    b.エビデンススコア_女性 - a.エビデンススコア_女性
  );

  const maxScore = Math.max(...supplementsWithEvidence.flatMap(s => [s.エビデンススコア_女性, s.エビデンススコア_男性]));
  const range = Math.ceil(maxScore * 1.1);

  const data: ChartData = {
    labels: supplementsWithEvidence.map(s => s.成分名),
    datasets: [
      {
        label: '女性',
        data: supplementsWithEvidence.map(s => s.エビデンススコア_女性),
        backgroundColor: '#EC4899',
        borderColor: '#EC4899',
        borderWidth: 1,
        supplementData: supplementsWithEvidence
      },
      {
        label: '男性',
        data: supplementsWithEvidence.map(s => s.エビデンススコア_男性),
        backgroundColor: '#3B82F6',
        borderColor: '#3B82F6',
        borderWidth: 1,
        supplementData: supplementsWithEvidence
      }
    ]
  };

  const options: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      title: {
        display: true,
        text: 'エビデンススコア比較（男女別）',
        font: {
          size: 18
        },
        color: '#3C3633'
      },
      legend: {
        display: true,
        position: 'bottom'
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const dataIndex = context.dataIndex;
            const supplement = supplementsWithEvidence[dataIndex];
            const datasetLabel = context.dataset.label;
            const score = datasetLabel === '女性' ? supplement.エビデンススコア_女性 : supplement.エビデンススコア_男性;
            return `${datasetLabel}エビデンススコア: ${score}`;
          },
          afterLabel: (context: any) => {
            const dataIndex = context.dataIndex;
            const supplement = supplementsWithEvidence[dataIndex];
            return `対象: ${supplement.対象}`;
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'エビデンススコア'
        },
        min: 0,
        max: range
      },
      y: {
        title: {
          display: true,
          text: '成分名'
        }
      }
    }
  };

  return { data, options };
}