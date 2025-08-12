import { useState } from "preact/hooks";

export default function IntroSection() {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <section className="py-8 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="bg-blue-50 rounded-lg p-6">
          <div
            className="flex items-center justify-between cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <h2 className="text-2xl font-bold text-gray-800">
              📊 本サイトについて
            </h2>
            <button className="text-2xl text-blue-600 hover:text-blue-800 transition-colors">
              {isExpanded ? "−" : "+"}
            </button>
          </div>

          {isExpanded && (
            <div className="mt-6 space-y-6 text-gray-700">
              <div>
                <h3 className="text-lg font-semibold mb-3 text-gray-800">
                  🎯 このサイトの目的
                </h3>
                <p className="leading-relaxed">
                  このサイトは、妊活に関連するサプリメント成分について、
                  科学的エビデンスに基づいた推奨度と服用ガイドラインを提供します。
                  医師との相談の補助資料として活用してください。
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3 text-gray-800">
                  📏 推奨度の評価基準
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500 text-white font-bold flex items-center justify-center text-sm">
                        ◎
                      </div>
                      <div>
                        <strong className="text-blue-600">極めて推奨</strong>
                        <p className="text-sm mt-1">
                          複数の高品質な研究で一貫した効果が確認されており、
                          リスクが低く、積極的な摂取が推奨される成分
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-400 text-white font-bold flex items-center justify-center text-sm">
                        ◯
                      </div>
                      <div>
                        <strong className="text-teal-600">推奨</strong>
                        <p className="text-sm mt-1">
                          中程度以上のエビデンスがあり、
                          リスクを上回るベネフィットが期待できる成分
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-500 text-white font-bold flex items-center justify-center text-sm">
                        △
                      </div>
                      <div>
                        <strong className="text-amber-600">慎重に検討</strong>
                        <p className="text-sm mt-1">
                          エビデンスが限定的、または効果とリスクを
                          慎重に検討して摂取を判断すべき成分
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3 text-gray-800">
                  ⚠️ 重要な注意事項
                </h3>
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                  <ul className="list-disc list-inside space-y-2 text-sm">
                    <li>このレポートは医学的アドバイスの代替ではありません</li>
                    <li>サプリメント摂取前には必ず医師に相談してください</li>
                    <li>
                      個人の健康状態や既往歴により推奨度は変わる場合があります
                    </li>
                    <li>
                      妊娠中・授乳中の摂取については特に慎重な判断が必要です
                    </li>
                    <li>
                      エビデンスは日々更新されるため、最新情報の確認を心がけてください
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
