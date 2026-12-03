"""Generate the extension icons without third-party dependencies.

Run: python scripts/generate_icons.py
"""
from __future__ import annotations

import math
import struct
import zlib
from pathlib import Path

ACCENT = (47, 125, 110)
WHITE = (255, 255, 255)
BARS = [(30, 20), (47, 42), (64, 58), (81, 38), (98, 18)]
SUPERSAMPLE = 4


def rounded_sdf(px: float, py: float, cx: float, cy: float, hw: float, hh: float, r: float) -> float:
    qx = abs(px - cx) - (hw - r)
    qy = abs(py - cy) - (hh - r)
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r


def render(size: int) -> bytes:
    scale = size / 128.0
    rows: list[bytes] = []
    for y in range(size):
        row = bytearray()
        for x in range(size):
            acc = [0.0, 0.0, 0.0, 0.0]
            for sy in range(SUPERSAMPLE):
                for sx in range(SUPERSAMPLE):
                    px = (x + (sx + 0.5) / SUPERSAMPLE) / scale
                    py = (y + (sy + 0.5) / SUPERSAMPLE) / scale
                    bg_d = rounded_sdf(px, py, 64, 64, 60, 60, 26)
                    if bg_d > 0:
                        continue
                    color = ACCENT
                    for center, half_height in BARS:
                        if rounded_sdf(px, py, center, 64, 4.5, half_height, 4.0) <= 0:
                            color = WHITE
                            break
                    acc[0] += color[0]
                    acc[1] += color[1]
                    acc[2] += color[2]
                    acc[3] += 255
            weight = SUPERSAMPLE * SUPERSAMPLE
            row.extend(
                struct.pack(
                    '4B',
                    int(acc[0] / weight),
                    int(acc[1] / weight),
                    int(acc[2] / weight),
                    int(acc[3] / weight),
                )
            )
        rows.append(bytes(row))
    return b''.join(b'\x00' + row for row in rows)


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int) -> None:
    header = b'\x89PNG\r\n\x1a\n'
    ihdr = struct.pack('>2I5B', size, size, 8, 6, 0, 0, 0)
    path.write_bytes(header + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(render(size), 9)) + chunk(b'IEND', b''))


if __name__ == '__main__':
    out = Path(__file__).resolve().parent.parent / 'public' / 'icons'
    out.mkdir(parents=True, exist_ok=True)
    for icon_size in (16, 32, 48, 128):
        write_png(out / f'icon-{icon_size}.png', icon_size)
        print(f'created {out / f"icon-{icon_size}.png"}')
