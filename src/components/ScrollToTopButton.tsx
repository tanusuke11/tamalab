import { useState, useEffect } from "preact/hooks";

export default function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      const tocElement = document.getElementById("intro");
      if (tocElement) {
        const tocBottom = tocElement.offsetTop + tocElement.offsetHeight;
        setIsVisible(window.scrollY > tocBottom);
      } else {
        setIsVisible(window.scrollY > 300);
      }
    };

    const handleScroll = () => {
      toggleVisibility();
    };

    window.addEventListener("scroll", handleScroll);
    toggleVisibility();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) {
    return null;
  }

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 flex items-center justify-center group"
      style={{
        backgroundColor: "#FFDD00",
        // borderColor: "#3c3633",
      }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#333"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="group-hover:stroke-amber-600 transition-colors duration-300"
      >
        <path d="M18 15l-6-6-6 6" />
      </svg>
    </button>
  );
}
