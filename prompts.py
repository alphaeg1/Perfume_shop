import json, sys
BG = ('centered on a pure black seamless background, warm golden rim light, soft golden glow behind, crisp reflections, '
      'photorealistic luxury product photography, shot on medium format camera, 100mm macro, ultra sharp, the subject fills about two thirds of the frame height, black space around it')
P = {
 'fr_s': 'A small 30ml rectangular perfume bottle of thick crystal-clear glass with polished bevelled edges, filled with glowing golden perfume oil, a short cylindrical polished gold cap, the word "LAMPIKA" printed in small elegant black serif capitals on the front, ',
 'fr_m': 'A medium 50ml rectangular perfume bottle of thick crystal-clear glass with polished bevelled edges, filled with glowing golden perfume oil, a cylindrical polished gold cap, the word "LAMPIKA" printed in elegant black serif capitals on the front, ',
 'fr_l': 'A large tall 100ml rectangular perfume bottle of thick crystal-clear glass with polished bevelled edges, filled with glowing golden perfume oil, a tall cylindrical polished gold cap, the word "LAMPIKA" printed in elegant black serif capitals on the front, ',
 'gu_s': 'A small ornate Arabian oud perfume bottle of cut glass wrapped in intricate gold metal filigree, a gold dome cap with a small crescent finial, filled with deep dark amber oud oil, no text, ',
 'gu_l': 'A large ornate Arabian oud perfume bottle of cut glass wrapped in intricate gold metal filigree, a tall gold dome cap with a crescent finial, filled with deep dark amber oud oil, no text, ',
 'sh':   'A sculptural cut-crystal decorative perfume bottle with sharp diamond facets and a large faceted crystal stopper, filled with golden perfume, sparkling refractions, no text, ',
 'or':   'A luxurious designer perfume bottle of heavy smoky dark glass with a polished gold cap, standing beside its matte black gift box with thin gold edges, no logos, no text, ',
 'own':  'A thin glossy stream of golden perfume oil pouring from a slim glass funnel into an elegant empty crystal perfume bottle, refill moment, no text, ',
 'bk':   'An ornate polished gold Arabic incense burner (mabkhara) with pierced arabesque patterns and a domed lid with a finial, glowing embers inside, thin curls of fragrant white smoke rising, ',
 'hc':   'Three elegant unbranded luxury perfume bottles of different shapes and heights grouped together, crystal glass with gold caps and golden perfume, no text, no logos, ',
 'fl':   'A premium tall glass bottle of floor freshener with fresh aqua-mint liquid and a brushed silver cap, cool fresh water droplets on the glass, no text, ',
 'sp':   'A sleek frosted glass room spray bottle with a gold nozzle releasing a fine glowing mist cloud, no text, ',
 'bx':   'An open luxurious black box with gold edges filled with dark Arabian bakhoor incense chips, delicate wisps of smoke rising, golden light, no text, ',
 'st':   'Several thin incense sticks burning upright in an elegant brass holder, delicate curling white smoke trails rising, glowing tips, ',
 'bs':   'A tall slim glass body splash bottle with pale blush pink liquid and a brushed silver cap, fresh water droplets on the glass, no text, ',
}
ids = sys.argv[1].split(','); n = sys.argv[2]
jobs = {"jobs": [{"id": f"prod_{k}", "space": "black-forest-labs/FLUX.1-dev", "api": "/infer", "args": {"prompt": P[k] + BG, "seed": 4242 + i, "randomize_seed": False, "width": 832, "height": 1040, "guidance_scale": 3.5, "num_inference_steps": 28}} for i, k in enumerate(ids)], "n": n}
json.dump(jobs, open('gen/jobs.json', 'w'), ensure_ascii=False, indent=1)
