import type { SupplementData } from "../utils/types";
import { getReferences } from "../utils/dataParser";
import type { ComponentChild, VNode } from "preact";

interface ReferencesSectionProps {
  supplements: SupplementData[];
}

export default function ReferencesSection({
  supplements,
}: ReferencesSectionProps) {
  // すべてのユニークな参考文献を収集
  const allReferences = supplements.flatMap((supplement) =>
    getReferences(supplement).map((ref) => ({
      ...ref,
      supplement: supplement.成分名,
    }))
  );

  // URLでユニーク化（同じURLの重複を除去）
  const uniqueReferences = allReferences.reduce((acc, current) => {
    const exists = acc.find((ref) => ref.url === current.url);
    if (!exists) {
      acc.push(current);
    } else {
      // 既存の参考文献に追加のサプリメント名を記録
      if (!exists.supplements) {
        exists.supplements = [exists.supplement];
      }
      if (!exists.supplements.includes(current.supplement)) {
        exists.supplements.push(current.supplement);
      }
    }
    return acc;
  }, [] as any[]);

  // タイトルでソート
  uniqueReferences.sort((a, b) => a.title.localeCompare(b.title));

  if (uniqueReferences.length === 0) {
    return null;
  }

  return (
    <section className="py-8 px-4 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">📚 参考文献</h2>
          <p className="text-gray-600">
            このレポートで参照された科学論文・研究資料一覧（
            {uniqueReferences.length}件）
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {uniqueReferences.map((reference, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="mb-3">
                <h3 className="font-semibold text-gray-800 text-sm leading-tight mb-2 line-clamp-3">
                  {reference.title}
                </h3>

                {/* 関連成分 */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {(reference.supplements || [reference.supplement])
                    .slice(0, 3)
                    .map(
                      (
                        supplement:
                          | string
                          | number
                          | bigint
                          | boolean
                          | object
                          | ComponentChild[]
                          | VNode<any>
                          | null
                          | undefined,
                        idx: unknown
                      ) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                        >
                          {supplement}
                        </span>
                      )
                    )}
                  {(reference.supplements || [reference.supplement]).length >
                    3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      +
                      {(reference.supplements || [reference.supplement])
                        .length - 3}
                    </span>
                  )}
                </div>
              </div>

              {/* URL */}
              {/* <div className="border-t border-gray-100 pt-3">
                <a
                  href={reference.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:text-blue-800 hover:underline break-all line-clamp-2"
                  title={reference.url}
                >
                  {reference.url}
                </a>
              </div> */}

              {/* 外部リンクアイコン */}
              <div className="flex justify-between items-center mt-3 border-t border-gray-100 pt-3">
                <span className="text-xs text-gray-500">
                  {(reference.supplements || [reference.supplement]).length}
                  成分で参照
                </span>
                <a
                  href={reference.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                >
                  <div className="flex items-center gap-1 text-xs text-blue-600">
                    <span>外部リンク</span>
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      ></path>
                    </svg>
                  </div>
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="font-semibold text-blue-800 mb-3">
            🔍 エビデンスの指標について
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-700">
            <div>
              <h4 className="font-medium mb-2">重要指標</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>ランダム化比較試験（RCT）</li>
                <li>システマティックレビュー</li>
                <li>メタアナリシス</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">参考指標</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>観察研究・コホート研究</li>
                <li>動物実験・in vitro試験</li>
                <li>症例報告・専門家意見</li>
              </ul>
            </div>
          </div>
          <p className="text-xs text-blue-600 mt-4">
            ※ エビデンスレベルは各成分の詳細情報で確認できます。
          </p>
        </div>
      </div>
    </section>
  );
}
