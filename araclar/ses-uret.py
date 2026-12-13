# Yağmur ve ateş sesi: hiçbir kayıt kullanılmadan, yalnızca gürültü ve matematikle.
import numpy as np
SR=44100
def sekil(n,rng,noktalar):
    """Verilen frekans-desibel eğrisine göre renkli gürültü. Dairesel: sonu başına dikişsiz bağlanır."""
    f=np.fft.rfftfreq(n,1/SR); X=rng.normal(size=len(f))+1j*rng.normal(size=len(f))
    fr,db=zip(*noktalar); g=10**(np.interp(np.log(np.maximum(f,1)),np.log(fr),db)/20)
    x=np.fft.irfft(X*g,n); return x/x.std()
def dalga(n,rng,hiz,derinlik):
    """Yavaş, dairesel inip çıkma."""
    f=np.fft.rfftfreq(n,1/SR); X=(rng.normal(size=len(f))+1j*rng.normal(size=len(f)))*((f>0)&(f<hiz))
    x=np.fft.irfft(X,n); return np.exp(derinlik*x/x.std())
def ekle(x,i,s,pan):
    k=(i+np.arange(len(s)))%len(x); x[k,0]+=s*np.cos(pan*np.pi/2); x[k,1]+=s*np.sin(pan*np.pi/2)
def yaz(ad,x): x.astype('<f4').tofile(ad)

def yagmur(sn=44,tohum=7):
    r=np.random.default_rng(tohum); n=sn*SR
    egri=[(20,-60),(120,-34),(300,-13),(700,-4),(1500,-4),(3000,-7),(6000,-10),(11000,-15),(20000,-34)]
    orta=sekil(n,r,egri); x=np.stack([.75*orta+.66*sekil(n,r,egri) for _ in 'LR'],1)
    x*=dalga(n,r,.25,.07)[:,None]
    # cama ve pervaza düşen damlalar
    for _ in range(sn*95):
        u=r.random(); fr=np.exp(r.uniform(np.log(900),np.log(5200))); sure=r.uniform(.002,.009)
        t=np.arange(int(sure*7*SR))/SR; atak=1-np.exp(-t/.0004)
        s=atak*np.exp(-t/sure)*(np.sin(2*np.pi*fr*t*(1+.6*t/sure*.05))+.5*r.normal(size=len(t)))
        ekle(x,r.integers(n),s*min(14,.9*u**-.45),r.uniform(.12,.88))
    # arada yumuşak, tok damlalar
    for _ in range(int(sn*3.2)):
        fr=r.uniform(330,760); t=np.arange(int(.09*SR))/SR
        s=(1-np.exp(-t/.0012))*np.exp(-t/.016)*np.sin(2*np.pi*fr*t*(1+1.2*t)); ekle(x,r.integers(n),s*r.uniform(1.2,3.6),r.uniform(.2,.8))
    return x

def ates(sn=40,tohum=21):
    r=np.random.default_rng(tohum); n=sn*SR
    ug=[(20,-40),(45,-8),(90,0),(180,-7),(400,-19),(1000,-32),(20000,-70)]
    hs=[(20,-80),(400,-34),(1200,-12),(3500,-3),(8000,-5),(20000,-22)]
    a,b=sekil(n,r,ug),sekil(n,r,hs)
    x=np.stack([(.9*a+.42*sekil(n,r,ug)),(.9*a+.42*sekil(n,r,ug))],1)*(.017*dalga(n,r,6,.28))[:,None]
    x+=np.stack([.8*b+.6*sekil(n,r,hs),.8*b+.6*sekil(n,r,hs)],1)*(.0042*dalga(n,r,.4,.15))[:,None]
    def cit(i,g,buyuk):
        sure=r.uniform(.0008,.004) if not buyuk else r.uniform(.004,.011)
        t=np.arange(int(sure*9*SR))/SR; z=r.normal(size=len(t)); z=np.convolve(z,np.ones(3 if not buyuk else 5)/2,'same'); z-=z.mean()
        s=(1-np.exp(-t/.00012))*np.exp(-t/sure)*(z+.8*np.sin(2*np.pi*r.uniform(1200,4200)*t)); ekle(x,i,s*g,np.clip(r.normal(.5,.16),.1,.9))
        if buyuk: # odunun tok sesi
            t=np.arange(int(.12*SR))/SR; ekle(x,i,g*1.1*(1-np.exp(-t/.001))*np.exp(-t/.02)*np.sin(2*np.pi*r.uniform(150,320)*t),.5)
    for _ in range(sn*42): cit(r.integers(n),min(.2,.013*r.random()**-.6),False)      # ince çıtırtı
    for _ in range(int(sn*1.3)):                                                         # çıtırtı öbekleri
        i=r.integers(n)
        for _ in range(r.integers(4,15)): cit(i+int(r.exponential(.11)*SR),min(.26,.036*r.random()**-.5),False)
    for k in range(int(sn/2.9)): cit(int((k+r.random())*2.9*SR),r.uniform(.13,.27),True) # odun patlaması
    return x
if __name__=='__main__': yaz('yagmur-yeni.raw',yagmur()); yaz('ates-yeni.raw',ates())
