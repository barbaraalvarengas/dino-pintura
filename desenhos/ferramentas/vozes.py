# Grava as palavras em inglês (voz americana Kokoro, licença Apache 2.0) e confere cada uma com um reconhecedor de fala.
# Uso: python vozes.py PASTA   (PASTA com k/kokoro-en-v0_19 e w/sherpa-onnx-whisper-base.en, das "releases" do sherpa-onnx)
# Saída: docs/img/ingles.json  { "cat": mp3 em base64, "cat~": a mesma palavra devagar, ... }
import sys, re, json, base64, subprocess, os
import numpy as np, sherpa_onnx as so
P = sys.argv[1]; K = P + '/k/kokoro-en-v0_19/'; W = P + '/w/sherpa-onnx-whisper-base.en/base.en-'
PALAVRAS = '''cat frog duck bear fish pig cow mouse lion bee rabbit snake turtle sheep zebra panda elephant giraffe butterfly penguin whale octopus
red blue green yellow orange pink purple black white brown
one two three four five six seven eight nine ten
apple banana cake milk egg bread cheese carrot strawberry grapes watermelon corn pear pineapple popcorn ice_cream lollipop coconut
ball car house book bed star sun moon key flower tree hat sock boat train bus door chair table box balloon kite robot clock airplane crown
dinosaur snail crocodile ladybug seal cup pencil window gift bell candle fork plate sofa scissors hammer ladder map suitcase castle cloud fire leaf rock ice bone volcano island mushroom planet nest
rocket motorcycle wheel spaceship hand foot eye mouth tooth heart shirt boot glove ring sunglasses'''.split()
FRASES = ['Very good!', 'Good job!', 'Great!', 'Well done!']
IGUAIS = {'bear': 'bare', 'pear': 'pair pare', 'two': 'to too 2', 'four': 'for 4', 'eight': 'ate 8', 'one': 'won 1', 'sun': 'son', 'blue': 'blew', 'red': 'read', 'bee': 'be b', 'whale': 'wail', 'flower': 'flour', 'three': '3', 'five': '5', 'six': '6', 'seven': '7', 'nine': '9', 'ten': '10', 'bread': 'bred', 'key': 'ki', 'icecream': 'icecream', 'airplane': 'airplane', 'eye': 'i aye', 'ring': 'wring', 'leaf': 'leif', 'seal': 'ceil'}
VOZES = [1, 3, 0, 4]; # Bella, Sarah, ...
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=K + 'model.onnx', voices=K + 'voices.bin', tokens=K + 'tokens.txt', data_dir=K + 'espeak-ng-data'), num_threads=3)))
asr = so.OfflineRecognizer.from_whisper(encoder=W + 'encoder.int8.onnx', decoder=W + 'decoder.int8.onnx', tokens=W + 'tokens.txt', language='en', num_threads=3)
limpa = lambda s: re.sub('[^a-z0-9]', '', s.lower())
def fala(t, voz, vel):
    a = tts.generate(t, sid=voz, speed=vel); x = np.array(a.samples, dtype=np.float32); m = np.abs(x).max()
    i = np.where(np.abs(x) > m * .015)[0]; r = a.sample_rate; x = x[max(0, i[0] - int(.04 * r)):i[-1] + int(.12 * r)]; f = int(.03 * r); x[-f:] *= np.linspace(1, 0, f); x[:f // 4] *= np.linspace(0, 1, f // 4)
    return x / m * .89, r
def ouve(x, r):
    s = asr.create_stream(); z = np.zeros(int(r * .5), dtype=np.float32); s.accept_waveform(r, np.concatenate([z, x, z])); asr.decode_stream(s); return s.result.text
def mp3(x, r):
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(r), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '24000', '-b:a', '48k', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True).stdout
if __name__ == '__main__':
    so_estas = sys.argv[2:]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/img/ingles.json'); out = json.load(open(D)) if os.path.exists(D) else {}
    for p in [*PALAVRAS, *FRASES]:
        if so_estas and p not in so_estas: continue
        t = p.replace('_', ' '); alvo = limpa(t); ok = {alvo, *IGUAIS.get(alvo, '').split()}
        for lento in ([False] if p in FRASES else [False, True]):
            tent = []
            for voz in VOZES:
                for txt in ([t] if p in FRASES else [t.capitalize() + '.', t.capitalize() + '!', t]):
                    x, r = fala(txt, voz, .72 if lento else .9); o = ouve(x, r); tent.append(o)
                    if limpa(o) in ok: break
                else: continue
                break
            else: print('NAO ENTENDEU', p, lento, tent, flush=True); continue
            k = t.lower() + ('~' if lento else ''); out[k] = base64.b64encode(mp3(x, r)).decode(); print(k, 'voz', voz, repr(txt), round(len(x) / r, 2), 's', len(tent), flush=True)
    json.dump(out, open(D, 'w')); print('total', len(out), os.path.getsize(D) // 1024, 'KB')
