import { useState } from "preact/hooks";

interface NavigationItem {
  label: string;
  href: string;
  icon?: string; // 絵文字
  isImage?: boolean; // 画像アイコンかどうか
}

const navigationItems: NavigationItem[] = [
  { label: "トップ", href: "#top", icon: "/icon-192x192.png", isImage: true },
  { label: "エビデンススコア", href: "#evidence-score", icon: "📊" },
  { label: "服用時期ガイド", href: "#gantt-chart", icon: "📅" },
  { label: "各成分の詳細", href: "#explorer", icon: "🔍" },
  { label: "参考文献", href: "#references", icon: "📚" },
];

// DrawerMenuコンポーネント（内部定義）
interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const DrawerMenu = ({ isOpen, onClose }: DrawerProps) => {
  const handleLinkClick = (href: string) => {
    // ドロワーを閉じる
    onClose();

    // スムーズスクロール
    const targetElement = document.querySelector(href);
    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const handleOverlayClick = (e: Event) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      class={`fixed inset-0 z-50 transition-opacity duration-400 ${
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
      onClick={handleOverlayClick}
    >
      {/* オーバーレイ */}
      <div class="absolute inset-0 bg-transparent" />

      {/* ドロワー本体（背景円を含むコンテナ） */}
      <div
        class={`absolute top-0 right-0 h-full w-full min-w-[360px] transform transition-all duration-400 ease-in-out z-10 overflow-hidden ${
          isOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
        }`}
        style={{ backgroundColor: "transparent" }}
      >
        {/* ドロワー内背景円 */}
        <div
          class={`absolute rounded-full pointer-events-none ${
            isOpen
              ? "scale-[80] transition-transform duration-[600ms] ease-in-out"
              : "scale-1 transition-transform duration-[1000ms] ease-out"
          }`}
          style={{
            width: "56px",
            height: "56px",
            top: "16px",
            right: "16px",
            backgroundColor: "var(--primary, #ffdd00)",
            zIndex: 0,
          }}
        />

        <div class="p-6 pt-12 h-full overflow-y-auto relative z-10 flex flex-col items-center">
          <div>
            {/* ヘッダー */}
            <div class="flex items-center justify-between my-12 w-full">
              <h2 class="text-2xl font-bold text-gray-800">メニュー</h2>
            </div>

            {/* ナビゲーションリンク */}
            <nav class="space-y-4 relative z-10 w-full justify-center">
              {navigationItems.map((item, index) => (
                <button
                  key={item.href}
                  onClick={() => handleLinkClick(item.href)}
                  class={`flex items-center gap-3 w-full text-left px-8 py-4 text-gray-800 hover:bg-black hover:bg-opacity-10 rounded-lg transition-all duration-200 font-medium transform ${
                    isOpen
                      ? "translate-x-0 opacity-100"
                      : "translate-x-full opacity-0"
                  }`}
                  style={{
                    transitionDelay: isOpen ? `${index * 20 + 100}ms` : "0ms",
                    transitionDuration: "300ms",
                    transitionTimingFunction: "ease-out",
                  }}
                >
                  {item.isImage ? (
                    <img
                      src={item.icon}
                      alt={item.label}
                      class="w-6 h-6 object-contain"
                    />
                  ) : (
                    <span class="text-xl">{item.icon}</span>
                  )}
                  <span class="text-xl">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
};

// HamburgerMenuコンポーネント（メイン）
const HamburgerMenu = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* ハンバーガーボタン */}
      <button
        onClick={handleToggle}
        class="fixed top-4 right-4 z-[60] p-3 bg-transparent hamburger-button"
        aria-label="メニューを開く"
      >
        <div class="w-6 h-6 flex flex-col justify-center items-center relative z-10">
          <span
            class={`block w-5 h-0.5 bg-gray-600 transition-all duration-300 ${
              isOpen ? "rotate-45 translate-y-1" : ""
            }`}
          />
          <span
            class={`block w-5 h-0.5 bg-gray-600 transition-all duration-300 mt-1 ${
              isOpen ? "opacity-0" : ""
            }`}
          />
          <span
            class={`block w-5 h-0.5 bg-gray-600 transition-all duration-300 mt-1 ${
              isOpen ? "-rotate-45 -translate-y-2" : ""
            }`}
          />
        </div>
      </button>

      {/* ドロワー */}
      <DrawerMenu isOpen={isOpen} onClose={handleClose} />
    </>
  );
};

export default HamburgerMenu;
