import numpy as np, wave, os

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), 'assets', 'audio')
os.makedirs(OUT, exist_ok=True)

def write_wav(name, data):
    data = np.clip(data, -1, 1)
    pcm = (data * 32767).astype('<i2')
    with wave.open(os.path.join(OUT, name), 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print('wrote', name, round(len(data)/SR, 2), 's')

def env(n, a, d, s, r, sus=0.7):
    e = np.zeros(n); ai=int(a*SR); di=int(d*SR); ri=int(r*SR)
    ai=min(ai,max(n,0)); di=min(di,max(n-ai,0)); ri=min(ri,max(n-ai-di,0))
    si=n-ai-di-ri
    if ai>0: e[:ai]=np.linspace(0,1,ai)
    if di>0: e[ai:ai+di]=np.linspace(1,sus,di)
    if si>0: e[ai+di:ai+di+si]=sus
    if ri>0: e[ai+di+si:]=np.linspace(sus,0,ri)
    return e

def sine(f, n, ph=0):
    t=np.arange(n)/SR; return np.sin(2*np.pi*f*t+ph)

# ---------- MUSIC BED (90 BPM, ~123.5 s) ----------
BPM=90; beat=60/BPM; T=123.5; n=int(T*SR)
mix=np.zeros(n)
# chord progression (Am F C G), each 4 beats
prog=[ [220.0,261.63,329.63], [174.61,220.0,261.63], [196.0,246.94,293.66], [196.0,246.94,293.66] ]
chord_dur=4*beat
i=0; t0=0.0
while t0 < T:
    chord=prog[i%4]
    seg=int(min(chord_dur, T-t0)*SR)
    if seg<=0: break
    e=env(seg, 0.4,0.3,0.0,0.6, sus=0.8)
    pad=np.zeros(seg)
    for f in chord:
        pad+=0.33*(sine(f,seg)+0.5*sine(f*2,seg)+0.25*sine(f*1.005,seg))
    pad*=e*0.16
    s=int(t0*SR); mix[s:s+seg]+=pad[:max(0,min(seg,n-s))]
    t0+=chord_dur; i+=1
# soft kick each beat
b=0.0
while b<T:
    s=int(b*SR); k=int(0.18*SR)
    if s+k<n:
        tt=np.arange(k)/SR
        kick=np.sin(2*np.pi*(110*np.exp(-tt*22)+45)*tt)*np.exp(-tt*16)
        mix[s:s+k]+=kick*0.22
    b+=beat
# off-beat hat ticks
h=beat/2
while h<T:
    s=int(h*SR); k=int(0.05*SR)
    if s+k<n:
        noise=(np.random.default_rng(7).standard_normal(k))*np.exp(-np.arange(k)/SR*90)
        mix[s:s+k]+=noise*0.02
    h+=beat
# gentle melody: 8-beat pentatonic phrase (A4 C5 E5 D5 C5 A4), looped, deterministic
phrase=[(0.0,440.00,0.9),(1.0,523.25,0.9),(2.0,659.25,1.4),(4.0,587.33,0.9),(5.0,523.25,0.9),(6.0,440.00,1.8)]
pt=0.0
while pt < T:
    for (b0,f,dur) in phrase:
        st=pt+b0*beat
        if st>=T: break
        seg=int(min(dur*beat, T-st)*SR)
        if seg<=0: break
        e=env(seg, 0.02,0.08,0.0,0.25, sus=0.6)
        note=0.055*(sine(f,seg)+0.35*sine(f*2,seg))*e
        s=int(st*SR); mix[s:s+seg]+=note[:max(0,min(seg,n-s))]
    pt+=8*beat
# gentle fade in/out
fi=int(1.5*SR); fo=int(3*SR)
mix[:fi]*=np.linspace(0,1,fi); mix[-fo:]*=np.linspace(1,0,fo)
peak=np.max(np.abs(mix)) or 1
write_wav('bed.wav', mix/peak*0.8)

rng=np.random.default_rng(3)
# ---------- SFX ----------
def sfx(name, data): write_wav(name, data/ (np.max(np.abs(data)) or 1) *0.9)

# whoosh (filtered noise sweep)
k=int(0.6*SR); tt=np.arange(k)/SR
noise=rng.standard_normal(k)
# simple moving-bandpass via cumulative smoothing
sm=np.convolve(noise, np.ones(6)/6, mode='same')
amp=np.sin(np.pi*tt/0.6)**2
sfx('whoosh.wav', sm*amp*0.7)

# click
k=int(0.09*SR); tt=np.arange(k)/SR
sfx('click.wav', np.sin(2*np.pi*1900*tt)*np.exp(-tt*70)*0.8)

# error (two low blips)
k=int(0.4*SR); tt=np.arange(k)/SR
e=np.sin(2*np.pi*180*tt)*(tt<0.12)+np.sin(2*np.pi*140*tt)*((tt>=0.16)&(tt<0.3))
sfx('error.wav', e*np.exp(-tt*8)*0.8)

# success (rising chime)
k=int(0.7*SR); tt=np.arange(k)/SR
ch=np.sin(2*np.pi*659.25*np.minimum(tt,0.3))* (tt<0.32) + np.sin(2*np.pi*880*np.maximum(tt-0.18,0))*(tt>=0.18)
sfx('success.wav', ch*np.exp(-tt*4)*0.7)
print('done')
