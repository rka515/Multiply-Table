import React, { useMemo } from 'react';
import { Copy, Download, Image as ImageIcon, Share2 } from 'lucide-react';
import { MultiplicationRow } from '../types/multiply';

interface PosterGeneratorProps {
  selectedNumber: number;
  rows: MultiplicationRow[];
  onCopyText: () => void;
  onNotify: (title: string, description?: string) => void;
  onPlaySound: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function renderPosterCanvas(baseNumber: number, rows: MultiplicationRow[]): HTMLCanvasElement {
  const displayRows = rows.slice(0, 50);
  const columns = displayRows.length > 15 ? 2 : 1;
  const rowsPerCol = Math.ceil(displayRows.length / columns);

  const width = 1200;
  const rowHeight = columns === 1 ? 66 : 48;
  const headerHeight = 320;
  const footerHeight = 130;
  const height = Math.max(1080, headerHeight + rowsPerCol * rowHeight + footerHeight);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Midnight Black background
  ctx.fillStyle = '#0B1210';
  ctx.fillRect(0, 0, width, height);

  // Subtle emerald top glow
  const glow = ctx.createRadialGradient(width * 0.5, 160, 40, width * 0.5, 160, 580);
  glow.addColorStop(0, 'rgba(54, 201, 143, 0.22)');
  glow.addColorStop(0.55, 'rgba(182, 243, 106, 0.06)');
  glow.addColorStop(1, 'rgba(11, 18, 16, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  const pad = 64;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 32);
  ctx.fillStyle = 'rgba(23, 37, 29, 0.9)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(182, 243, 106, 0.35)';
  ctx.stroke();

  // Brand top row
  ctx.fillStyle = '#B6F36A';
  ctx.font = '700 28px "Outfit", system-ui, sans-serif';
  ctx.fillText('× MULTIPLY', pad + 56, pad + 72);

  ctx.fillStyle = '#A4B3A7';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('LEARN • PRACTICE • MASTER', width - pad - 56, pad + 70);
  ctx.textAlign = 'left';

  // Selected number hero headline
  ctx.fillStyle = '#36C98F';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`MULTIPLICATION TABLE · 1 TO ${displayRows.length}`, pad + 56, pad + 146);

  ctx.fillStyle = '#E8F0E9';
  ctx.font = '800 84px "Outfit", system-ui, sans-serif';
  ctx.fillText(`Table of ${baseNumber.toLocaleString('en-US')}`, pad + 56, pad + 228);

  // Divider
  ctx.strokeStyle = 'rgba(164, 179, 167, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad + 56, pad + 262);
  ctx.lineTo(width - pad - 56, pad + 262);
  ctx.stroke();

  // Table rows
  const contentTop = pad + 306;
  const contentWidth = width - (pad + 56) * 2;
  const colGap = 36;
  const colWidth = columns === 1 ? contentWidth : (contentWidth - colGap) / 2;

  displayRows.forEach((row, idx) => {
    const colIdx = columns === 1 ? 0 : Math.floor(idx / rowsPerCol);
    const rowIdx = columns === 1 ? idx : idx % rowsPerCol;

    const x = pad + 56 + colIdx * (colWidth + colGap);
    const y = contentTop + rowIdx * rowHeight;

    // Alternating subtle row fill
    if (rowIdx % 2 === 0) {
      drawRoundedRect(ctx, x, y, colWidth, rowHeight - 8, 12);
      ctx.fillStyle = 'rgba(11, 18, 16, 0.58)';
      ctx.fill();
    }

    const textY = y + (rowHeight - 8) * 0.64;

    ctx.fillStyle = '#A4B3A7';
    ctx.font = columns === 1 ? '600 26px "IBM Plex Mono", monospace' : '600 20px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${row.base.toLocaleString('en-US')} × ${row.multiplier}`, x + 22, textY);

    ctx.fillStyle = '#B6F36A';
    ctx.font = columns === 1 ? '700 30px "IBM Plex Mono", monospace' : '700 22px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`= ${row.product.toLocaleString('en-US')}`, x + colWidth - 22, textY);
  });

  ctx.textAlign = 'left';

  // Footer
  const footerY = height - pad - 42;
  ctx.fillStyle = '#A4B3A7';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Generated with MULTIPLY', pad + 56, footerY);

  if (rows.length > 50) {
    ctx.textAlign = 'right';
    ctx.fillText(`Showing first 50 of ${rows.length} rows`, width - pad - 56, footerY);
    ctx.textAlign = 'left';
  }

  return canvas;
}

export const PosterGenerator: React.FC<PosterGeneratorProps> = ({
  selectedNumber,
  rows,
  onCopyText,
  onNotify,
  onPlaySound,
}) => {
  const previewRows = useMemo(() => rows.slice(0, 50), [rows]);
  const isTwoColumn = previewRows.length > 15;

  const handleDownloadPng = () => {
    onPlaySound();
    const canvas = renderPosterCanvas(selectedNumber, rows);
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `multiply-table-${selectedNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify('Poster downloaded', `Saved multiply-table-${selectedNumber}.png`);
  };

  const handleShare = async () => {
    onPlaySound();
    const summaryText = `MULTIPLY — Table of ${selectedNumber}\n` +
      previewRows
        .slice(0, 10)
        .map((r) => `${r.base} × ${r.multiplier} = ${r.product}`)
        .join('\n');

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const canvas = renderPosterCanvas(selectedNumber, rows);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/png')
        );

        if (blob) {
          const file = new File([blob], `multiply-table-${selectedNumber}.png`, {
            type: 'image/png',
          });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `MULTIPLY — Table of ${selectedNumber}`,
              text: `Multiplication table for ${selectedNumber}`,
              files: [file],
            });
            onNotify('Poster shared');
            return;
          }
        }

        await navigator.share({
          title: `MULTIPLY — Table of ${selectedNumber}`,
          text: summaryText,
        });
        onNotify('Table shared');
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    onCopyText();
    onNotify('Copied for sharing', 'Web Share is unavailable here, so the table was copied instead.');
  };

  return (
    <section aria-labelledby="poster-heading" className="surface-card rounded-2xl p-5 sm:p-7">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#A4B3A7]/12">
        <div>
          <h2
            id="poster-heading"
            className="font-display font-bold text-2xl text-[#E8F0E9] flex items-center gap-2.5"
          >
            <ImageIcon className="w-5 h-5 text-[#B6F36A]" aria-hidden="true" />
            Table Poster Mode
          </h2>
          <p className="text-xs sm:text-sm text-[#A4B3A7] mt-1">
            Export a crisp, high-resolution dark poster of the {selectedNumber.toLocaleString('en-US')} times table.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="btn-lime-gloss inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download PNG Poster
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/20 hover:border-[#36C98F]/60 text-xs sm:text-sm font-medium text-[#E8F0E9] hover:text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            Share
          </button>

          <button
            type="button"
            onClick={onCopyText}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/20 hover:border-[#36C98F]/60 text-xs sm:text-sm font-medium text-[#E8F0E9] hover:text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            Copy as Text
          </button>
        </div>
      </div>

      {/* Art-Directed Poster Preview */}
      <div className="mt-6 flex justify-center">
        <div className="w-full max-w-2xl rounded-2xl bg-[#0B1210] border border-[#B6F36A]/35 p-6 sm:p-9 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.85)] relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full bg-[#36C98F]/16 blur-3xl"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-4">
              <span className="font-display font-bold text-sm tracking-wide text-[#B6F36A]">
                × MULTIPLY
              </span>
              <span className="text-[11px] tracking-[0.16em] text-[#A4B3A7]">
                LEARN • PRACTICE • MASTER
              </span>
            </div>

            <div className="mt-6 pb-5 border-b border-[#A4B3A7]/18">
              <span className="text-xs font-medium text-[#36C98F]">
                Multiplication Table · 1 to {previewRows.length}
              </span>
              <h3 className="font-display font-extrabold text-3xl sm:text-5xl text-[#E8F0E9] mt-1 tabular-nums">
                Table of {selectedNumber.toLocaleString('en-US')}
              </h3>
            </div>

            <div
              className={`mt-5 grid gap-x-6 gap-y-1.5 ${
                isTwoColumn ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {previewRows.map((row, idx) => (
                <div
                  key={row.multiplier}
                  className={`flex items-center justify-between px-3.5 py-2 rounded-lg font-mono text-sm sm:text-base tabular-nums ${
                    idx % 2 === 0 ? 'bg-[#17251D]/75' : 'bg-transparent'
                  }`}
                >
                  <span className="text-[#A4B3A7]">
                    {row.base.toLocaleString('en-US')} × {row.multiplier}
                  </span>
                  <span className="font-bold text-[#B6F36A]">
                    = {row.product.toLocaleString('en-US')}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[#A4B3A7]/15 flex items-center justify-between text-xs text-[#A4B3A7]">
              <span>Generated with MULTIPLY</span>
              {rows.length > 50 && (
                <span>Showing first 50 of {rows.length} rows</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
