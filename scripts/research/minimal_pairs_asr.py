"""UX2-5a (DECISIONS mục 54): thử các mô hình nhận dạng giọng nói offline trên 39 cặp tối thiểu của app.

Mỗi file audio (từ W, cặp với từ O) được mô hình chép lại; tính (1) chép đúng W, (2) không chép thành O,
(3) chọn bắt buộc W hay O theo khoảng cách chữ (gộp nguyên âm không nhấn).

Chỉ dùng để nghiên cứu, không chạy trong CI. Cách chạy (thư mục làm việc S tuỳ chọn):
  python3 -m venv S/venv && S/venv/bin/pip install sherpa-onnx faster-whisper numpy huggingface_hub
  HF_HUB_DISABLE_XET=1 tải Systran/faster-whisper-tiny, Systran/faster-whisper-base,
    alphacep/vosk-model-small-ru (các file *int8.onnx và lang/*) vào S/m/<tên repo>
  npx tsx scripts/verify/audio-manifest.ts > .cache/verify/audio-manifest.json
  S/venv/bin/python scripts/research/minimal_pairs_asr.py S .
Cần ffmpeg để giải mã MP3.
"""
import glob, json, os, subprocess, sys, time, unicodedata, re
import numpy as np
S = sys.argv[1]; ROOT = sys.argv[2]

def _strip(s):
    return unicodedata.normalize('NFC', unicodedata.normalize('NFD', s).replace('\u0301', '')).lower().strip(' .!?,')

def build_pairs():
    """Ghép mỗi cặp tối thiểu trong bài tập với file audio giọng kseniya của từng từ."""
    man = json.load(open(f'{ROOT}/.cache/verify/audio-manifest.json'))
    by = {}
    for e in man:
        if e['voice'] == 'kseniya':
            by.setdefault(_strip(e['text']), e['file'])
    out = []
    def walk(x):
        if isinstance(x, dict):
            if x.get('type') == 'minimal-pair':
                a, b = x['pair']
                if _strip(a) in by and _strip(b) in by:
                    out.append({'a': a, 'b': b, 'fa': by[_strip(a)], 'fb': by[_strip(b)]})
            for v in x.values(): walk(v)
        elif isinstance(x, list):
            for v in x: walk(v)
    for f in sorted(glob.glob(f'{ROOT}/public/data/*/*.json')):
        walk(json.load(open(f)))
    return out

pairs = build_pairs()
print(f'{len(pairs)} cặp có đủ audio')
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()).replace('\u0301', '')
    s = unicodedata.normalize('NFC', s).replace('ё', 'е')
    return re.sub(r'[^а-я\s-]', '', s).strip()
def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f'{ROOT}/{f}', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
items = []
for p in pairs:
    items.append((p['a'], p['b'], p['fa'])); items.append((p['b'], p['a'], p['fb']))
audio = {f: load(f) for _, _, f in items}

def evaluate(name, fn):
    acc = rej = 0; t = time.time(); rows = []
    for w, o, f in items:
        h = norm(fn(audio[f]))
        a = h == norm(w); r = h != norm(o)
        acc += a; rej += r
        rows.append((w, o, h, a, r))
    n = len(items)
    print(f'{name}: chấp nhận đúng {acc}/{n} ({acc/n:.0%}), từ chối cặp sai {rej}/{n} ({rej/n:.0%}), {time.time()-t:.1f}s')
    bad = [r for r in rows if not r[3]][:8]
    for r in bad: print('   ', r[0], '→ nghe thành', repr(r[2]))
    return {'acc': acc, 'rej': rej, 'n': n, 'rows': rows}

res = {}
from faster_whisper import WhisperModel
for size in ['tiny', 'base']:
    m = WhisperModel(f'{S}/m/faster-whisper-{size}', device='cpu', compute_type='int8')
    def tr(x, m=m):
        segs, _ = m.transcribe(x, language='ru', beam_size=5, vad_filter=False, without_timestamps=True)
        return ' '.join(s.text for s in segs)
    res[f'whisper-{size}'] = evaluate(f'Whisper {size}', tr)

import sherpa_onnx
d = f'{S}/m/vosk-model-small-ru'
rec = sherpa_onnx.OfflineRecognizer.from_transducer(
    encoder=f'{d}/am/encoder.int8.onnx', decoder=f'{d}/am/decoder.int8.onnx', joiner=f'{d}/am/joiner.int8.onnx',
    tokens=f'{d}/lang/tokens.txt', num_threads=2, decoding_method='greedy_search')
def tv(x):
    st = rec.create_stream(); st.accept_waveform(16000, np.concatenate([np.zeros(4000, np.float32), x, np.zeros(8000, np.float32)])); rec.decode_stream(st); return st.result.text
res['vosk-small-ru'] = evaluate('Vosk small-ru (Zipformer, sherpa-onnx)', tv)
json.dump({k: {kk: v[kk] for kk in ('acc', 'rej', 'n')} for k, v in res.items()}, open(f'{S}/result.json', 'w'))

# Chọn bắt buộc giữa W và O: bản chép gần dạng phát âm nào hơn (о/а, е/и/я không nhấn coi như nhau).
def phon(word):
    w = unicodedata.normalize('NFD', word.lower()); out = []; stressed = False; vowels = 'аеёиоуыэюя'
    chars = list(w); res = []
    for i, c in enumerate(chars):
        if c == '\u0301': continue
        st = i + 1 < len(chars) and chars[i + 1] == '\u0301'
        if c in vowels and not st:
            c = {'о': 'а', 'е': 'и', 'я': 'и', 'ё': 'о'}.get(c, c)
        res.append(c)
    return re.sub(r'[^а-я]', '', ''.join(res))
def hphon(h):  # bản chép không có dấu nhấn: chỉ gộp о→а, е/я→и
    h = norm(h); return re.sub(r'[^а-я]', '', h.replace('о', 'а').replace('е', 'и').replace('я', 'и'))
def lev(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1]
def wphon(w):
    return hphon(w)
print('\nChọn bắt buộc W hay O (gộp nguyên âm không nhấn):')
for k, v in res.items():
    ok = tie = 0
    for w, o, h, _, _ in v['rows']:
        hw, dw, do = hphon(h), lev(hphon(h), wphon(w)), lev(hphon(h), wphon(o))
        ok += dw < do; tie += dw == do
    print(f'  {k}: đúng {ok}/{v["n"]} ({ok/v["n"]:.0%}), hoà {tie}')
