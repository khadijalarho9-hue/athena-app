
import React, { useState, useEffect } from 'react';
import { 
  User, 
  Truck, 
  Download, 
  FileText, 
  Clock, 
  Trash2 
} from 'lucide-react';
import { 
  ICONS, 
  ACCESS_POINTS, 
  VEHICLE_TYPES, 
  TRANSLATIONS 
} from './constants';
import { 
  LogEntry, 
  EntryType, 
  Language, 
  VisitorEntry, 
  VehicleEntry 
} from './types';
import { exportToExcel, exportToPDF } from './services/exportService';

// Détection sécurisée de la plateforme
const isNative = () => {
  if (typeof window === 'undefined') return false;
  return (window as any).Capacitor?.isNativePlatform();
};

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [lang, setLang] = useState<Language>('FR');
  const [page, setPage] = useState<number>(1);
  const [history, setHistory] = useState<LogEntry[]>([]);
  
  // Form States
  const [chefPoste, setChefPoste] = useState('');
  const [accessPoint, setAccessPoint] = useState(ACCESS_POINTS[0]);
  const [entryType, setEntryType] = useState<EntryType | null>(null);
  const [registration, setRegistration] = useState('');
  const [societe, setSociete] = useState('');
  const [heureEntree, setHeureEntree] = useState('');
  const [heureSortie, setHeureSortie] = useState('');
  const [destination, setDestination] = useState('');
  const [observation, setObservation] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [personVisited, setPersonVisited] = useState('');
  const [cin, setCin] = useState('');
  const [isAnnounced, setIsAnnounced] = useState(false);
  const [vehicleType, setVehicleType] = useState(VEHICLE_TYPES[0].label);
  const [driverName, setDriverName] = useState('');
  const [bonNumber, setBonNumber] = useState('');

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    // Configuration de la barre d'état (Android uniquement)
    const setupNativeUI = async () => {
      if (isNative()) {
        try {
          const { StatusBar, Style } = await import('@capacitor/status-bar');
          await StatusBar.setStyle({ style: Style.Dark });
          await StatusBar.setBackgroundColor({ color: '#1a2a44' });
        } catch (e) {
          console.warn('StatusBar non disponible');
        }
      }
    };

    setupNativeUI();
    const timer = setTimeout(() => setShowSplash(false), 2500);
    const saved = localStorage.getItem('athena_logs');
    if (saved) setHistory(JSON.parse(saved));
    
    const now = new Date();
    setHeureEntree(now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0'));
    
    return () => clearTimeout(timer);
  }, []);

  const triggerFeedback = async () => {
    if (isNative()) {
      try {
        const { Haptics, ImpactStyle } = await import('@capacitor/haptics');
        await Haptics.impact({ style: ImpactStyle.Light });
      } catch (e) {
        // Silencieux sur le web
      }
    }
  };

  const handleSave = async () => {
    await triggerFeedback();
    const id = Math.random().toString(36).substr(2, 9);
    const timestamp = new Date().toISOString();

    const common = {
      id, timestamp, chefPoste, accessPoint, type: entryType!,
      heureEntree, heureSortie, destination, observation, registration, societe
    };

    let newEntry: LogEntry;
    if (entryType === 'VISITOR') {
      newEntry = { ...common, visitorName, personVisited, cin, isAnnounced } as VisitorEntry;
    } else {
      newEntry = { ...common, vehicleType, driverName, bonNumber } as VehicleEntry;
    }

    const updated = [newEntry, ...history];
    localStorage.setItem('athena_logs', JSON.stringify(updated));
    setHistory(updated);
    resetForm();
    setPage(4); 
  };

  const resetForm = () => {
    setRegistration(''); setSociete(''); setHeureSortie(''); setDestination('');
    setObservation(''); setVisitorName(''); setPersonVisited(''); setCin('');
    setDriverName(''); setBonNumber('');
    const now = new Date();
    setHeureEntree(now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0'));
  };

  const navigateTo = async (p: number) => {
    await triggerFeedback();
    setPage(p);
  };

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-[#1a2a44] flex flex-col items-center justify-center text-white z-50">
        <div className="w-20 h-20 mb-6 bg-white rounded-3xl flex items-center justify-center shadow-2xl">
          <ICONS.Shield.type className="w-12 h-12 text-[#1a2a44]" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter">ATHENA</h1>
        <p className="mt-2 text-blue-300 uppercase tracking-widest text-[10px] font-bold">Security Systems</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pb-24 flex flex-col bg-gray-50 ${lang === 'AR' ? 'text-right' : 'text-left'}`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      <header className="bg-[#1a2a44] text-white pt-12 pb-6 px-6 shadow-md sticky top-0 z-40 rounded-b-[2rem]">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-extrabold">{t.title}</h1>
            <p className="text-[10px] font-bold text-blue-300 opacity-80 uppercase">{t.subtitle}</p>
          </div>
          <button 
            onClick={() => { triggerFeedback(); setLang(lang === 'FR' ? 'AR' : 'FR'); }}
            className="px-4 py-2 bg-white/10 rounded-xl text-xs font-bold border border-white/20"
          >
            {lang === 'FR' ? 'AR' : 'FR'}
          </button>
        </div>
      </header>

      <main className="flex-1 p-5 max-w-lg mx-auto w-full">
        {page === 1 && (
          <div className="space-y-6">
            <div className="bg-white p-7 rounded-[2.5rem] shadow-xl border border-white space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-3">{t.chefPoste}</label>
                <input 
                  type="text" 
                  value={chefPoste}
                  onChange={(e) => setChefPoste(e.target.value)}
                  className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-3">{t.accessPoint}</label>
                <div className="grid grid-cols-3 gap-2">
                  {ACCESS_POINTS.map(ap => (
                    <button
                      key={ap}
                      onClick={() => { triggerFeedback(); setAccessPoint(ap); }}
                      className={`py-3 rounded-xl font-bold text-xs ${accessPoint === ap ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'bg-gray-100 text-gray-400'}`}
                    >
                      {ap}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button 
              disabled={!chefPoste}
              onClick={() => navigateTo(2)}
              className="w-full bg-blue-600 text-white p-5 rounded-3xl font-black text-lg shadow-xl active:scale-95 disabled:opacity-30 transition-all"
            >
              {t.next}
            </button>
          </div>
        )}

        {page === 2 && (
          <div className="space-y-6">
             <button onClick={() => navigateTo(1)} className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase">
              {ICONS.Back} {t.back}
            </button>
            <div className="grid grid-cols-1 gap-4">
              <button onClick={() => { setEntryType('VISITOR'); navigateTo(3); }} className="bg-white p-8 rounded-[2.5rem] shadow-lg flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center"><User size={32}/></div>
                <span className="font-black text-lg">{t.visitor}</span>
              </button>
              <button onClick={() => { setEntryType('VEHICLE'); navigateTo(3); }} className="bg-white p-8 rounded-[2.5rem] shadow-lg flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center"><Truck size={32}/></div>
                <span className="font-black text-lg">{t.vehicle}</span>
              </button>
            </div>
          </div>
        )}

        {page === 3 && (
          <div className="space-y-6">
            <button onClick={() => navigateTo(2)} className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase">
              {ICONS.Back} {t.back}
            </button>
            <div className="bg-white p-7 rounded-[2.5rem] shadow-xl border border-white space-y-4">
               {entryType === 'VISITOR' ? (
                 <>
                  <input placeholder={t.name} value={visitorName} onChange={e => setVisitorName(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl outline-none" />
                  <input placeholder={t.personVisited} value={personVisited} onChange={e => setPersonVisited(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl outline-none" />
                  <input placeholder={t.cin} value={cin} onChange={e => setCin(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl outline-none" />
                 </>
               ) : (
                 <>
                  <input placeholder={t.driverName} value={driverName} onChange={e => setDriverName(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl outline-none" />
                  <input placeholder={t.bonNumber} value={bonNumber} onChange={e => setBonNumber(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl outline-none" />
                 </>
               )}
               <input placeholder={t.registration} value={registration} onChange={e => setRegistration(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl outline-none" />
               <input placeholder={t.societe} value={societe} onChange={e => setSociete(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl outline-none" />
               <div className="grid grid-cols-2 gap-2">
                 <input type="time" value={heureEntree} onChange={e => setHeureEntree(e.target.value)} className="p-4 bg-gray-50 rounded-xl outline-none" />
                 <input type="time" value={heureSortie} onChange={e => setHeureSortie(e.target.value)} className="p-4 bg-gray-50 rounded-xl outline-none" />
               </div>
               <textarea placeholder={t.observation} value={observation} onChange={e => setObservation(e.target.value)} className="w-full p-4 bg-gray-50 rounded-xl outline-none h-24" />
            </div>
            <button onClick={handleSave} className="w-full bg-green-600 text-white p-5 rounded-3xl font-black text-lg shadow-xl shadow-green-600/30">
              {t.save}
            </button>
          </div>
        )}

        {page === 4 && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-black">{t.history}</h2>
              <div className="flex gap-2">
                <button onClick={() => exportToExcel(history)} className="p-3 bg-green-100 text-green-700 rounded-xl"><Download size={20}/></button>
                <button onClick={() => exportToPDF(history)} className="p-3 bg-red-100 text-red-700 rounded-xl"><FileText size={20}/></button>
              </div>
            </div>
            {history.map(item => (
              <div key={item.id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-2">
                  <span>{item.type}</span>
                  <span>{item.heureEntree}</span>
                </div>
                <h3 className="font-bold">{(item as any).visitorName || (item as any).driverName}</h3>
                <p className="text-xs text-gray-500">{(item as any).societe}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-around rounded-t-[2rem] shadow-2xl">
        <button onClick={() => navigateTo(1)} className={`p-3 rounded-2xl ${page <= 3 ? 'text-blue-600 bg-blue-50' : 'text-gray-300'}`}><User size={24}/></button>
        <button onClick={() => navigateTo(4)} className={`p-3 rounded-2xl ${page === 4 ? 'text-blue-600 bg-blue-50' : 'text-gray-300'}`}><FileText size={24}/></button>
      </nav>
    </div>
  );
};

export default App;
