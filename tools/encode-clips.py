"""Ricodifica le clip del portfolio dagli originali (sola lettura). Uso: python enc.py CARTELLA_USCITA"""
import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor

V = 'C:/Users/Pierre/Desktop/Videos/'
OUT = sys.argv[1]
C = 'crop=iw*0.94:ih*0.94,'
# nome: file, prefiltro, fps, desktop, telefono, maxrate desktop/telefono, tagli (inizio, durata)
CLIPS = {
    'sote': ('SOTE Gameplay Trailer.mp4', '', 24, (1920, 1080), (810, 1080), '6M', '3500k', [(74.2, 2.4), (21, 1.5), (79, 2.5), (84, 2.4), (97, 2.4)]),
    'garden': ('Progetto_11-26(1)_Full HD 1080p_LOW_FR30.mp4', C, 30, (1804, 1014), (762, 1014), '6M', '3500k', [(14.8, 2.8), (2.4, 1.8), (5, 2), (24.2, 2.8)]),
    'hotel': ('vrTour.mp4', 'crop=iw*0.88:ih*0.88,', 30, (1690, 950), (714, 950), '6M', '3500k', [(19.2, 3), (49, 1), (64.4, 3)]),
    'house': ('bd9c55701af0743d2e7008d4ab6dd71a.mp4', C, 30, (1440, 810), (720, 960), '6M', '3500k', [(38.6, 2.9), (41.5, 2.5), (55.5, 2.8)]),
    'hands': ('com.oculus.vrshell-20240930-162323.mp4', '', 30, (768, 1024), (768, 1024), '4M', '2500k', [(17, 6)]),
    'cans': ('Progetto_05-07_Full HD 1080p_MEDIUM_FR30.mp4', '', 30, (810, 1080), (810, 1080), '4M', '2500k', [(42, 4), (71, 3.5)]),
    'wall': ('Progetto_10-23_HD 720p_MEDIUM_FR30.mp4', '', 30, (720, 960), (720, 960), '4M', '2500k', [(12.4, 7.5)]),
    'v360': ('Progetto_11-26_Full HD 1080p_MEDIUM_FR30 (1).mp4', C, 30, (760, 1014), (760, 1014), '4M', '2500k', [(0.8, 3.5), (9.4, 3.2)]),
}
X = ['-an', '-c:v', 'libx264', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-threads', '4']


def out(label, crf, rate, path):
    return ['-map', f'[{label}]', *X, '-crf', str(crf), '-maxrate', rate, '-bufsize', '9M', path]


def fit(s):
    w, h = s
    return f'scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h},unsharp=5:5:0.45:5:5:0'


def clip(n):
    if n == 'mocap':
        fc = ('[0]split[a][b];[a]crop=620:690:40:195,scale=718:800:flags=lanczos[l];[b]crop=880:885:1040:172,scale=796:800:flags=lanczos[r];'
              '[r][l]hstack,fps=30,hqdn3d=1.5:1:3:3,split[X][y];[y]scale=1140:602:flags=lanczos[Y]')
        cmd = ['-ss', '5.5', '-t', '10', '-i', 'C:/Users/Pierre/Desktop/2026-12-22 12-28-25.mp4', '-filter_complex', fc]
        a, b, ca, cb = '5M', '2500k', 25, 27
    else:
        f, pre, fps, d, p, a, b, cuts = CLIPS[n]
        ca, cb = 23, 25
        cmd = []
        for s, t in cuts:
            cmd += ['-ss', str(s), '-t', str(t), '-i', V + f]
        fc = ''.join(f'[{i}:v]fps={fps},{pre}setsar=1[v{i}];' for i in range(len(cuts)))
        fc += ''.join(f'[v{i}]' for i in range(len(cuts)))
        fc += f'concat=n={len(cuts)}:v=1:a=0,split[x][y];[x]{fit(d)}[X];[y]{fit(p)}[Y]'
        cmd += ['-filter_complex', fc]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', *cmd, *out('X', ca, a, f'{OUT}/{n}.mp4'), *out('Y', cb, b, f'{OUT}/{n}-s.mp4')], capture_output=True, text=True)
    return n, r.stderr.strip()


os.makedirs(OUT, exist_ok=True)
with ThreadPoolExecutor(4) as ex:
    for n, err in ex.map(clip, ['sote', 'garden', 'mocap', 'hotel', 'house', 'cans', 'hands', 'v360', 'wall']):
        print(n, [round(os.path.getsize(f'{OUT}/{n}{s}.mp4') / 1e6, 2) for s in ('', '-s')], err)
