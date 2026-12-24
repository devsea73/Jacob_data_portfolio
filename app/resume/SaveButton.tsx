'use client';

/** Opens the print dialog, where every browser offers to save the page as a PDF. */
export default function SaveButton() {
  return (
    <button type="button" onClick={() => window.print()}>
      Print or save as PDF
    </button>
  );
}
