"""Render the repo-native scanner icon to PNG using only Python's standard library."""
import math
from pathlib import Path
import struct
import zlib

ROOT = Path(__file__).resolve().parent.parent / 'public' / 'icons'
PAPER, INK, COLOR = (242, 238, 228), (53, 62, 52), (116, 133, 112)


def pixel(x, y):
    radius = math.hypot(x - 256, y - 256)
    if radius <= 36:
        return COLOR
    ring = abs(radius - 65) <= 6
    cross = (abs(x - 256) <= 6 and (170 <= y <= 200 or 312 <= y <= 342)) or (abs(y - 256) <= 6 and (170 <= x <= 200 or 312 <= x <= 342))
    # Mirror the upper-left bracket into the remaining three corners.
    u, v = min(x, 512 - x), min(y, 512 - y)
    corners = (abs(u - 138) <= 6 and 138 <= v <= 178) or (138 <= u <= 178 and abs(v - 138) <= 6)
    return INK if ring or cross or corners else PAPER


def chunk(kind, payload):
    return struct.pack('!I', len(payload)) + kind + payload + struct.pack('!I', zlib.crc32(kind + payload))


for size, name in [(192, 'icon-192.png'), (512, 'icon-512.png'), (180, 'apple-touch-icon.png')]:
    rows = bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            samples = [pixel((x + (sx + .5) / 3) * 512 / size, (y + (sy + .5) / 3) * 512 / size) for sy in range(3) for sx in range(3)]
            rows.extend(round(sum(p[c] for p in samples) / 9) for c in range(3))
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('!2I5B', size, size, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(rows)) + chunk(b'IEND', b'')
    (ROOT / name).write_bytes(png)
    print(f'{name}: {size} × {size}')
