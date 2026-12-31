import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

SIZE = 1024
rng = np.random.default_rng(3)
yy, xx = np.mgrid[0:SIZE, 0:SIZE] / SIZE


def norm(a):
    return (a - a.min()) / (a.max() - a.min())


def noise(slope, low=1, high=SIZE):
    f = np.hypot(np.fft.fftfreq(SIZE)[:, None], np.fft.fftfreq(SIZE)[None, :]) * SIZE
    f[0, 0] = 1
    spectrum = np.fft.fft2(rng.standard_normal((SIZE, SIZE))) * f ** -slope
    spectrum[(f < low) | (f > high)] = 0
    out = np.fft.ifft2(spectrum).real
    return out / out.std()


def cells(count, warp=0.0, k=2):
    points = rng.random((count, 2))
    q = np.stack([(xx + warp * noise(2.0, 2, 60) * 0.01) % 1, (yy + warp * noise(2.0, 2, 60) * 0.01) % 1], -1)
    return cKDTree(points, boxsize=1).query(q, k=k)


def blur(a, s):
    return gaussian_filter(a, s, mode="wrap")


def scratches(count, length, angle=None, width=1.0):
    out = np.zeros((SIZE, SIZE))
    for _ in range(count):
        a = rng.uniform(0, np.pi) if angle is None else angle + rng.normal(0, 0.05)
        n = int(rng.exponential(length)) + 20
        t = np.arange(n)
        bend = rng.normal(0, 0.0004)
        x = (rng.random() * SIZE + np.cos(a + bend * t) * t).astype(int) % SIZE
        y = (rng.random() * SIZE + np.sin(a + bend * t) * t).astype(int) % SIZE
        out[y, x] = np.maximum(out[y, x], rng.uniform(0.2, 1) * np.sin(np.pi * t / n))
    return blur(out, width * 0.6)


def pits(count, small, big):
    out = np.zeros((SIZE, SIZE))
    d, i = cKDTree(rng.random((count, 2)), boxsize=1).query(np.stack([xx, yy], -1) % 1)
    radius = (small + (big - small) * rng.random(count) ** 4)[i]
    return np.clip(1 - d / radius, 0, 1) ** 0.6


def save(name, height, strength, roughness, tint, tilt=None):
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * strength
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength
    nx, ny = -dx, -dy
    if tilt is not None: 
        nx, ny = nx + tilt[0], ny + tilt[1]
    nz = np.ones_like(nx)
    n = np.stack([nx, ny, nz], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    to8 = lambda a: (np.clip(a, 0, 1) * 255).round().astype(np.uint8)
    Image.fromarray(to8(n * 0.5 + 0.5)).save(f"public/surfaces/{name}-normal.webp", quality=92, method=6)
    detail = np.stack([norm(height), roughness, tint], -1)
    Image.fromarray(to8(detail)).save(f"public/surfaces/{name}-detail.webp", quality=86, method=6)


fine = noise(1.0, 60)
hills = noise(2.2, 1, 40)

d, i = cells(150, 1.2)
gid = i[..., 0]
angle = rng.uniform(0, np.pi, 150)[gid]
lines = np.sin((xx * np.cos(angle) + yy * np.sin(angle)) * 2 * np.pi * (70 + 60 * rng.random(150)[gid]) + noise(1.8, 2, 80) * 0.8)
twin = (np.sin((xx * np.cos(angle + 1) + yy * np.sin(angle + 1)) * 2 * np.pi * 9) > 0.72).astype(float)
edge = np.clip((d[..., 1] - d[..., 0]) * 160, 0, 1)
lean = rng.normal(0, 0.16, (2, 150))[:, gid] * (1 - 0.7 * twin)
save("etched", lines * 0.05 + edge * 0.5 + fine * 0.03 - pits(900, 0.0008, 0.004) * 0.8, 2.2,
     0.42 + 0.25 * rng.random(150)[gid] + 0.06 * fine - 0.12 * twin, 0.55 + 0.45 * rng.random(150)[gid], lean)

d, i = cells(38, 2.5)
gid = i[..., 0]
angle = rng.uniform(0, np.pi, 38)[gid]
u, v = xx * np.cos(angle) + yy * np.sin(angle), -xx * np.sin(angle) + yy * np.cos(angle)
arms = np.abs(np.sin(u * 2 * np.pi * 16)) ** 0.5 * (0.6 + 0.4 * np.abs(np.sin(v * 2 * np.pi * 62 + noise(2, 2, 60) * 0.7)))
height = hills * 0.9 + blur(arms, 1.5) * 0.9 + fine * 0.05 - pits(260, 0.001, 0.011) * 2.4 - scratches(140, 160) * 0.5
save("cast", height, 0.9, 0.5 + 0.1 * noise(1.6, 3) * 0.6 + 0.1 * fine * 0.5 + pits(260, 0.001, 0.011) * 0.2, 0.72 + 0.12 * noise(2, 2, 60))

steps = np.zeros((SIZE, SIZE))
lean = np.zeros((2, SIZE, SIZE))
for count, weight in [(26, 1.0), (120, 0.45), (520, 0.18)]:
    d, i = cells(count, 0.7)
    gid = i[..., 0]
    slope = rng.normal(0, 1, (2, count))
    steps += weight * rng.random(count)[gid]
    lean += weight * 0.2 * slope[:, gid]
river = np.abs(np.sin((xx * 0.8 + yy * 0.6 + hills * 0.02) * 2 * np.pi * 90)) ** 6
save("fracture", blur(steps, 0.9) * 2.0 + river * 0.12 + fine * 0.05, 1.6, 0.4 + 0.25 * norm(steps) + 0.05 * fine, 0.62 + 0.38 * norm(steps), lean)

bumps = -np.abs(noise(1.9, 2, 90)) * 0.9 + hills * 0.8
height = blur(bumps, 1.2) * 1.6 + noise(1.3, 20) * 0.12 - pits(700, 0.001, 0.009) * 1.8 - scratches(260, 60) * 0.5
save("native", height, 1.5, 0.45 + 0.22 * norm(-blur(height, 3)) + 0.05 * fine, np.clip(1.05 - 0.7 * norm(-blur(height, 4)) ** 2, 0, 1))

row = norm(np.cumsum(rng.standard_normal(SIZE)) - np.linspace(0, 1, SIZE))[:, None]
bands = np.interp(((yy + hills * 0.004) % 1).ravel(), np.linspace(0, 1, SIZE), rng.standard_normal(SIZE)).reshape(SIZE, SIZE)
height = blur(bands, (1.1, 14)) * 1.5 + np.sin(yy * 2 * np.pi * 7 + hills * 0.3) * 0.7 + scratches(420, 380, 0.0) * 0.7 + fine * 0.03 - pits(90, 0.001, 0.007)
save("cut", height, 0.6, 0.35 + 0.14 * norm(blur(bands, (1, 20))) + 0.05 * fine, 0.8 + 0.12 * noise(2.2, 1, 40))

height = np.zeros((SIZE, SIZE))
for count, weight in [(700, 1.0), (3200, 0.6), (15000, 0.3)]:
    d, i = cells(count, 0.4)
    height += weight * (1 - np.clip(d[..., 0] * np.sqrt(count) * 1.25, 0, 1) ** 2) * (0.4 + 0.6 * rng.random(count)[i[..., 0]])
save("porous", height * 1.9 + hills * 0.5, 2.0, 0.82 + 0.05 * fine, np.clip(0.25 + 0.85 * norm(height), 0, 1))

shell = np.zeros((SIZE, SIZE))
d, i = cells(13, 1.0)
r = d[..., 0]
shell = np.sin(r * 2 * np.pi * 46 + hills * 0.7) * np.exp(-r * 7) * 0.5 + r * 7
save("glassy", shell + fine * 0.012 + scratches(60, 90) * 0.12, 1.0, 0.12 + 0.05 * norm(hills) + 0.02 * fine, 0.85 + 0.1 * noise(2.2, 1, 30))

height = np.zeros((SIZE, SIZE))
for count, weight in [(60, 1.0), (420, 0.42), (2600, 0.16)]:
    d, i = cells(count)
    height += weight * np.sqrt(np.clip(1 - (d[..., 0] * np.sqrt(count) * 1.05) ** 2, 0, 1))
save("nodular", height * 5 + fine * 0.06, 1.3, 0.5 - 0.15 * norm(height) + 0.05 * fine, np.clip(0.35 + 0.75 * norm(height), 0, 1))

height = np.zeros((SIZE, SIZE))
lean = np.zeros((2, SIZE, SIZE))
for count, weight in [(90, 1.0), (500, 0.5), (2200, 0.2)]:
    d, i = cells(count, 1.5)
    gid = i[..., 0]
    height += weight * (rng.random(count)[gid] + d[..., 0] * 2)
    lean += weight * 0.17 * rng.normal(0, 1, (2, count))[:, gid]
save("flaky", blur(height, 0.8) * 2.2 + fine * 0.04 + scratches(200, 80) * 0.3, 1.4, 0.38 + 0.25 * rng.random(2200)[gid], 0.6 + 0.4 * norm(height), lean)
