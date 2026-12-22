"""Clip dei progetti AR (cornici a telefono) dagli originali, in sola lettura. Uso: python encode-ar.py CARTELLA_USCITA
Crea <nome>.mp4 (540x1104, senza audio) e <nome>.webp (la copertina)."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

V, OUT = 'C:/Users/Pierre/Desktop/Videos/AR/', sys.argv[1]
STREET = ('StreetweAR iOS demo.mp4', 'crop=326:667:0:38,')  # via la barra di stato
# nome: secondo della copertina, tagli (file, ritaglio, inizio, durata)
CLIPS = {
    'streetwear': (4.6, [(*STREET, 35.9, 2.4), (*STREET, 61.3, 4.2), ('RPReplay_Final1656756012.MP4', 'crop=900:1840:270:40,', 3.2, 3.2)]),
    'fck': (5, [('Screen_Recording_20230507_123028_FCK App.mp4', '', 23, 3.4), ('Screen_Recording_20230507_123028_FCK App.mp4', '', 40.4, 2.8), ('Screen_Recording_20230507_123028_FCK App.mp4', '', 46.6, 2.6)]),
    'building': (2, [('Screen_Recording_20220602-111449_AR_Project.mp4', '', 2, 2.6), ('Screen_Recording_20220602-111449_AR_Project.mp4', '', 7.8, 2.2), ('Screen_Recording_20220602-111449_AR_Project.mp4', '', 12, 4)]),
    'cinema': (4, [('Progetto_01-23_Full HD 1080p.mp4', '', 1.4, 1.4), ('Progetto_01-23_Full HD 1080p.mp4', '', 5, 6.6)]),
    'portal': (2.2, [('Progetto_09-11_HD.mp4', '', 0.4, 8.4)]),
    'puzzle': (6, [('Screen_Recording_20230507_122622_Puzzle Game.mp4', '', 3.6, 3.4), ('Screen_Recording_20230507_122622_Puzzle Game.mp4', '', 36.4, 4.4)]),
    'drunk': (3, [('Screen_Recording_20230507_123514_Drunk Walk.mp4', '', 25, 8.5)]),
}


def clip(n):
    at, cuts = CLIPS[n]
    cmd, fc = [], ''
    for i, (f, crop, s, t) in enumerate(cuts):
        cmd += ['-ss', str(s), '-t', str(t), '-i', V + f]
        fc += f'[{i}:v]fps=30,{crop}scale=540:1104:force_original_aspect_ratio=increase:flags=lanczos,crop=540:1104,setsar=1,format=yuv420p[v{i}];'
    fc += ''.join(f'[v{i}]' for i in range(len(cuts))) + f'concat=n={len(cuts)}:v=1:a=0[v]'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', *cmd, '-filter_complex', fc, '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26',
                        '-maxrate', '1800k', '-bufsize', '3M', '-movflags', '+faststart', '-threads', '4', f'{OUT}/{n}.mp4'], capture_output=True, text=True)
    r2 = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(at), '-i', f'{OUT}/{n}.mp4', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', f'{OUT}/{n}.webp'], capture_output=True, text=True)
    return n, (r.stderr + r2.stderr).strip()


os.makedirs(OUT, exist_ok=True)
with ThreadPoolExecutor(4) as ex:
    for n, err in ex.map(clip, CLIPS):
        print(n, [round(os.path.getsize(f'{OUT}/{n}.{e}') / 1024) for e in ('mp4', 'webp')], 'KB', err)
