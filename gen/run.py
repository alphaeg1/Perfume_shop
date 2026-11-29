import json, os, shutil, sys, time, traceback, io, contextlib
from gradio_client import Client, handle_file
jobs = json.load(open('gen/jobs.json'))
os.makedirs('gen/out', exist_ok=True)
log = open('gen/out/log.txt', 'a')
def L(*a):
    s = ' '.join(str(x) for x in a); print(s); log.write(s + '\n'); log.flush()
CH = int(os.environ.get('CHUNK', '0')); per = jobs.get('per', 3)
mine = jobs.get('jobs', [])[CH * per:(CH + 1) * per]
if not mine: sys.exit(0)
log = open(f'gen/out/log_{CH}.txt', 'a')
L('=== run', time.strftime('%Y-%m-%d %H:%M:%S'), 'chunk', CH, 'jobs:', [j['id'] for j in mine])
for j in mine:
    jid = j['id']; out = f"gen/out/{jid}"; os.makedirs(out, exist_ok=True)
    try:
        c = Client(j['space'], verbose=False)
        if j.get('kind') == 'api':
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf): c.view_api(print_info=True)
            open(f'{out}/api.txt', 'w').write(buf.getvalue()); L(jid, 'api ok', len(buf.getvalue()))
            continue
        args = j.get('args', {})
        for k, v in list(args.items()):
            if isinstance(v, str) and v.startswith('file:'): args[k] = handle_file(v[5:])
        t = time.time(); res = c.predict(api_name=j['api'], **args)
        L(jid, 'ok', round(time.time() - t, 1), 's', repr(res)[:600])
        def save(x, n):
            if isinstance(x, str) and os.path.exists(x):
                ext = os.path.splitext(x)[1] or '.bin'; shutil.copy(x, f'{out}/{n}{ext}'); L(jid, 'saved', f'{out}/{n}{ext}', os.path.getsize(x))
            elif isinstance(x, dict):
                for kk in ('video', 'path', 'image', 'name'):
                    if kk in x and x[kk]: save(x[kk] if isinstance(x[kk], str) else x[kk].get('path') if isinstance(x[kk], dict) else None, n); break
            elif isinstance(x, (list, tuple)):
                for i, y in enumerate(x): save(y, f'{n}_{i}')
        save(res, 'r')
    except Exception as e:
        L(jid, 'ERROR', type(e).__name__, str(e)[:800])
        open(f'{out}/error.txt', 'w').write(traceback.format_exc())
