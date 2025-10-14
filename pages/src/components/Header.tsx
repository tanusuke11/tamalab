export default function Header() {
  return (
    <header className="py-8 px-4" style={{ backgroundColor: "#ffdd00" }}>
      <div className="max-w-6xl mx-auto text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-500 mb-2 flex items-center justify-center gap-2">
          <a
            href="/"
            className="flex items-center justify-center gap-2 hover:opacity-80 transition-opacity no-underline text-inherit"
          >
            <span>たまラボ</span>
            <img
              src="/icon.png"
              alt="たまラボアイコン"
              className="w-8 h-8 md:w-10 md:h-10 inline-block"
            />
          </a>
        </h1>
        <p className="text-lg md:text-2xl text-white border-t border-white mt-5 pt-3">
          妊活サプリナビ
        </p>
      </div>
    </header>
  );
}
