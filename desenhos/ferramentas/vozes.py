# Grava as palavras em inglês norte-americano (voz Bella do Kokoro 1.0, licença Apache 2.0, dicionário en-us) e escolhe, por palavra, a gravação que um
# reconhecedor de fala entende melhor, limpa e com ruído. Pedido dos pais: sempre sotaque norte-americano.
# Uso: python vozes.py PASTA [-p i/n] [palavras]   PASTA tem k1/kokoro-multi-lang-v1_0 e w1/sherpa-onnx-whisper-small.en (das "releases" do sherpa-onnx; usar sherpa-onnx < 1.13)
#      python vozes.py PASTA -junta     junta os pedaços em docs/img/ingles.json  { "cat": mp3 em base64, "cat~": a mesma gravação esticada, ... }
import sys, re, json, base64, subprocess, os, glob
import numpy as np
PALAVRAS = '''cat frog duck bear fish pig cow mouse lion bee rabbit snake turtle sheep zebra panda elephant giraffe butterfly penguin whale octopus
red blue green yellow orange pink purple black white brown
one two three four five six seven eight nine ten
apple banana cake milk egg bread cheese carrot strawberry grapes watermelon corn pear pineapple popcorn ice_cream lollipop coconut
ball car house book bed star sun moon key flower tree hat sock boat train bus door chair table box balloon kite robot clock airplane crown
dinosaur snail crocodile ladybug seal cup pencil window gift bell candle fork plate sofa scissors hammer ladder map suitcase castle cloud fire leaf rock ice bone volcano island mushroom planet nest
rocket motorcycle wheel spaceship hand foot eye mouth tooth heart shirt boot glove ring sunglasses'''.split()
FRASES = ['Very good!', 'Good job!', 'Great!', 'Well done!']
IGUAIS = {'bear': 'bare', 'pear': 'pair pare', 'two': 'to too 2', 'four': 'for 4', 'eight': 'ate 8', 'one': 'won 1', 'sun': 'son', 'blue': 'blew', 'red': 'read', 'bee': 'be b', 'whale': 'wail', 'flower': 'flour', 'three': '3', 'five': '5', 'six': '6', 'seven': '7', 'nine': '9', 'ten': '10', 'bread': 'bred', 'eye': 'i aye', 'ring': 'wring', 'seal': 'ceil', 'rock': 'roc', 'sheep': 'sheep', 'plate': 'plait'}
BELLA, HEART, NOVA = 2, 3, 7  # todas norte-americanas
limpa = lambda s: re.sub('[^a-z0-9]', '', s.lower())
P = sys.argv[1]; SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/img/ingles.json')
def carrega():
    global tts, asr; import sherpa_onnx as so; K = P + '/k1/kokoro-multi-lang-v1_0/'; W = P + '/w1/sherpa-onnx-whisper-small.en/small.en-'
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=K + 'model.onnx', voices=K + 'voices.bin', tokens=K + 'tokens.txt', data_dir=K + 'espeak-ng-data', lexicon=K + 'lexicon-us-en.txt'), num_threads=1)))
    asr = so.OfflineRecognizer.from_whisper(encoder=W + 'encoder.int8.onnx', decoder=W + 'decoder.int8.onnx', tokens=W + 'tokens.txt', language='en', num_threads=1)
def fala(t, voz, vel):
    a = tts.generate(t, sid=voz, speed=vel); x = np.array(a.samples, dtype=np.float32); m = np.abs(x).max()
    i = np.where(np.abs(x) > m * .015)[0]; r = a.sample_rate; x = x[max(0, i[0] - int(.04 * r)):i[-1] + int(.12 * r)]; f = int(.03 * r); x[-f:] *= np.linspace(1, 0, f); x[:f // 4] *= np.linspace(0, 1, f // 4)
    return x / m * .89, r
def ouve(x, r):
    s = asr.create_stream(); z = np.zeros(int(r * .5), dtype=np.float32); s.accept_waveform(r, np.concatenate([z, x, z]).astype(np.float32)); asr.decode_stream(s); return s.result.text.strip()
def nota(x, r, ok):  # 0 a 3: limpa e duas com ruído; "a cat" vale quase igual
    o = [ouve(x, r)] + [ouve(x + np.random.default_rng(s).normal(0, .02, len(x)), r) for s in range(2)]
    return sum(1 if limpa(t) in ok else .8 if limpa(re.sub('^(an?|the|and) ', '', t.lower())) in ok else 0 for t in o), o
def mp3(x, r, lento=False):
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(r), '-ac', '1', '-i', '-', '-af', ('atempo=0.72,' if lento else '') + 'loudnorm=I=-16:TP=-1.5', '-ar', '24000', '-b:a', '48k', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True).stdout
def grava(p):
    t = p.replace('_', ' '); alvo = limpa(t); ok = {alvo, *IGUAIS.get(alvo, '').split()}; C = t.capitalize(); melhor = (-1,)
    for voz, txt, vel in [(BELLA, C + ('' if p in FRASES else '.'), .9), (BELLA, t, .9), (BELLA, C + '!', .9), (BELLA, C + '.', 1.0), (BELLA, t, 1.0), (HEART, C + '.', .9), (HEART, C + '!', .95), (HEART, C + '.', 1.05), (NOVA, C + '.', 1.0)]:
        x, r = fala(txt, voz, vel); n, o = nota(x, r, ok)
        if n > melhor[0] + .01: melhor = (n, x, r, voz, txt, vel, o)
        if n >= 2.5: break
    n, x, r, voz, txt, vel, o = melhor; print(f'{n:.1f} {t} voz {voz} {txt!r} {vel} {len(x) / r:.2f}s', '' if n > 2.9 else o, flush=True)
    k = t.lower(); return {k: base64.b64encode(mp3(x, r)).decode(), **({} if p in FRASES else {k + '~': base64.b64encode(mp3(x, r, True)).decode()})}
if __name__ == '__main__':
    a = sys.argv[2:]; i, n = 0, 1
    if a == ['-junta']:
        g = json.load(open(SAIDA)) if os.path.exists(SAIDA) else {}
        for f in sorted(glob.glob(P + '/parte-*.json')): g.update(json.load(open(f)))
        json.dump(g, open(SAIDA, 'w')); print(len(g), os.path.getsize(SAIDA) // 1024, 'KB'); sys.exit()
    if a[:1] == ['-p']: i, n = map(int, a[1].split('/')); a = a[2:]
    carrega(); out = {}
    for p in (a or [*PALAVRAS, *FRASES])[i::n]: out.update(grava(p)); json.dump(out, open(f'{P}/parte-{i}.json', 'w'))
