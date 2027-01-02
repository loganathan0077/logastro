import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronUp,
  Edit3,
  LogIn,
  MapPin,
  Phone,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  deleteBirthProfile,
  searchBirthProfiles,
  type BirthProfile,
} from '../services/birthProfileService';
import type { Language } from '../types/panchapakshi';

interface SavedBirthProfilesPageProps {
  lang: Language;
  onViewJathagam: (profile: BirthProfile) => void;
  onEditProfile: (profile: BirthProfile) => void;
  onNewProfile: () => void;
  onBack: () => void;
}

export const SavedBirthProfilesPage: React.FC<SavedBirthProfilesPageProps> = ({
  lang,
  onViewJathagam,
  onEditProfile,
  onNewProfile,
  onBack,
}) => {
  const [profiles, setProfiles] = useState<BirthProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchName, setSearchName] = useState('');
  const [searchDob, setSearchDob] = useState('');
  const [searchPhone, setSearchPhone] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [needsAuth, setNeedsAuth] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfiles = async (filters?: { name?: string; dob?: string; phone?: string }) => {
    setLoading(true);
    setError(null);
    setNeedsAuth(false);
    try {
      const rows = await searchBirthProfiles(filters ?? {});
      setProfiles(rows);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('authentication required')) {
        setNeedsAuth(true);
      } else {
        setError(
          msg ||
            (lang === 'ta'
              ? 'சேமித்த விவரங்களை ஏற்றுவதில் பிழை.'
              : 'Failed to load saved birth profiles.')
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: authEmail.trim(),
        password: authPassword,
      });
      if (signInErr) {
        setAuthError(signInErr.message);
      } else {
        setNeedsAuth(false);
        void loadProfiles();
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteBirthProfile(id);
      setProfiles((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === 'ta'
            ? 'நீக்குவதில் பிழை ஏற்பட்டது.'
            : 'Failed to delete profile.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    void loadProfiles();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void loadProfiles({
      name: searchName,
      dob: searchDob,
      phone: searchPhone,
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:border-amber-400 hover:text-amber-300"
            aria-label={lang === 'ta' ? 'பின்செல்' : 'Back'}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-base font-bold text-amber-400">
              {lang === 'ta' ? 'சேமிக்கப்பட்ட விவரங்கள்' : 'Saved Birth Profiles'}
            </h1>
            <p className="text-[11px] text-slate-400">
              {lang === 'ta'
                ? 'ஜாதகம் → சேமிக்கப்பட்ட விவரங்கள்'
                : 'Jathagam → Saved Birth Profiles'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNewProfile}
          className="flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === 'ta' ? 'புதிய பிறப்பு விவரம்' : 'New Profile'}</span>
        </button>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-amber-500/25 bg-[#0F172A] p-3 shadow-lg space-y-2"
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            placeholder={lang === 'ta' ? 'பெயர்' : 'Name'}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          />
          <input
            type="date"
            value={searchDob}
            onChange={(e) => setSearchDob(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          />
          <input
            type="tel"
            inputMode="tel"
            value={searchPhone}
            onChange={(e) => setSearchPhone(e.target.value)}
            placeholder={lang === 'ta' ? 'தொலைபேசி எண்' : 'Phone Number'}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/25 disabled:opacity-50"
        >
          <Search className="h-3.5 w-3.5" />
          <span>
            {loading
              ? lang === 'ta'
                ? 'தேடுகிறது...'
                : 'Searching...'
              : lang === 'ta'
                ? 'தேடு'
                : 'Search'}
          </span>
        </button>
      </form>

      {needsAuth && (
        <form
          onSubmit={handleLogin}
          className="rounded-2xl border border-amber-500/30 bg-[#0F172A] p-4 shadow-lg space-y-3"
        >
          <p className="text-xs font-semibold text-amber-300">
            {lang === 'ta'
              ? 'சேமித்த பிறப்பு விவரங்களைப் பார்க்க உள்நுழையவும்.'
              : 'Please sign in to view your saved birth profiles.'}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder={lang === 'ta' ? 'மின்னஞ்சல்' : 'Email'}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            />
            <input
              type="password"
              required
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder={lang === 'ta' ? 'கடவுச்சொல்' : 'Password'}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            />
          </div>
          {authError && <p className="text-xs text-rose-400">{authError}</p>}
          <button
            type="submit"
            disabled={authLoading}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>
              {authLoading
                ? lang === 'ta'
                  ? 'உள்நுழைகிறது...'
                  : 'Signing in...'
                : lang === 'ta'
                  ? 'உள்நுழையவும்'
                  : 'Sign In'}
            </span>
          </button>
        </form>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Profiles List */}
      <div className="space-y-3">
        {!loading && !error && !needsAuth && profiles.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 text-center text-xs text-slate-400">
            {lang === 'ta'
              ? 'சேமிக்கப்பட்ட பிறப்பு விவரங்கள் எதுவும் இல்லை.'
              : 'No saved birth profiles found.'}
          </div>
        )}

        {profiles.map((profile) => {
          const isExpanded = expandedId === profile.id;
          const timeStr = `${profile.birth_hour}:${String(profile.birth_minute).padStart(2, '0')} ${profile.birth_period}`;
          const locationSummary = [profile.city, profile.district, profile.state]
            .filter(Boolean)
            .join(', ');

          return (
            <div
              key={profile.id}
              className="rounded-2xl border border-amber-500/20 bg-[#0F172A] p-3.5 shadow-md space-y-2.5"
            >
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : profile.id)}
                className="flex w-full items-start justify-between gap-2 text-left"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300">
                    <User className="h-3.5 w-3.5 text-amber-400" />
                    <span>{profile.full_name}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-amber-400/80" />
                      {profile.date_of_birth} • {timeStr}
                    </span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <MapPin className="h-3 w-3 text-amber-400/80" />
                      {locationSummary}
                    </span>
                  </div>
                </div>
                <span className="mt-1 text-slate-400">
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </span>
              </button>

              {isExpanded && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-[11px] text-slate-300 space-y-1">
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-amber-400" />
                    <span>{profile.phone_number}</span>
                  </p>
                  <p>
                    <span className="text-slate-400">
                      {lang === 'ta' ? 'நாடு / மாநிலம் / மாவட்டம்: ' : 'Location: '}
                    </span>
                    {[profile.country, profile.state, profile.district, profile.city]
                      .filter(Boolean)
                      .join(' → ')}
                  </p>
                  {profile.nearby_birth_place && (
                    <p>
                      <span className="text-slate-400">
                        {lang === 'ta' ? 'அருகிலுள்ள இடம்: ' : 'Nearby: '}
                      </span>
                      {profile.nearby_birth_place}
                    </p>
                  )}
                  <p className="text-[10px] text-slate-400">
                    Lat: {profile.latitude.toFixed(4)}, Lng: {profile.longitude.toFixed(4)} •{' '}
                    {profile.timezone}
                  </p>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onViewJathagam(profile)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{lang === 'ta' ? 'ஜாதகம் பார்க்க' : 'View Jathagam'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditProfile(profile)}
                  className="flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{lang === 'ta' ? 'திருத்து' : 'Edit'}</span>
                </button>
                {confirmDeleteId === profile.id ? (
                  <button
                    type="button"
                    disabled={deletingId === profile.id}
                    onClick={() => void handleDelete(profile.id)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{lang === 'ta' ? 'உறுதி?' : 'Confirm'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(profile.id)}
                    className="flex items-center justify-center rounded-xl border border-rose-500/30 bg-rose-950/30 px-2.5 py-2 text-xs text-rose-300 hover:bg-rose-950/60"
                    aria-label={lang === 'ta' ? 'நீக்கு' : 'Delete'}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
