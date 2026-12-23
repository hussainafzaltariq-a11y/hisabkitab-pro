import type { PrintFormat } from '@/types';

/**
 * Exports a DOM invoice/receipt element to PDF client-side via html2pdf.js.
 * Waits for web fonts (`Noto Sans Arabic` / `Inter`) and ensures normal
 * letter-spacing on RTL clones so Urdu ligatures connect cleanly in PDFs.
 * Falls back cleanly to window.print() if html2pdf fails.
 */
export async function exportElementToPdf(
  element: HTMLElement | null,
  filenameBase: string,
  format: PrintFormat = 'a4'
): Promise<void> {
  if (!element) {
    window.print();
    return;
  }

  try {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      await document.fonts.ready;
    }

    const html2pdfModule = await import('html2pdf.js');
    const html2pdf = (html2pdfModule.default || html2pdfModule) as () => {
      set: (opt: Record<string, unknown>) => {
        from: (el: HTMLElement) => { save: () => Promise<void> };
      };
    };

    const safeName = (filenameBase || 'Invoice').replace(/[^\w.-]/g, '_');
    const docDir = document.documentElement.getAttribute('dir') || 'rtl';
    const docLang = document.documentElement.getAttribute('lang') || 'ur';

    const onclone = (clonedDoc: Document) => {
      clonedDoc.documentElement.setAttribute('dir', docDir);
      clonedDoc.documentElement.setAttribute('lang', docLang);
      if (docDir === 'rtl') {
        const style = clonedDoc.createElement('style');
        style.textContent = `
          html[dir="rtl"] * {
            letter-spacing: 0 !important;
            word-spacing: normal !important;
            font-feature-settings: "liga" 1, "calt" 1;
          }
        `;
        clonedDoc.head.appendChild(style);
      }
    };

    const opt =
      format === 'thermal80'
        ? {
            margin: 3,
            filename: `${safeName}-80mm.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
              scale: 2,
              useCORS: true,
              backgroundColor: '#ffffff',
              onclone,
            },
            jsPDF: { unit: 'mm', format: [80, 220], orientation: 'portrait' },
          }
        : {
            margin: 8,
            filename: `${safeName}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
              scale: 2,
              useCORS: true,
              backgroundColor: '#ffffff',
              onclone,
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          };

    await html2pdf().set(opt).from(element).save();
  } catch (err) {
    console.error('PDF export failed, falling back to print:', err);
    window.print();
  }
}
