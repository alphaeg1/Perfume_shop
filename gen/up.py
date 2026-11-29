import json, os, subprocess, glob, time, torch, numpy as np
from PIL import Image
from spandrel import ModelLoader
cfg = json.load(open('gen/up.json')); os.makedirs('gen/up_out', exist_ok=True)
log = open('gen/up_out/log.txt', 'a')
def L(*a):
    s = ' '.join(str(x) for x in a); print(s); log.write(s + '\n'); log.flush()
torch.set_num_threads(os.cpu_count())
models = {}
def model(name):
    if name not in models:
        m = ModelLoader().load_from_file(f'/tmp/{name}.pth'); m.model.eval(); models[name] = m
    return models[name]
for job in cfg['jobs']:
    jid = job['id']; out = f"gen/up_out/{jid}"; os.makedirs(out, exist_ok=True); tmp = f'/tmp/fr_{jid}'; os.makedirs(tmp, exist_ok=True)
    src = job['src']; W = job.get('width', 960)
    if src.endswith('.mp4'):
        subprocess.run(['ffmpeg', '-v', 'error', '-i', src, f'{tmp}/%03d.png'], check=True); frames = sorted(glob.glob(f'{tmp}/*.png'))
    else: frames = [src]
    m = model(job.get('model', 'x4v3')); t0 = time.time()
    for k, f in enumerate(frames):
        im = np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255.0
        x = torch.from_numpy(im).permute(2, 0, 1).unsqueeze(0)
        with torch.no_grad(): y = m(x)
        y = (y.squeeze(0).permute(1, 2, 0).clamp(0, 1).numpy() * 255).round().astype(np.uint8)
        o = Image.fromarray(y); h = round(o.height * W / o.width); o = o.resize((W, h), Image.LANCZOS)
        o.save(f"{out}/{k:03d}.webp", quality=job.get('q', 92), method=6)
        if k % 10 == 0: L(jid, k, '/', len(frames), round(time.time() - t0, 1), 's')
    L(jid, 'done', len(frames), 'frames', round(time.time() - t0, 1), 's')
