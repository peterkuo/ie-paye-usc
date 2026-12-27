// Custom Emerald & Euro Ledger icon for IE PAYE, USC & PRSI Calc.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function drawIcon(n) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;

      // C-shaped Euro arc centered at (0.52, 0.44)
      const cx = 0.53;
      const cy = 0.42;
      const dx = nx - cx;
      const dy = ny - cy;
      const r = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const inArc = r >= 0.145 && r <= 0.225 && (angle >= 0.55 || angle <= -0.55);

      // Two Euro horizontal bars
      const inBar1 = nx >= 0.26 && nx <= 0.56 && Math.abs(ny - 0.375) <= 0.032;
      const inBar2 = nx >= 0.26 && nx <= 0.53 && Math.abs(ny - 0.465) <= 0.032;

      // Three stepped PAYE/USC/PRSI breakdown bars below
      const inStep1 = ny >= 0.72 && ny <= 0.775 && nx >= 0.24 && nx <= 0.76;
      const inStep2 = ny >= 0.81 && ny <= 0.855 && nx >= 0.24 && nx <= 0.58;

      const ink = inArc || inBar1 || inBar2 || inStep1 || inStep2;
      const color = (inStep1 || inStep2) ? 0xd9e8df : (ink ? 0xf5f3ec : 0x1d5c46);
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  writeFileSync('icons/app-' + n + '.png', drawIcon(n));
}
