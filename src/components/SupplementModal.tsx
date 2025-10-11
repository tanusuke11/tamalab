import { useEffect } from "preact/hooks";
import type { SupplementData } from "../utils/types";
import { getRecommendationColor, getReferences } from "../utils/dataParser";

interface SupplementModalProps {
  supplement: SupplementData | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function SupplementModal({
  supplement,
  isOpen,
  onClose,
}: SupplementModalProps) {
  // ESCキーでモーダルを閉じる
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen || !supplement) return null;

  const references = getReferences(supplement);

  const getRecommendationIcon = (level: string) => {
    switch (level) {
      case "◎":
        return "◎";
      case "◯":
        return "◯";
      case "△":
        return "△";
      case "×":
        return "×";
      case "-":
        return "−";
      default:
        return "−";
    }
  };

  const getCategoryColor = (category: string) => {
    if (category.includes("抗酸化")) return "bg-green-100 text-green-700";
    if (category.includes("ホルモン")) return "bg-orange-100 text-orange-700";
    if (category.includes("神経系")) return "bg-indigo-100 text-indigo-700";
    if (category.includes("代謝")) return "bg-yellow-100 text-yellow-700";
    if (category.includes("免疫")) return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-700";
  };

  const categories = supplement.カテゴリ.split(",").map((c) => c.trim());

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      {/* オーバーレイ */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      ></div>

      {/* モーダルコンテンツ */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* ヘッダー */}
        <div className="flex items-start justify-between p-6 border-b border-gray-200">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {supplement.成分名}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  supplement.対象 === "男女共通"
                    ? "bg-purple-100 text-purple-800"
                    : supplement.対象 === "女性向け"
                    ? "bg-pink-100 text-pink-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {supplement.対象}
              </span>
              {categories.map((category) => (
                <span
                  key={category}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                    category
                  )}`}
                >
                  {category}
                </span>
              ))}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>

        {/* スクロール可能なコンテンツエリア */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="p-6 space-y-8">
            {/* 推奨度セクション */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                📊 推奨度評価
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                {/* 女性 */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl"
                      style={{
                        backgroundColor: getRecommendationColor(
                          supplement.推奨度_女性
                        ),
                      }}
                    >
                      {getRecommendationIcon(supplement.推奨度_女性)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">
                        女性への推奨度
                      </h4>
                      <p className="text-sm text-gray-600">
                        エビデンススコア: {supplement.エビデンススコア_女性}
                      </p>
                    </div>
                  </div>
                  {supplement.不妊への期待効果_女性 &&
                    supplement.不妊への期待効果_女性 !== "-" && (
                      <div className="mb-3">
                        <h5 className="text-sm font-semibold text-gray-700 mb-1">
                          期待効果
                        </h5>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {supplement.不妊への期待効果_女性}
                        </p>
                      </div>
                    )}
                  {supplement.エビデンス_女性 &&
                    supplement.エビデンス_女性 !== "-" && (
                      <div>
                        <h5 className="text-sm font-semibold text-gray-700 mb-1">
                          エビデンス
                        </h5>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {supplement.エビデンス_女性}
                        </p>
                      </div>
                    )}
                </div>

                {/* 男性 */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl"
                      style={{
                        backgroundColor: getRecommendationColor(
                          supplement.推奨度_男性
                        ),
                      }}
                    >
                      {getRecommendationIcon(supplement.推奨度_男性)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">
                        男性への推奨度
                      </h4>
                      <p className="text-sm text-gray-600">
                        エビデンススコア: {supplement.エビデンススコア_男性}
                      </p>
                    </div>
                  </div>
                  {supplement.不妊への期待効果_男性 &&
                    supplement.不妊への期待効果_男性 !== "-" && (
                      <div className="mb-3">
                        <h5 className="text-sm font-semibold text-gray-700 mb-1">
                          期待効果
                        </h5>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {supplement.不妊への期待効果_男性}
                        </p>
                      </div>
                    )}
                  {supplement.エビデンス_男性 &&
                    supplement.エビデンス_男性 !== "-" && (
                      <div>
                        <h5 className="text-sm font-semibold text-gray-700 mb-1">
                          エビデンス
                        </h5>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {supplement.エビデンス_男性}
                        </p>
                      </div>
                    )}
                </div>
              </div>
            </div>

            {/* 作用機序セクション */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                ⚙️ 作用機序・カテゴリ
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="mb-3">
                  <span className="text-sm font-semibold text-gray-700">
                    カテゴリ：
                  </span>
                  <span className="text-sm text-gray-600">
                    {supplement.カテゴリ}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">
                    詳細な作用機序
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {supplement.作用機序}
                  </p>
                </div>
              </div>
            </div>

            {/* 服用ガイドセクション */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                💊 服用ガイド
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-800 mb-2">
                      推奨タイミング
                    </h4>
                    <p className="text-sm text-blue-700">
                      {supplement.服用タイミング || "情報なし"}
                    </p>
                    {supplement.服用タイミングの理由 && (
                      <p className="text-xs text-blue-600 mt-2">
                        理由: {supplement.服用タイミングの理由}
                      </p>
                    )}
                  </div>

                  <div className="bg-green-50 rounded-lg p-4">
                    <h4 className="font-semibold text-green-800 mb-2">
                      1日服用量目安
                    </h4>
                    <p className="text-sm text-green-700">
                      {supplement["1日服用量目安"] || "情報なし"}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="bg-orange-50 rounded-lg p-4">
                    <h4 className="font-semibold text-orange-800 mb-2">
                      服用期間（女性）
                    </h4>
                    <p className="text-sm text-orange-700">
                      {supplement.服用期間_女性 || "情報なし"}
                    </p>
                  </div>

                  <div className="bg-red-50 rounded-lg p-4">
                    <h4 className="font-semibold text-red-800 mb-2">
                      安全性・注意事項
                    </h4>
                    <p className="text-sm text-red-700 leading-relaxed">
                      {supplement.過剰摂取の可否と注意点 || "情報なし"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 参考文献セクション */}
            {references.length > 0 && (
              <div className="references-section">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  📚 参考文献
                </h3>
                <div className="space-y-3">
                  {references.map((ref, index) => (
                    <div
                      key={index}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <h4 className="font-medium text-gray-800 mb-2">
                        {ref.title}
                      </h4>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:text-blue-800 hover:underline break-all"
                      >
                        {ref.url}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 免責事項 */}
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
              <h4 className="font-semibold text-yellow-800 mb-2">
                ⚠️ 重要な注意事項
              </h4>
              <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
                <li>この情報は医学的アドバイスの代替ではありません</li>
                <li>サプリメント摂取前には必ず医師に相談してください</li>
                <li>個人の健康状態により推奨度は変わる場合があります</li>
              </ul>
            </div>
          </div>
        </div>

        {/* フッター */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
