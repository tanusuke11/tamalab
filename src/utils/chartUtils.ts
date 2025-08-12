import type { SupplementData } from './types';
import { getRecommendationScore, getRecommendationColor } from './dataParser';

// Plotly.jsの型定義
export interface PlotlyData {
  x: (number | string)[];
  y: string[];
  type: 'bar';
  orientation: 'h';
  name: string;
  marker: {
    color: string[];
  };
  hovertemplate?: string;
  customdata?: any[];
}

export interface PlotlyLayout {
  title: {
    text: string;
    font: {
      size: number;
      color: string;
    };
  };
  xaxis: {
    title: string;
    range: number[];
    tickmode: string;
    tickvals: number[];
    ticktext: string[];
  };
  yaxis: {
    title: string;
    automargin: boolean;
  };
  margin: {
    l: number;
    r: number;
    t: number;
    b: number;
  };
  height: number;
  plot_bgcolor: string;
  paper_bgcolor: string;
  font: {
    family: string;
    color: string;
  };
  hovermode: string;
  showlegend: boolean;
}

export interface PlotlyConfig {
  displayModeBar: boolean;
  responsive: boolean;
  locale: string;
}

// 推奨度チャート用のデータを準備
export function prepareRecommendationChartData(supplements: SupplementData[]): {
  data: PlotlyData[];
  layout: PlotlyLayout;
  config: PlotlyConfig;
} {
  // データの準備
  const femaleData = supplements.map(s => ({
    name: s.成分名,
    score: getRecommendationScore(s.推奨度_女性),
    level: s.推奨度_女性,
    target: s.対象
  })).filter(d => d.score > 0);

  const maleData = supplements.map(s => ({
    name: s.成分名,
    score: getRecommendationScore(s.推奨度_男性),
    level: s.推奨度_男性,
    target: s.対象
  })).filter(d => d.score > 0);

  // 女性データをスコア順にソート
  femaleData.sort((a, b) => b.score - a.score);

  const data: PlotlyData[] = [
    {
      x: femaleData.map(d => d.score),
      y: femaleData.map(d => d.name),
      type: 'bar',
      orientation: 'h',
      name: '女性',
      marker: {
        color: femaleData.map(d => getRecommendationColor(d.level))
      },
      hovertemplate: 
        '<b>%{y}</b><br>' +
        '推奨度: %{customdata.level}<br>' +
        '対象: %{customdata.target}<br>' +
        '<extra></extra>',
      customdata: femaleData.map(d => ({
        level: d.level,
        target: d.target
      }))
    }
  ];

  const layout: PlotlyLayout = {
    title: {
      text: '妊活サプリメント推奨度サマリー（女性）',
      font: {
        size: 18,
        color: '#3C3633'
      }
    },
    xaxis: {
      title: '推奨度スコア',
      range: [0, 4.5],
      tickmode: 'array',
      tickvals: [1, 2, 3, 4],
      ticktext: ['×', '△', '◯', '◎']
    },
    yaxis: {
      title: '成分名',
      automargin: true
    },
    margin: {
      l: 150,
      r: 50,
      t: 80,
      b: 50
    },
    height: Math.max(400, femaleData.length * 25 + 100),
    plot_bgcolor: '#FDFBF6',
    paper_bgcolor: '#FDFBF6',
    font: {
      family: 'Inter, Noto Sans JP, sans-serif',
      color: '#3C3633'
    },
    hovermode: 'closest',
    showlegend: false
  };

  const config: PlotlyConfig = {
    displayModeBar: false,
    responsive: true,
    locale: 'ja'
  };

  return { data, layout, config };
}

// 男女比較チャート用のデータを準備
export function prepareComparisonChartData(supplements: SupplementData[]): {
  data: PlotlyData[];
  layout: PlotlyLayout;
  config: PlotlyConfig;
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

  const data: PlotlyData[] = [
    {
      x: commonSupplements.map(s => getRecommendationScore(s.推奨度_女性)),
      y: commonSupplements.map(s => s.成分名),
      type: 'bar',
      orientation: 'h',
      name: '女性',
      marker: {
        color: commonSupplements.map(s => getRecommendationColor(s.推奨度_女性))
      },
      hovertemplate: 
        '<b>%{y}</b><br>' +
        '女性推奨度: %{customdata.femaleLevel}<br>' +
        '<extra></extra>',
      customdata: commonSupplements.map(s => ({
        femaleLevel: s.推奨度_女性,
        maleLevel: s.推奨度_男性
      }))
    },
    {
      x: commonSupplements.map(s => -getRecommendationScore(s.推奨度_男性)),
      y: commonSupplements.map(s => s.成分名),
      type: 'bar',
      orientation: 'h',
      name: '男性',
      marker: {
        color: commonSupplements.map(s => getRecommendationColor(s.推奨度_男性))
      },
      hovertemplate: 
        '<b>%{y}</b><br>' +
        '男性推奨度: %{customdata.maleLevel}<br>' +
        '<extra></extra>',
      customdata: commonSupplements.map(s => ({
        femaleLevel: s.推奨度_女性,
        maleLevel: s.推奨度_男性
      }))
    }
  ];

  const layout: PlotlyLayout = {
    title: {
      text: '男女別推奨度比較（男女共通サプリメント）',
      font: {
        size: 18,
        color: '#3C3633'
      }
    },
    xaxis: {
      title: '推奨度スコア（男性←→女性）',
      range: [-4.5, 4.5],
      tickmode: 'array',
      tickvals: [-4, -3, -2, -1, 0, 1, 2, 3, 4],
      ticktext: ['◎', '◯', '△', '×', '0', '×', '△', '◯', '◎']
    },
    yaxis: {
      title: '成分名',
      automargin: true
    },
    margin: {
      l: 150,
      r: 50,
      t: 80,
      b: 50
    },
    height: Math.max(400, commonSupplements.length * 30 + 100),
    plot_bgcolor: '#FDFBF6',
    paper_bgcolor: '#FDFBF6',
    font: {
      family: 'Inter, Noto Sans JP, sans-serif',
      color: '#3C3633'
    },
    hovermode: 'closest',
    showlegend: true
  };

  const config: PlotlyConfig = {
    displayModeBar: false,
    responsive: true,
    locale: 'ja'
  };

  return { data, layout, config };
}

// エビデンススコアチャート用のデータを準備
export function prepareEvidenceScoreChartData(supplements: SupplementData[]): {
  data: PlotlyData[];
  layout: PlotlyLayout;
  config: PlotlyConfig;
} {
  // エビデンススコアが0より大きいサプリメントのみを対象
  const supplementsWithEvidence = supplements.filter(s => 
    s.エビデンススコア_女性 > 0 || s.エビデンススコア_男性 > 0
  );

  // 女性のエビデンススコアでソート
  supplementsWithEvidence.sort((a, b) => 
    b.エビデンススコア_女性 - a.エビデンススコア_女性
  );

  const data: PlotlyData[] = [
    {
      x: supplementsWithEvidence.map(s => s.エビデンススコア_女性),
      y: supplementsWithEvidence.map(s => s.成分名),
      type: 'bar',
      orientation: 'h',
      name: '女性',
      marker: {
        color: '#EC4899' // ピンク色
      },
      hovertemplate: 
        '<b>%{y}</b><br>' +
        '女性エビデンススコア: %{x}<br>' +
        '対象: %{customdata.target}<br>' +
        '<extra></extra>',
      customdata: supplementsWithEvidence.map(s => ({
        target: s.対象,
        femaleScore: s.エビデンススコア_女性,
        maleScore: s.エビデンススコア_男性
      }))
    },
    {
      x: supplementsWithEvidence.map(s => s.エビデンススコア_男性),
      y: supplementsWithEvidence.map(s => s.成分名),
      type: 'bar',
      orientation: 'h',
      name: '男性',
      marker: {
        color: '#3B82F6' // ブルー色
      },
      hovertemplate: 
        '<b>%{y}</b><br>' +
        '男性エビデンススコア: %{x}<br>' +
        '対象: %{customdata.target}<br>' +
        '<extra></extra>',
      customdata: supplementsWithEvidence.map(s => ({
        target: s.対象,
        femaleScore: s.エビデンススコア_女性,
        maleScore: s.エビデンススコア_男性
      }))
    }
  ];

  const maxScore = Math.max(...supplementsWithEvidence.flatMap(s => [s.エビデンススコア_女性, s.エビデンススコア_男性]));
  const range = Math.ceil(maxScore * 1.1);

  const layout: PlotlyLayout = {
    title: {
      text: 'エビデンススコア比較（男女別）',
      font: {
        size: 18,
        color: '#3C3633'
      }
    },
    xaxis: {
      title: 'エビデンススコア',
      range: [0, range],
      tickmode: 'linear',
      tick0: 0,
      dtick: Math.ceil(range / 5),
      ticktext: [],
      tickvals: []
    },
    yaxis: {
      title: '成分名',
      automargin: true
    },
    margin: {
      l: 150,
      r: 50,
      t: 80,
      b: 50
    },
    height: Math.max(400, supplementsWithEvidence.length * 25 + 100),
    plot_bgcolor: '#FDFBF6',
    paper_bgcolor: '#FDFBF6',
    font: {
      family: 'Inter, Noto Sans JP, sans-serif',
      color: '#3C3633'
    },
    hovermode: 'closest',
    showlegend: true,
    legend: {
      orientation: 'h',
      x: 0.5,
      xanchor: 'center',
      y: -0.1
    }
  };

  const config: PlotlyConfig = {
    displayModeBar: false,
    responsive: true,
    locale: 'ja'
  };

  return { data, layout, config };
}