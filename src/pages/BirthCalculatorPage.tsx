import React, { useState } from 'react';
import { Calendar, Edit3, Eye, FileDown, MapPin, Save, Search, Sparkles, Star, X } from 'lucide-react';
import {
  ACTIVITY_LABELS,
  BIRD_LABELS,
  LUNAR_PHASE_LABELS,
  WEEKDAY_LABELS,
} from '../i18n/labels';
import {
  calculateBirthDetails,
  RASI_LIST,
  type BirthCalculationResult,
} from '../services/birthCalculatorService';
import {
  COUNTRIES,
  INDIA_STATES,
  resolveLocationCoordinates,
} from '../services/indiaLocations';
import {
  saveBirthProfile,
  searchBirthProfiles,
  type BirthProfile,
} from '../services/birthProfileService';
import { CombinedLiveTimeline } from '../components/CombinedLiveTimeline';
import { SouthIndianChart } from '../components/SouthIndianChart';
import { BhavaDetailsSection } from '../components/BhavaDetailsSection';
import { SavedBirthProfilesPage } from './SavedBirthProfilesPage';
import { exportBirthJathagamPdf } from '../utils/birthJathagamPdf';
import type { Language } from '../types/panchapakshi';

interface BirthCalculatorPageProps {
  lang: Language;
}

export const BirthCalculatorPage: React.FC<BirthCalculatorPageProps> = ({ lang }) => {
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dob, setDob] = useState('1993-10-30');
  const [hour12, setHour12] = useState(2);
  const [minute, setMinute] = useState(53);
  const [hourInput, setHourInput] = useState('2');
  const [minuteInput, setMinuteInput] = useState('53');
  const [timeError, setTimeError] = useState<string | null>(null);
  const [ampm, setAmpm] = useState<'AM' | 'PM'>('AM');

  // Cascading location state (India default)
  const [country, setCountry] = useState('India');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [districtName, setDistrictName] = useState('Coimbatore');
  const [cityName, setCityName] = useState('Coimbatore');
  const [isManualCity, setIsManualCity] = useState(false);
  const [latitude, setLatitude] = useState(11.0168);
  const [longitude, setLongitude] = useState(76.9558);
  const [timezone, setTimezone] = useState('Asia/Kolkata');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BirthCalculationResult | null>(null);

  // Dedicated Saved Birth Profiles screen toggle
  const [showSavedProfiles, setShowSavedProfiles] = useState(false);

  const resetFormForNewProfile = () => {
    setActiveProfileId(null);
    setFullName('');
    setPhoneNumber('');
    setDob('1993-10-30');
    setHour12(2);
    setMinute(53);
    setHourInput('2');
    setMinuteInput('53');
    setAmpm('AM');
    setTimeError(null);
    setCountry('India');
    setStateName('Tamil Nadu');
    setDistrictName('Coimbatore');
    setCityName('Coimbatore');
    setIsManualCity(false);
    setLatitude(11.0168);
    setLongitude(76.9558);
    setTimezone('Asia/Kolkata');
    setSaveMessage(null);
    setResult(null);
    setError(null);
    setShowSavedProfiles(false);
  };

  const selectedStateObj = INDIA_STATES.find((s) => s.name === stateName);
  const availableDistricts = selectedStateObj?.districts ?? [];
  const selectedDistrictObj = availableDistricts.find((d) => d.name === districtName);
  const availableCities = selectedDistrictObj?.cities ?? [];

  const handleCountryChange = (newCountry: string) => {
    setCountry(newCountry);
    const c = COUNTRIES.find((item) => item.name === newCountry);
    if (c) {
      setTimezone(c.timezone);
    }
    if (newCountry === 'India') {
      const defState = INDIA_STATES[0];
      const defDist = defState.districts[0];
      const defCity = defDist.cities[0];
      setStateName(defState.name);
      setDistrictName(defDist.name);
      setCityName(defCity.name);
      setIsManualCity(false);
      setLatitude(defCity.latitude);
      setLongitude(defCity.longitude);
      setTimezone('Asia/Kolkata');
    } else {
      setStateName('');
      setDistrictName('');
      setCityName('');
      setIsManualCity(true);
    }
  };

  const handleStateChange = (newState: string) => {
    setStateName(newState);
    const st = INDIA_STATES.find((s) => s.name === newState);
    if (st && st.districts.length > 0) {
      const firstDist = st.districts[0];
      setDistrictName(firstDist.name);
      if (firstDist.cities.length > 0) {
        const firstCity = firstDist.cities[0];
        setCityName(firstCity.name);
        setIsManualCity(false);
        setLatitude(firstCity.latitude);
        setLongitude(firstCity.longitude);
      } else {
        setCityName('');
        setIsManualCity(true);
        setLatitude(firstDist.latitude);
        setLongitude(firstDist.longitude);
      }
      setTimezone('Asia/Kolkata');
    } else {
      setDistrictName('');
      setCityName('');
      setIsManualCity(true);
    }
  };

  const handleDistrictChange = (newDistrict: string) => {
    setDistrictName(newDistrict);
    const dist = availableDistricts.find((d) => d.name === newDistrict);
    if (dist) {
      if (dist.cities.length > 0) {
        const firstCity = dist.cities[0];
        setCityName(firstCity.name);
        setIsManualCity(false);
        setLatitude(firstCity.latitude);
        setLongitude(firstCity.longitude);
      } else {
        setCityName('');
        setIsManualCity(true);
        setLatitude(dist.latitude);
        setLongitude(dist.longitude);
      }
      setTimezone('Asia/Kolkata');
    }
  };

  const handleCitySelectChange = (val: string) => {
    if (val === '__manual__') {
      setIsManualCity(true);
      setCityName('');
      const coords = resolveLocationCoordinates(country, stateName, districtName, '');
      if (coords) {
        setLatitude(coords.latitude);
        setLongitude(coords.longitude);
        setTimezone(coords.timezone);
      }
    } else {
      setIsManualCity(false);
      setCityName(val);
      const coords = resolveLocationCoordinates(country, stateName, districtName, val);
      if (coords) {
        setLatitude(coords.latitude);
        setLongitude(coords.longitude);
        setTimezone(coords.timezone);
      }
    }
  };

  const validateTimeInputs = (hStr: string, mStr: string) => {
    const hTrim = hStr.trim();
    const mTrim = mStr.trim();
    const hNum = Number(hTrim);
    const mNum = Number(mTrim);
    const isHourValid = hTrim !== '' && /^\d{1,2}$/.test(hTrim) && hNum >= 1 && hNum <= 12;
    const isMinuteValid = mTrim !== '' && /^\d{1,2}$/.test(mTrim) && mNum >= 0 && mNum <= 59;

    if (!isHourValid || !isMinuteValid) {
      return {
        valid: false as const,
        message:
          lang === 'ta'
            ? 'சரியான பிறந்த நேரத்தை உள்ளிடவும் (மணி: 1–12, நிமிடம்: 00–59).'
            : 'Please enter a valid birth time (Hour: 1–12, Minute: 00–59).',
      };
    }

    return { valid: true as const, hour: hNum, minute: mNum };
  };

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(/\D/g, '').slice(0, 2);
    setHourInput(sanitized);
    if (timeError) setTimeError(null);
  };

  const handleHourBlur = () => {
    const trimmed = hourInput.trim();
    const num = Number(trimmed);
    if (trimmed !== '' && /^\d{1,2}$/.test(trimmed) && num >= 1 && num <= 12) {
      setHour12(num);
      const minTrim = minuteInput.trim();
      const minNum = Number(minTrim);
      if (minTrim !== '' && /^\d{1,2}$/.test(minTrim) && minNum >= 0 && minNum <= 59) {
        setTimeError(null);
      }
    } else {
      setTimeError(
        lang === 'ta'
          ? 'சரியான பிறந்த நேரத்தை உள்ளிடவும் (மணி: 1–12, நிமிடம்: 00–59).'
          : 'Please enter a valid birth time (Hour: 1–12, Minute: 00–59).'
      );
    }
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(/\D/g, '').slice(0, 2);
    setMinuteInput(sanitized);
    if (timeError) setTimeError(null);
  };

  const handleMinuteBlur = () => {
    const trimmed = minuteInput.trim();
    const num = Number(trimmed);
    if (trimmed !== '' && /^\d{1,2}$/.test(trimmed) && num >= 0 && num <= 59) {
      setMinute(num);
      setMinuteInput(trimmed.padStart(2, '0'));
      const hTrim = hourInput.trim();
      const hNum = Number(hTrim);
      if (hTrim !== '' && /^\d{1,2}$/.test(hTrim) && hNum >= 1 && hNum <= 12) {
        setTimeError(null);
      }
    } else {
      setTimeError(
        lang === 'ta'
          ? 'சரியான பிறந்த நேரத்தை உள்ளிடவும் (மணி: 1–12, நிமிடம்: 00–59).'
          : 'Please enter a valid birth time (Hour: 1–12, Minute: 00–59).'
      );
    }
  };

  const resolvedPlaceLabel =
    [cityName.trim(), districtName.trim(), stateName.trim()]
      .filter(Boolean)
      .join(', ') || country;

  const handleSaveProfile = async () => {
    if (saving) return;
    setSaveMessage(null);

    const timeVal = validateTimeInputs(hourInput, minuteInput);
    if (!timeVal.valid) {
      setTimeError(timeVal.message);
      setSaveMessage({ type: 'error', text: timeVal.message });
      return;
    }

    if (!fullName.trim()) {
      setSaveMessage({
        type: 'error',
        text: lang === 'ta' ? 'பெயரை உள்ளிடவும்.' : 'Please enter full name.',
      });
      return;
    }

    if (!phoneNumber.trim()) {
      setSaveMessage({
        type: 'error',
        text: lang === 'ta' ? 'தொலைபேசி எண்ணை உள்ளிடவும்.' : 'Please enter phone number.',
      });
      return;
    }

    if (!dob.trim() || !stateName.trim() || !districtName.trim() || !cityName.trim()) {
      setSaveMessage({
        type: 'error',
        text:
          lang === 'ta'
            ? 'பிறந்த தேதி மற்றும் பிறந்த இட விவரங்களை (மாநிலம், மாவட்டம், ஊர்) நிரப்பவும்.'
            : 'Please fill in date of birth and location (state, district, city).',
      });
      return;
    }

    setSaving(true);
    try {
      const saved = await saveBirthProfile(
        {
          full_name: fullName.trim(),
          phone_number: phoneNumber.trim(),
          date_of_birth: dob,
          birth_hour: timeVal.hour,
          birth_minute: timeVal.minute,
          birth_period: ampm,
          country,
          state: stateName.trim(),
          district: districtName.trim(),
          city: cityName.trim(),
          nearby_birth_place: '',
          latitude,
          longitude,
          timezone,
        },
        activeProfileId
      );
      setActiveProfileId(saved.id);
      setSaveMessage({
        type: 'success',
        text:
          lang === 'ta'
            ? activeProfileId
              ? 'பிறப்பு விவரங்கள் புதுப்பிக்கப்பட்டன.'
              : 'பிறப்பு விவரங்கள் சேமிக்கப்பட்டன.'
            : activeProfileId
              ? 'Birth profile updated successfully.'
              : 'Birth profile saved successfully.',
      });
    } catch (err) {
      setSaveMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : lang === 'ta'
              ? 'சேமிப்பதில் பிழை ஏற்பட்டது.'
              : 'Failed to save birth profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const loadProfileIntoForm = async (profile: BirthProfile, calculateNow: boolean) => {
    setActiveProfileId(profile.id);
    setFullName(profile.full_name);
    setPhoneNumber(profile.phone_number);
    setDob(profile.date_of_birth);
    setHour12(profile.birth_hour);
    setMinute(profile.birth_minute);
    setHourInput(String(profile.birth_hour));
    setMinuteInput(String(profile.birth_minute).padStart(2, '0'));
    setAmpm(profile.birth_period);
    setTimeError(null);

    setCountry(profile.country);
    setStateName(profile.state);
    setDistrictName(profile.district);
    setCityName(profile.city);

    const st = INDIA_STATES.find((s) => s.name === profile.state);
    const dist = st?.districts.find((d) => d.name === profile.district);
    const hasCityPreset = dist?.cities.some((c) => c.name === profile.city) ?? false;
    setIsManualCity(profile.country !== 'India' || !hasCityPreset);

    setLatitude(profile.latitude);
    setLongitude(profile.longitude);
    setTimezone(profile.timezone);
    setSaveMessage(null);

    if (calculateNow) {
      setLoading(true);
      setError(null);
      try {
        const placeLabel =
          [profile.city, profile.district, profile.state]
            .filter(Boolean)
            .join(', ') || profile.country;
        const res = await calculateBirthDetails({
          dob: profile.date_of_birth,
          hour12: profile.birth_hour,
          minute: profile.birth_minute,
          ampm: profile.birth_period,
          placeName: placeLabel,
          latitude: profile.latitude,
          longitude: profile.longitude,
          timezone: profile.timezone,
        });
        setResult(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Calculation failed');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateTimeInputs(hourInput, minuteInput);
    if (!validation.valid) {
      setTimeError(validation.message);
      return;
    }

    setTimeError(null);
    setHour12(validation.hour);
    setMinute(validation.minute);
    setLoading(true);
    setError(null);
    try {
      const res = await calculateBirthDetails({
        dob,
        hour12: validation.hour,
        minute: validation.minute,
        ampm,
        placeName: resolvedPlaceLabel,
        latitude,
        longitude,
        timezone,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed');
    } finally {
      setLoading(false);
    }
  };

  if (showSavedProfiles) {
    return (
      <SavedBirthProfilesPage
        lang={lang}
        onViewJathagam={(profile) => {
          setShowSavedProfiles(false);
          void loadProfileIntoForm(profile, true);
        }}
        onEditProfile={(profile) => {
          setShowSavedProfiles(false);
          void loadProfileIntoForm(profile, false);
        }}
        onNewProfile={resetFormForNewProfile}
        onBack={() => setShowSavedProfiles(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 px-1">
        <div>
          <h1 className="flex items-center gap-2 text-base font-bold text-amber-400">
            <Star className="h-4 w-4" />
            <span>{lang === 'ta' ? 'பிறப்பு ஜாதகம்' : 'Birth Calculator'}</span>
          </h1>
          <p className="text-[11px] text-slate-400">
            {lang === 'ta'
              ? 'பிறப்பு விவரங்கள் & பஞ்சபட்சி கணிப்பான் (Lahiri Sidereal)'
              : 'Birth Details & Panchapakshi Calculator (Lahiri Sidereal)'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowSavedProfiles(true)}
          className="shrink-0 rounded-xl border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20"
        >
          {lang === 'ta' ? 'சேமிக்கப்பட்ட விவரங்கள்' : 'Saved Profiles'}
        </button>
      </div>

      {/* Birth Details Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-amber-500/25 bg-[#0F172A] p-4 shadow-lg space-y-3"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">
              {lang === 'ta' ? 'பெயர்' : 'Name'}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={lang === 'ta' ? 'முழுப் பெயர்' : 'Full Name'}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">
              {lang === 'ta' ? 'தொலைபேசி எண்' : 'Phone Number'}
            </label>
            <input
              type="tel"
              inputMode="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder={lang === 'ta' ? 'எ.கா. 9876543210' : 'e.g. 9876543210'}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">
              {lang === 'ta' ? 'பிறந்த தேதி' : 'Date of Birth'}
            </label>
            <div className="relative">
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">
              {lang === 'ta' ? 'பிறந்த நேரம் (12 மணி)' : 'Time of Birth'}
            </label>
            <div className="flex gap-1">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={2}
                autoComplete="off"
                aria-label={lang === 'ta' ? 'மணி (1–12)' : 'Hour (1–12)'}
                value={hourInput}
                onChange={handleHourChange}
                onBlur={handleHourBlur}
                className="w-12 rounded-xl border border-slate-700 bg-slate-900 px-2 py-2 text-center text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
              />
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={2}
                autoComplete="off"
                aria-label={lang === 'ta' ? 'நிமிடம் (00–59)' : 'Minute (00–59)'}
                value={minuteInput}
                onChange={handleMinuteChange}
                onBlur={handleMinuteBlur}
                className="w-12 rounded-xl border border-slate-700 bg-slate-900 px-2 py-2 text-center text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
              />
              <select
                value={ampm}
                onChange={(e) => setAmpm(e.target.value as 'AM' | 'PM')}
                className="rounded-xl border border-slate-700 bg-slate-900 px-2 py-2 text-xs text-amber-300"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
            {timeError && (
              <p className="mt-1 text-[11px] text-rose-400" role="alert">
                {timeError}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            <span>{lang === 'ta' ? 'பிறந்த இடம்' : 'Birth Location'}</span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                {lang === 'ta' ? 'நாடு' : 'Country'}
              </label>
              <select
                value={country}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                {lang === 'ta' ? 'மாநிலம்' : 'State'}
              </label>
              {country === 'India' ? (
                <select
                  value={stateName}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                >
                  {INDIA_STATES.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.ta && lang === 'ta' ? `${s.ta} (${s.name})` : s.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder={lang === 'ta' ? 'மாநிலம்' : 'State / Province'}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                {lang === 'ta' ? 'மாவட்டம்' : 'District'}
              </label>
              {country === 'India' && availableDistricts.length > 0 ? (
                <select
                  value={districtName}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                >
                  {availableDistricts.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  placeholder={lang === 'ta' ? 'மாவட்டம்' : 'District'}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                {lang === 'ta' ? 'நகரம் / ஊர்' : 'City / Town / Village'}
              </label>
              {country === 'India' && availableCities.length > 0 && !isManualCity ? (
                <select
                  value={cityName}
                  onChange={(e) => handleCitySelectChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                >
                  {availableCities.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  <option value="__manual__">
                    {lang === 'ta' ? '+ பிற ஊர் (கைமுறையாக உள்ளிட)' : '+ Other / Manual Entry'}
                  </option>
                </select>
              ) : (
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={cityName}
                    onChange={(e) => setCityName(e.target.value)}
                    placeholder={lang === 'ta' ? 'ஊர் / கிராமம் பெயர்' : 'City / Village name'}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                  {country === 'India' && availableCities.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsManualCity(false);
                        const first = availableCities[0];
                        setCityName(first.name);
                        setLatitude(first.latitude);
                        setLongitude(first.longitude);
                      }}
                      className="shrink-0 rounded-xl border border-slate-700 bg-slate-800 px-2 text-[10px] text-amber-300 hover:bg-slate-700"
                    >
                      {lang === 'ta' ? 'பட்டியல்' : 'List'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div>
            <label className="mb-1 block text-slate-400">Lat</label>
            <input
              type="number"
              step="0.0001"
              value={latitude}
              onChange={(e) => setLatitude(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Lng</label>
            <input
              type="number"
              step="0.0001"
              value={longitude}
              onChange={(e) => setLongitude(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Timezone</label>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveProfile}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>
              {saving
                ? lang === 'ta'
                  ? 'சேமிக்கிறது...'
                  : 'Saving...'
                : lang === 'ta'
                  ? 'சேமிக்க'
                  : 'Save'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowSavedProfiles(true)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3 py-2.5 text-xs font-bold text-slate-100 hover:bg-slate-700"
          >
            <Eye className="h-4 w-4 text-amber-400" />
            <span>{lang === 'ta' ? 'விவரங்களைப் பார்க்க' : 'View Details'}</span>
          </button>
        </div>

        {saveMessage && (
          <p
            className={`text-xs ${
              saveMessage.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
            }`}
            role="status"
          >
            {saveMessage.text}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          <span>
            {loading
              ? lang === 'ta'
                ? 'கணிக்கிறது...'
                : 'Calculating...'
              : lang === 'ta'
                ? 'ஜாதகம் & பட்சி கணி'
                : 'Calculate Birth Details'}
          </span>
        </button>

        {error && <p className="text-xs text-rose-400">{error}</p>}
      </form>

      {/* Results Dashboard */}
      {result && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => exportBirthJathagamPdf(result, resolvedPlaceLabel)}
              className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>PDF ஆக சேமிக்கவும்</span>
            </button>
          </div>
          {/* A. Birth Astrology Details */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#0F172A] p-4 shadow-lg space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h2 className="text-xs font-bold text-amber-400">
                {lang === 'ta' ? 'பிறப்பு ஜாதக விவரங்கள்' : 'Birth Astrology Details'}
              </h2>
              <span className="flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-200">
                <Calendar className="h-3 w-3 text-amber-400" />
                {result.enteredDob.split('-').reverse().join('-')} | {result.enteredTime12h}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'நட்சத்திரம் & பாதம்' : 'Nakshatra & Padham'}
                </p>
                <p className="mt-0.5 font-bold text-amber-300">
                  {lang === 'ta' ? result.nakshatra.ta : result.nakshatra.en} ({result.padham})
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'ராசி' : 'Rasi (Moon Sign)'}
                </p>
                <p className="mt-0.5 font-bold text-emerald-300">
                  {lang === 'ta' ? result.rasi.ta : result.rasi.en}
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'லக்னம் (Lagnam / Ascendant)' : 'Lagna (Ascendant)'}
                </p>
                <p className="mt-0.5 font-bold text-amber-300">
                  {(() => {
                    const lagna = result.chartBodies.find((b) => b.isLagna);
                    const rasi = lagna ? RASI_LIST[lagna.d1Rasi] : null;
                    return rasi ? (lang === 'ta' ? rasi.ta : rasi.en) : '--';
                  })()}
                </p>
              </div>
            </div>

            <p className="font-mono text-[10px] text-slate-400">
              {lang === 'ta' ? 'சந்திரன் நிலை (Lahiri):' : 'Sidereal Moon:'}{' '}
              {result.siderealMoonLon.toFixed(4)}° (Ayanamsa: {result.ayanamsaDeg.toFixed(4)}°)
            </p>
          </section>

          {/* South Indian Jathaga Kattam (D1 / D9) */}
          <SouthIndianChart lang={lang} chartBodies={result.chartBodies} />

          {/* B. Birth Panchapakshi Details */}
          <section className="rounded-2xl border border-amber-500/30 bg-[#0F172A] p-4 shadow-lg space-y-2.5">
            <h2 className="border-b border-slate-800 pb-2 text-xs font-bold text-amber-400">
              {lang === 'ta' ? 'பிறப்பு பஞ்சபட்சி விவரங்கள்' : 'Birth Panchapakshi Details'}
            </h2>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'பிறப்பு கிழமை & பிறை' : 'Weekday & Lunar Phase'}
                </p>
                <p className="mt-0.5 font-semibold text-slate-100">
                  {lang === 'ta'
                    ? `${WEEKDAY_LABELS[result.weekdayIndex].ta} • ${LUNAR_PHASE_LABELS[result.lunarPhase].ta}`
                    : `${WEEKDAY_LABELS[result.weekdayIndex].en} • ${LUNAR_PHASE_LABELS[result.lunarPhase].en}`}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  {lang === 'ta' ? 'பிறப்பு பட்சி & நிலை' : 'Birth Pakshi & Activity'}
                </p>
                <p className="mt-0.5 font-bold text-amber-300">
                  {lang === 'ta'
                    ? BIRD_LABELS[result.birthBird].ta
                    : BIRD_LABELS[result.birthBird].en}{' '}
                  •{' '}
                  {result.birthBirdActivity
                    ? lang === 'ta'
                      ? ACTIVITY_LABELS[result.birthBirdActivity].ta
                      : ACTIVITY_LABELS[result.birthBirdActivity].en
                    : '--'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-xs">
              <p className="text-[10px] text-slate-400">
                {lang === 'ta' ? 'அந்த நேர ஆட்சி / அதிகார பட்சி' : 'Ruling / Adhikara Pakshi'}
              </p>
              <p className="mt-0.5 font-semibold text-emerald-300">
                {result.adhikaraBirds.length > 0
                  ? result.adhikaraBirds
                    .map((b) => (lang === 'ta' ? BIRD_LABELS[b].ta : BIRD_LABELS[b].en))
                    .join(', ')
                  : lang === 'ta'
                    ? 'இல்லை'
                    : 'None'}
              </p>
            </div>
          </section>

          <BhavaDetailsSection result={result} lang={lang} />

          {/* C. Integrated Timeline Chart at Birth Time */}
          <CombinedLiveTimeline
            lang={lang}
            timezone={timezone}
            nowMs={result.birthUtc.getTime()}
            sunrise={result.sunrise}
            sunset={result.sunset}
            nextSunrise={result.nextSunrise}
            weekdayIndex={result.weekdayIndex}
            panchapakshiSlots={result.birthBirdSlots}
            horaSlots={result.horaSlots}
            gowriSlots={result.gowriSlots}
          />
        </div>
      )}
    </div>
  );
};
