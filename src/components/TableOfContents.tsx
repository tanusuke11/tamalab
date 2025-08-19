export default function TableOfContents() {
  const sections = [
    {
      id: "intro",
      title: "はじめに",
      description: "このサイトの目的、推奨度の評価基準、重要な注意事項",
    },
    {
      id: "filters",
      title: "サプリメント成分フィルター",
      description: "対象、推奨度、カテゴリでの絞り込み",
    },
    {
      id: "recommendation-chart",
      title: "エビデンススコア",
      description: "各成分の科学的根拠の強さを数値化",
    },
    {
      id: "gantt-chart",
      title: "服用時期ガイド",
      description: "体外・顕微授精周期に焦点をあてたサプリメントの服用推奨時期",
    },
    {
      id: "explorer",
      title: "各成分の詳細",
      description: "各成分の詳細データ",
    },
    {
      id: "references",
      title: "参考文献",
      description: "このレポートで参照された科学論文・研究資料一覧",
    },
  ];

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="table-of-contents"
      className="py-12 px-4"
      style={{ backgroundColor: "#fafafa" }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">📋 目次</h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((section, index) => (
            <div
              key={section.id}
              id={`toc-${section.id}`}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer p-6 border-l-4 border-yellow-400"
              onClick={() => scrollToSection(section.id)}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 text-yellow-800 rounded-full flex items-center justify-center font-semibold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {section.title}
                  </h3>
                  <p className="text-sm text-gray-600">{section.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
