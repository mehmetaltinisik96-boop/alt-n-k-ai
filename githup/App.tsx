
import React, { useState, useRef, useEffect } from 'react';
import Layout from './components/Layout';
import { geminiService } from './services/geminiService';
import { AspectRatio, GeneratedImage, GenerationState } from './types';

const App: React.FC = () => {
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [copyStatus, setCopyStatus] = useState('Kopyala');
  const [isApiKeyMissing, setIsApiKeyMissing] = useState(false);
  
  const [state, setState] = useState<GenerationState>({
    isGenerating: false,
    error: null,
    currentPrompt: '',
    aspectRatio: '1:1',
  });
  
  const [lastGeneratedImage, setLastGeneratedImage] = useState<GeneratedImage | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Uygulama açıldığında API Key kontrolü yap
  useEffect(() => {
    if (!process.env.API_KEY || process.env.API_KEY === '') {
      setIsApiKeyMissing(true);
    }
  }, []);

  const handleGenerate = async () => {
    if (isApiKeyMissing) {
      setState(prev => ({ ...prev, error: "HATA: Vercel üzerinde API_KEY ayarlanmamış! Lütfen Dashboard üzerinden Environment Variables kısmına anahtarınızı ekleyin." }));
      return;
    }

    if (!state.currentPrompt.trim()) {
      setState(prev => ({ ...prev, error: "Lütfen bir açıklama yazın." }));
      return;
    }

    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      const resultUrl = await geminiService.generateImage(state.currentPrompt, state.aspectRatio);
      
      const newImage: GeneratedImage = {
        id: crypto.randomUUID(),
        url: resultUrl,
        prompt: state.currentPrompt,
        timestamp: Date.now(),
        aspectRatio: state.aspectRatio,
      };

      setImages(prev => [newImage, ...prev]);
      setLastGeneratedImage(newImage);
      
      if (window.innerWidth < 768) {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message }));
    } finally {
      setState(prev => ({ ...prev, isGenerating: false }));
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'MEHMET ALTINIŞIK AI',
          text: 'Harika görseller oluşturduğum yapay zeka uygulamama göz at!',
          url: window.location.href,
        });
      } catch (err) {
        setShowShareModal(true);
      }
    } else {
      setShowShareModal(true);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopyStatus('Kopyalandı!');
    setTimeout(() => setCopyStatus('Kopyala'), 2000);
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const aspectRatios: AspectRatio[] = ['1:1', '4:3', '3:4', '16:9', '9:16'];

  return (
    <Layout 
      onShowMobileShare={handleNativeShare}
      onShowPublishGuide={() => setShowPublishModal(true)}
    >
      <div className="max-w-7xl mx-auto px-6 py-8 md:py-16 space-y-12">
        {/* API Key Uyarı Paneli */}
        {isApiKeyMissing && (
          <div className="max-w-3xl mx-auto p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-4 animate-bounce">
            <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-amber-500">Dikkat Mehmet!</p>
              <p className="text-xs text-slate-400">Vercel'de linkin çalışması için API_KEY anahtarını Vercel ayarlarına eklemelisin.</p>
            </div>
          </div>
        )}

        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-7xl font-outfit font-extrabold leading-tight">
            MEHMET <span className="gradient-text">AI</span> <br />
            STÜDYOSU
          </h2>
          <p className="text-slate-400 text-sm md:text-lg">
            Kelimelerin gücüyle görsel sanat eserleri oluşturun.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6 glass-effect p-6 md:p-8 rounded-3xl border-white/5">
            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-300">Ne Hayal Ediyorsun?</label>
              <textarea
                value={state.currentPrompt}
                onChange={(e) => setState(prev => ({ ...prev, currentPrompt: e.target.value }))}
                placeholder="Örn: Modern bir kütüphane, dev pencereler, orman manzaralı..."
                className="w-full h-32 md:h-40 bg-slate-900/50 border border-white/10 rounded-2xl p-4 text-slate-200 focus:ring-2 focus:ring-sky-500/50 transition-all resize-none"
              />
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-300">Format</label>
              <div className="flex flex-wrap gap-2">
                {aspectRatios.map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setState(prev => ({ ...prev, aspectRatio: ratio }))}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      state.aspectRatio === ratio
                        ? 'bg-sky-500 border-sky-400 text-white shadow-lg'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            {state.error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                {state.error}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={state.isGenerating}
              className="w-full py-4 rounded-2xl font-bold gradient-bg text-white shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {state.isGenerating ? "Oluşturuluyor..." : "Görsel Tasarla"}
            </button>
          </div>

          <div className="lg:col-span-7" ref={scrollRef}>
            <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 border border-white/10 shadow-2xl aspect-square md:aspect-auto md:min-h-[500px] flex items-center justify-center">
              {state.isGenerating ? (
                <div className="text-center space-y-4">
                   <div className="w-16 h-16 rounded-full border-4 border-sky-500/20 border-t-sky-500 animate-spin mx-auto"></div>
                   <p className="text-slate-400">Sanatınız İşleniyor...</p>
                </div>
              ) : lastGeneratedImage ? (
                <img src={lastGeneratedImage.url} className="w-full h-full object-contain" alt="Tasarım" />
              ) : (
                <p className="text-slate-500 text-sm">Burada tasarımların görünecek.</p>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Paylaşım Modalı */}
      {showShareModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowShareModal(false)}></div>
          <div className="relative w-full max-w-sm glass-effect rounded-[2.5rem] p-8 border-white/10 text-center space-y-6">
            <h3 className="text-xl font-bold font-outfit">Hızlı Paylaş</h3>
            <button onClick={handleCopyLink} className="w-full py-4 bg-white/10 text-white rounded-2xl text-sm font-bold border border-white/10">
              {copyStatus}
            </button>
            <button onClick={() => setShowShareModal(false)} className="text-xs text-slate-500 font-bold">KAPAT</button>
          </div>
        </div>
      )}

      {/* Yayınlama Rehberi */}
      {showPublishModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowPublishModal(false)}></div>
          <div className="relative w-full max-w-lg glass-effect rounded-[2.5rem] p-8 border-white/10 space-y-6">
            <h3 className="text-2xl font-bold">Yayınlama Kontrol Listesi</h3>
            <ul className="space-y-4 text-sm text-slate-300">
              <li>✅ 1. Dosyaları GitHub'a yükle.</li>
              <li>✅ 2. Vercel'e projeni bağla.</li>
              <li>⚠️ 3. Vercel Settings -> Environment Variables -> **API_KEY** ekle.</li>
              <li>🚀 4. "Redeploy" yap ve linkin hazır!</li>
            </ul>
            <button onClick={() => setShowPublishModal(false)} className="w-full py-4 bg-white text-black font-bold rounded-2xl">Anladım</button>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
