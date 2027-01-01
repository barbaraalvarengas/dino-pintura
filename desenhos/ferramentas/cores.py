# Pinta o T-Rex de uma cor só, para o tema CORES do Inglês: docs/img/cor-*.webp
from PIL import Image; import numpy as np, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/img/')
CORES = dict(red='e8302a', blue='2f7fe0', green='3faa3c', yellow='ffd51f', orange='ff8a1a', pink='ff86c0', purple='8d4fd0', black='3a3842', white='ffffff', brown='8a5530')
i = Image.open(D + 'rex3-so.webp').convert('RGBA'); i.thumbnail((420, 420), Image.LANCZOS); a = np.asarray(i).astype(float); c = a[..., :3]
mx, mn = c.max(-1), c.min(-1); sat = (mx - mn) / np.maximum(mx, 1); forte = np.clip((sat - .28) / .15, 0, 1) * np.clip((mx - 70) / 50, 0, 1) # o que é cor viva; contorno, dentes e olho ficam
for n, h in CORES.items():
    alvo = np.array([int(h[k:k + 2], 16) for k in (0, 2, 4)], float); luz = np.clip(mx / 190, .62, 1.0)[..., None]; r = a.copy(); r[..., :3] = c * (1 - forte[..., None]) + alvo * luz * forte[..., None]
    Image.fromarray(r.astype('uint8')).save(D + f'cor-{n}.webp', quality=86)
