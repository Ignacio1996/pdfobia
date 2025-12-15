'use client';

export default function ClearFontsButton() {
  const handleClear = () => {
    if (confirm('Clear all stored fonts from localStorage? This will only clear stored font data, not affect your current session.')) {
      localStorage.removeItem('pdfobia_custom_fonts');
      alert('Fonts cleared. Please refresh the page.');
    }
  };

  return (
    <button
      onClick={handleClear}
      className="text-xs text-red-500 hover:text-red-600 underline"
    >
      Clear All Fonts from Storage
    </button>
  );
}
