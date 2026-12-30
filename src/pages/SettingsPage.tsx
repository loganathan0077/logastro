import React, { useState } from 'react';
import { Bell, Feather, Globe, MapPin, Navigation, Shield } from 'lucide-react';
import type { Language, LunarPhase } from '../types/panchapakshi';
import { BIRD_LABELS } from '../i18n/labels';
import {
  AKSHARA_LETTERS,
  NAKSHATRA_LIST,
  resolvePersonalBird,
  type AksharaLetter,
  type PersonalPakshiPrefs,
} from '../services/personalPakshiService';
import {
  DEFAULT_COIMBATORE_LOCATION,
  requestBrowserGps,
  saveLocation,
  type LocationConfig,
} from '../services/locationService';

interface SettingsPageProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  location: LocationConfig;
  onChangeLocation: (loc: LocationConfig) => void;
  pakshiPrefs: PersonalPakshiPrefs;
  onChangePakshiPrefs: (prefs: PersonalPakshiPrefs) => void;
  lunarPhase: LunarPhase;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  lang,
  onToggleLang,
  location,
  onChangeLocation,
  pakshiPrefs,
  onChangePakshiPrefs,
  lunarPhase,
}) => {
  const assignedBird = resolvePersonalBird(pakshiPrefs, lunarPhase);
  const [lat, setLat] = useState(String(location.latitude));
  const [lng, setLng] = useState(String(location.longitude));
  const [tz, setTz] = useState(location.timezone);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const handleUseGps = async () => {
    setGpsStatus(lang === 'ta' ? 'இடம் பெறப்படுகிறது...' : 'Fetching GPS...');
    const res = await requestBrowserGps();
    if (res.error || !res.coords) {
      setGpsStatus(res.error ?? 'GPS unavailable');
      return;
    }
    const updated: LocationConfig = {
      ...location,
      name: 'Current GPS Location',
      name_ta: 'தற்போதைய GPS இடம்',
      latitude: res.coords.latitude,
      longitude: res.coords.longitude,
    };
    setLat(String(res.coords.latitude));
    setLng(String(res.coords.longitude));
    setGpsStatus(null);
    const saved = await saveLocation(updated);
    onChangeLocation(saved);
  };

  const handleSaveManual = async () => {
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) return;
    const updated: LocationConfig = {
      ...location,
      latitude: parsedLat,
      longitude: parsedLng,
      timezone: tz || 'Asia/Kolkata',
    };
    const saved = await saveLocation(updated);
    onChangeLocation(saved);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-amber-300">
        {lang === 'ta' ? 'அமைப்புகள்' : 'Settings'}
      </h2>

      {/* Personal Pakshi Selection */}
      <div className="rounded-2xl border border-amber-500/25 bg-[#0F172A] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-amber-300">
            <Feather className="h-4 w-4 text-amber-400" />
            <span>
              {lang === 'ta' ? 'என்னுடைய பட்சி (Personal Pakshi)' : 'Personal Pakshi'}
            </span>
          </div>
          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
            {lang === 'ta' ? BIRD_LABELS[assignedBird].ta : BIRD_LABELS[assignedBird].en}
          </span>
        </div>

        {/* Method Switch */}
        <div className="flex rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
          <button
            type="button"
            onClick={() => onChangePakshiPrefs({ ...pakshiPrefs, method: 'nakshatra' })}
            className={`flex-1 rounded-lg py-1.5 font-medium transition-colors ${
              pakshiPrefs.method === 'nakshatra'
                ? 'bg-amber-500/20 text-amber-300'
                : 'text-slate-400'
            }`}
          >
            {lang === 'ta' ? 'நட்சத்திரம் மூலம்' : 'By Birth Star'}
          </button>
          <button
            type="button"
            onClick={() => onChangePakshiPrefs({ ...pakshiPrefs, method: 'akshara' })}
            className={`flex-1 rounded-lg py-1.5 font-medium transition-colors ${
              pakshiPrefs.method === 'akshara'
                ? 'bg-amber-500/20 text-amber-300'
                : 'text-slate-400'
            }`}
          >
            {lang === 'ta' ? 'பெயரின் முதல் எழுத்து' : 'By First Letter'}
          </button>
        </div>

        {pakshiPrefs.method === 'nakshatra' ? (
          <div className="space-y-1.5">
            <label className="block text-xs text-slate-400">
              {lang === 'ta' ? 'என்னுடைய நட்சத்திரம் (My Birth Star)' : 'My Birth Star (Nakshatra)'}
            </label>
            <select
              value={pakshiPrefs.nakshatraId}
              onChange={(e) =>
                onChangePakshiPrefs({ ...pakshiPrefs, nakshatraId: e.target.value })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            >
              {NAKSHATRA_LIST.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.ta} ({n.en}) → {BIRD_LABELS[n.bird].ta}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-[11px] leading-relaxed text-slate-400">
              நட்சத்திரம் தெரியாதவர்கள் பெயரின் முதல் எழுத்தை வைத்து தங்களுடைய (அல்லது பிறருடைய)
              பட்சிகளை முடிவு செய்யலாம். இவை அட்சரப் பட்சிகள் எனப்படும்.
            </p>
            <input
              type="text"
              value={pakshiPrefs.aksharaName}
              onChange={(e) =>
                onChangePakshiPrefs({ ...pakshiPrefs, aksharaName: e.target.value })
              }
              placeholder={lang === 'ta' ? 'பெயர் (விருப்பம்)' : 'Name (optional)'}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            />
            <div>
              <label className="mb-1.5 block text-xs text-slate-400">
                {lang === 'ta' ? 'முதல் தமிழ் எழுத்து' : 'First Tamil Letter'}
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {AKSHARA_LETTERS.map((letter: AksharaLetter) => (
                  <button
                    key={letter}
                    type="button"
                    onClick={() =>
                      onChangePakshiPrefs({ ...pakshiPrefs, aksharaLetter: letter })
                    }
                    className={`rounded-lg border py-1.5 text-sm font-semibold transition-colors ${
                      pakshiPrefs.aksharaLetter === letter
                        ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Language */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <Globe className="h-4 w-4 text-amber-400" />
            <span>{lang === 'ta' ? 'மொழி (Language)' : 'Language'}</span>
          </div>
          <div className="flex rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
            <button
              type="button"
              onClick={() => onToggleLang('ta')}
              className={`rounded-lg px-3 py-1 font-medium ${
                lang === 'ta' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`rounded-lg px-3 py-1 font-medium ${
                lang === 'en' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Location & GPS */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <MapPin className="h-4 w-4 text-amber-400" />
            <span>{lang === 'ta' ? 'இடம் & நேர மண்டலம்' : 'Location & Timezone'}</span>
          </div>
          <button
            type="button"
            onClick={handleUseGps}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/25"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>GPS</span>
          </button>
        </div>

        {gpsStatus && <p className="text-xs text-rose-400">{gpsStatus}</p>}

        <div className="grid grid-cols-2 gap-2 text-xs">
          <input
            type="text"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            placeholder="Latitude"
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200"
          />
          <input
            type="text"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            placeholder="Longitude"
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200"
          />
        </div>
        <div className="flex gap-2 text-xs">
          <input
            type="text"
            value={tz}
            onChange={(e) => setTz(e.target.value)}
            placeholder="Asia/Kolkata"
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200"
          />
          <button
            type="button"
            onClick={handleSaveManual}
            className="rounded-lg bg-amber-500/20 px-3 py-1.5 font-medium text-amber-300 hover:bg-amber-500/30"
          >
            {lang === 'ta' ? 'சேமி' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => {
              setLat(String(DEFAULT_COIMBATORE_LOCATION.latitude));
              setLng(String(DEFAULT_COIMBATORE_LOCATION.longitude));
              setTz(DEFAULT_COIMBATORE_LOCATION.timezone);
              onChangeLocation(DEFAULT_COIMBATORE_LOCATION);
            }}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-slate-300 hover:bg-slate-700"
          >
            {lang === 'ta' ? 'கோவை' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4 space-y-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <Bell className="h-4 w-4 text-amber-400" />
          <span>{lang === 'ta' ? 'அறிவிப்புகள் (FCM Push)' : 'Push Notifications (FCM)'}</span>
        </div>
        <p className="text-xs text-slate-400">
          {lang === 'ta'
            ? 'Stage 9 இல் Firebase Cloud Messaging மற்றும் PWA நிறுவுதல் இணைக்கப்படும்.'
            : 'Firebase Cloud Messaging & PWA install flow will be wired in Stage 9.'}
        </p>
      </div>

      {/* Admin */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4 space-y-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <Shield className="h-4 w-4 text-amber-400" />
          <span>{lang === 'ta' ? 'நிர்வாகப் பகுதி (Admin)' : 'Admin & Reference Audit'}</span>
        </div>
        <p className="text-xs text-slate-400">
          {lang === 'ta'
            ? 'அசல் Excel அட்டவணைகள் மாற்றமின்றி பாதுகாக்கப்பட்டுள்ளன.'
            : 'Original Excel reference schedules are preserved immutably.'}
        </p>
      </div>
    </div>
  );
};
