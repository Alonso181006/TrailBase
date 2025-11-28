function ResetButton({ resetApp }) {
  return (
    <button
      onClick={resetApp}
      className="
        fixed bottom-6 left-6
        w-14 h-14
        rounded-full
        bg-stone-700 text-white
        flex items-center justify-center
        shadow-lg
        hover:bg-stone-800
        active:scale-95
        transition
        z-50
      "
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="30"
        height="30"
        viewBox="0 0 24 24"
      >
        <path
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M14 16h5v5M10 8H5V3m14.418 6.003A8 8 0 0 0 5.086 7.976m-.504 7.021a8 8 0 0 0 14.331 1.027"
        />
      </svg>
    </button>
  );
}

export default ResetButton;
