interface PixQrCodeProps {
  seed: string;
}

export function PixQrCode({ seed }: PixQrCodeProps) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  const finderCell = (r: number, c: number) => {
    const lr = r < 7 ? r : r >= size - 7 ? r - (size - 7) : r;
    const lc = c < 7 ? c : c >= size - 7 ? c - (size - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (isFinder(r, c)) {
        if (finderCell(r, c)) cells.push({ x: c, y: r });
        continue;
      }
      const v = Math.abs(Math.sin((r * 31 + c * 17 + (hash & 0xffff)) * 0.13));
      if (v > 0.48) cells.push({ x: c, y: r });
    }
  }

  return (
    <div className="inline-flex p-3 bg-white border border-[#E3E1D8]">
      <svg
        width="160"
        height="160"
        viewBox={`0 0 ${size} ${size}`}
        aria-label="Código QR Pix"
        role="img"
      >
        <rect width={size} height={size} fill="#FFFFFF" />
        {cells.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x}
            y={cell.y}
            width="1"
            height="1"
            fill="#111412"
          />
        ))}
      </svg>
    </div>
  );
}
