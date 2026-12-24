"""遠山星空一 的音樂：原創，全部由程式合成，沒有用任何錄音或既有旋律。
原則：沒有拍子；音的間隔都不相等；整體音量平穩，沒有 4–15 秒一次的起伏，以免學員不自覺跟著呼吸。
執行：python3 music/xingkong_1.py  → layout/rest-audio/xingkong-1.mp3"""
import numpy as np, subprocess
from scipy.signal import fftconvolve, butter, sosfilt
SR=44100; T=128; n=SR*T; rng=np.random.default_rng(12)
out=np.zeros((2,n+SR*2)); wet=np.zeros_like(out)
hz=lambda m:440*2**((m-69)/12)
def put(buf,x,at,g,pan):
    i=int(at*SR); x=x[:buf.shape[1]-i]; a=(pan+1)*np.pi/4
    buf[0,i:i+len(x)]+=x*g*np.cos(a); buf[1,i:i+len(x)]+=x*g*np.sin(a)
def bowl(m,dur):
    """水晶缽：很慢的起音、長長的餘音；輕微閃動每秒 1–2 次，遠快於呼吸"""
    t=np.arange(int(dur*SR))/SR; f=hz(m); x=0
    for r,g,d in((1,1,.30),(2.0,.16,.5),(2.76,.10,.75),(4.1,.03,1.3)):
        if f*r<6000: x=x+g*np.exp(-d*t)*np.sin(2*np.pi*f*r*t+rng.uniform(0,6.28))
    x*=1+.07*np.sin(2*np.pi*rng.uniform(1.1,1.9)*t+rng.uniform(0,6.28))
    return x*(1-np.exp(-t/rng.uniform(.22,.38)))*np.clip((dur-t)/2,0,1)
def glass(m):
    """玻璃般的小星光"""
    t=np.arange(int(5*SR))/SR; f=hz(m)
    x=sum(g*np.exp(-d*t)*np.sin(2*np.pi*f*r*t) for r,g,d in((1,1,1.0),(2.756,.14,2.6),(5.4,.03,5)) if f*r<9000)
    return x*(1-np.exp(-t/.012))*np.clip((5-t)/1,0,1)
def drift(k,rate):
    """不規則的緩慢漂移（平滑亂數）"""
    p=rng.normal(size=int(k/SR*rate)+4); return np.interp(np.arange(k)/SR*rate,np.arange(len(p)),p)
# 底層和聲：換和弦的時間不相等，前後重疊、總音量不變
CH=[(0,[38,50,57,64,66]),(29,[35,54,57,62,64]),(52,[43,50,59,62,69]),(81,[40,52,59,62,67]),(100,[38,50,57,62,66])]
X=9
for i,(a,ns) in enumerate(CH):
    b=CH[i+1][0]+X if i+1<len(CH) else T; k=int((b-a)*SR); t=np.arange(k)/SR
    env=np.sin(np.clip(t/X,0,1)*np.pi/2)*(np.cos(np.clip((t-(b-a-X))/X,0,1)*np.pi/2) if i+1<len(CH) else 1)
    for j,m in enumerate(ns):
        for s in(-1,1):
            ph=2*np.pi*hz(m)*t+1.1*drift(k,.9)+rng.uniform(0,6.28)
            x=np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)
            g=.052 if j else .066
            put(out,x*env,a,g*.55,s*(.25+.12*j)); put(wet,x*env,a,g*.55,-s*(.3+.1*j))
# 水晶缽：D 大調五聲音階，間隔 3–8 秒不等
SEQ=[(1.2,62),(6.9,69),(10.4,66),(17.6,64),(21.3,71),(26.8,57),(33.9,66),(37.2,74),(42.7,69),(46.1,64),(54.0,62),(58.3,71),(61.4,69),(68.8,66),(74.9,57),(78.1,74),(84.6,64),(88.2,71),(95.3,69),(98.6,62),(105.8,66),(110.2,69),(116.9,62)]
for at,m in SEQ:
    x=bowl(m,14); g=.088*(1 if m<68 else .8)*rng.uniform(.88,1.05); p=rng.uniform(-.5,.5)
    put(out,x,at,g,p); put(wet,x,at,g*1.1,-p)
# 小星光：跟著畫面上四個星座亮起的時間（2.5、24、49.5、71 秒）
for at in(2.5,24,49.5,71):
    for d in np.cumsum([.5,.55+rng.random()*.5,.9+rng.random()*.7,.5+rng.random()*.6,1.4+rng.random()]):
        m=rng.choice([81,83,86,88,90]); p=rng.uniform(-.8,.8)
        x=glass(m); put(out,x,at+d,.016,p); put(wet,x,at+d,.034,p)
for at in(14.3,40.2,65.7,92.4,102.9): x=glass(rng.choice([81,86,88])); put(wet,x,at,.026,rng.uniform(-.7,.7))
# 空間殘響
k=int(5.5*SR); t=np.arange(k)/SR; lp=butter(2,3200,fs=SR,output='sos')
for c in(0,1):
    ir=sosfilt(lp,rng.normal(size=k)*np.exp(-t*1.15)*(1-np.exp(-t/.03))); ir/=np.sqrt((ir**2).sum())
    out[c]+=.62*fftconvolve(wet[c],ir)[:out.shape[1]]
out=sosfilt(butter(2,5200,fs=SR,output='sos'),sosfilt(butter(2,45,'high',fs=SR,output='sos'),out,axis=1),axis=1)[:,:n]
t=np.arange(n)/SR
out*=np.sin(np.clip(t/6,0,1)*np.pi/2)**2*np.cos(np.clip((t-113)/14.5,0,1)*np.pi/2)**2
out*=.42/np.abs(out).max()
np.save('/tmp/mus.npy',out.astype('f4'))
p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','160k','-metadata','title=遠山星空一','layout/rest-audio/xingkong-1.mp3'],input=out.T.astype('f4').tobytes(),check=True)
