import React, { useEffect, useState } from 'react';
import { Lock, LogOut, Plus, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Language } from '../types/panchapakshi';
import {
  deactivateMuhurthamEvent,
  fetchAllMuhurthamEvents,
  upsertMuhurthamEvent,
  type MuhurthamAdminRecord,
} from '../services/calendarEventsService';
import {
  generateMuhurthamCandidates,
  type MuhurthamCandidate,
} from '../services/muhurthamEngine';
import {
  compareCandidateWithReference,
  fetchSavedMuhurthamReferences,
  parseMuhurthamReferenceCsv,
  saveMuhurthamReferences,
  type MuhurthamReferenceRecord,
} from '../services/muhurthamValidationService';

interface MuhurthamAdminPanelProps {
  lang: Language;
}

const EMPTY_FORM: MuhurthamAdminRecord = {
  event_date: '',
  title_ta: 'சுப முகூர்த்தம்',
  title_en: 'Subha Muhurtham',
  description_ta: '',
  description_en: '',
  source_name: '',
  is_active: true,
};

export const MuhurthamAdminPanel: React.FC<MuhurthamAdminPanelProps> = ({ lang }) => {
  const [isAuthed, setIsAuthed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [records, setRecords] = useState<MuhurthamAdminRecord[]>([]);
  const [form, setForm] = useState<MuhurthamAdminRecord>(EMPTY_FORM);
  const [genYear, setGenYear] = useState<number>(2027);
  const [candidates, setCandidates] = useState<MuhurthamCandidate[]>([]);
  const [refCsv, setRefCsv] = useState('');
  const [refRecords, setRefRecords] = useState<MuhurthamReferenceRecord[]>([]);
  const [csvNotice, setCsvNotice] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadRecords = async () => {
    try {
      const [rows, refs] = await Promise.all([
        fetchAllMuhurthamEvents(),
        fetchSavedMuhurthamReferences().catch(() => []),
      ]);
      setRecords(rows);
      setRefRecords(refs);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load Muhurtham records');
    }
  };

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const authed = Boolean(data.session);
      setIsAuthed(authed);
      if (authed) loadRecords();
    });
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErrorMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setIsAuthed(true);
    setPassword('');
    loadRecords();
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setIsAuthed(false);
    setRecords([]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (!form.event_date || !form.source_name.trim()) {
      setErrorMsg(lang === 'ta' ? 'தேதி மற்றும் ஆதாரம் அவசியம்' : 'Date and source are required');
      return;
    }
    const ok = window.confirm(
      lang === 'ta'
        ? `${form.event_date} முகூர்த்த நாளை சேமிக்கவா?`
        : `Save Muhurtham event for ${form.event_date}?`,
    );
    if (!ok) return;

    try {
      await upsertMuhurthamEvent(form);
      setForm(EMPTY_FORM);
      setStatusMsg(lang === 'ta' ? 'சேமிக்கப்பட்டது' : 'Saved successfully');
      await loadRecords();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleDeactivate = async (id: string, dateStr: string) => {
    const ok = window.confirm(
      lang === 'ta'
        ? `${dateStr} முகூர்த்த நாளை முடக்கவா?`
        : `Deactivate Muhurtham event on ${dateStr}?`,
    );
    if (!ok) return;
    try {
      await deactivateMuhurthamEvent(id);
      await loadRecords();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Deactivate failed');
    }
  };

  if (!isAuthed) {
    return (
      <form onSubmit={handleSignIn} className="mt-3 space-y-2 border-t border-slate-800 pt-3">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
          <Lock className="h-3.5 w-3.5 text-amber-400" />
          <span>{lang === 'ta' ? 'நிர்வாகி உள்நுழைவு' : 'Admin Sign-In'}</span>
        </div>
        {errorMsg && <p className="text-[11px] text-rose-400">{errorMsg}</p>}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Admin email"
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
          required
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-amber-500/20 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/30"
        >
          {lang === 'ta' ? 'உள்நுழைக' : 'Sign In'}
        </button>
      </form>
    );
  }

  return (
    <div className="mt-3 space-y-3 border-t border-slate-800 pt-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          {lang === 'ta' ? 'முகூர்த்த நாட்கள் நிர்வாகம்' : 'Muhurtham Admin'}
        </span>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1 text-[10px] text-slate-300 hover:bg-slate-700"
        >
          <LogOut className="h-3 w-3" />
          {lang === 'ta' ? 'வெளியேறு' : 'Sign Out'}
        </button>
      </div>

      {errorMsg && <p className="text-[11px] text-rose-400">{errorMsg}</p>}
      {statusMsg && <p className="text-[11px] text-emerald-400">{statusMsg}</p>}

      <form onSubmit={handleSave} className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            value={form.event_date}
            onChange={(e) => setForm({ ...form, event_date: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-200"
            required
          />
          <input
            type="text"
            value={form.source_name}
            onChange={(e) => setForm({ ...form, source_name: e.target.value })}
            placeholder={lang === 'ta' ? 'ஆதாரம் (பஞ்சாங்கம்)' : 'Panchangam Source'}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-200"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={form.title_ta}
            onChange={(e) => setForm({ ...form, title_ta: e.target.value })}
            placeholder="Title (Tamil)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-200"
            required
          />
          <input
            type="text"
            value={form.title_en}
            onChange={(e) => setForm({ ...form, title_en: e.target.value })}
            placeholder="Title (English)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-200"
            required
          />
        </div>
        <input
          type="text"
          value={form.description_ta}
          onChange={(e) => setForm({ ...form, description_ta: e.target.value })}
          placeholder={lang === 'ta' ? 'விளக்கம் / நேரம் (தமிழ்)' : 'Description / Timing (TA)'}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-200"
        />
        <input
          type="text"
          value={form.description_en}
          onChange={(e) => setForm({ ...form, description_en: e.target.value })}
          placeholder="Description / Timing (EN)"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-200"
        />
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-green-600/80 py-1.5 font-semibold text-white hover:bg-green-600"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{form.id ? (lang === 'ta' ? 'புதுப்பி' : 'Update') : lang === 'ta' ? 'சேர்க்கவும்' : 'Add Muhurtham'}</span>
        </button>
      </form>

      <div className="space-y-1.5 max-h-48 overflow-y-auto">
        {records.map((rec) => (
          <div
            key={rec.id}
            className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-1.5 text-[11px]"
          >
            <div>
              <p className="font-semibold text-slate-200">
                {rec.event_date} • {rec.title_ta}
              </p>
              <p className="text-[10px] text-slate-400">
                {rec.source_name} • {rec.is_active ? 'Active' : 'Inactive'}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setForm(rec)}
                className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-amber-300"
              >
                Edit
              </button>
              {rec.is_active && rec.id && (
                <button
                  type="button"
                  onClick={() => handleDeactivate(rec.id!, rec.event_date)}
                  className="rounded bg-rose-950/60 px-2 py-0.5 text-[10px] text-rose-300"
                >
                  Off
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Annual Candidate Generator */}
      <div className="space-y-2 border-t border-slate-800 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-amber-300">
            {lang === 'ta' ? 'ஆண்டு முகூர்த்த கணிப்பு' : 'Annual Candidate Generator'}
          </span>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              value={genYear}
              onChange={(e) => setGenYear(Number(e.target.value))}
              className="w-20 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-slate-200"
            />
            <button
              type="button"
              onClick={() => setCandidates(generateMuhurthamCandidates(genYear))}
              className="rounded-lg bg-amber-500/20 px-2.5 py-1 font-semibold text-amber-300 hover:bg-amber-500/30"
            >
              {lang === 'ta' ? 'கணி' : 'Generate'}
            </button>
          </div>
        </div>

        {candidates.length > 0 && (
          <div className="max-h-44 space-y-1.5 overflow-y-auto">
            {candidates.slice(0, 30).map((c) => {
              const alreadySaved = records.some((r) => r.event_date === c.eventDate);
              return (
                <div
                  key={c.eventDate}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-1.5 text-[11px]"
                >
                  <div>
                    <p className="font-semibold text-slate-200">
                      {c.eventDate} • {c.tamilDate.tamilMonth} {c.tamilDate.tamilDay}
                    </p>
                    <p className="text-[10px] text-slate-400">{c.reasons[0]}</p>
                  </div>
                  <button
                    type="button"
                    disabled={alreadySaved}
                    onClick={() =>
                      setForm({
                        event_date: c.eventDate,
                        title_ta: 'சுப முகூர்த்தம்',
                        title_en: 'Subha Muhurtham',
                        description_ta: `${c.tamilDate.tamilMonth} ${c.tamilDate.tamilDay}`,
                        description_en: `${c.tamilDate.tamilMonth} ${c.tamilDate.tamilDay}`,
                        source_name: 'Maha Calendar / Panchangam Verified',
                        is_active: true,
                      })
                    }
                    className="rounded bg-green-600/80 px-2 py-0.5 text-[10px] font-semibold text-white disabled:opacity-40"
                  >
                    {alreadySaved ? 'Saved' : 'Verify'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reference CSV Import & Comparison */}
      <div className="space-y-2 border-t border-slate-800 pt-3">
        <p className="font-semibold text-amber-300">
          {lang === 'ta' ? 'பஞ்சாங்க ஒப்பீடு (CSV)' : 'Reference Validation (CSV)'}
        </p>
        <textarea
          rows={2}
          value={refCsv}
          onChange={(e) => setRefCsv(e.target.value)}
          placeholder="event_date,tithi,nakshatra,yoga,karana,is_muhurtham,source_name"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-[11px] text-slate-200"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={async () => {
              const res = parseMuhurthamReferenceCsv(refCsv);
              setCsvNotice(
                `Parsed: ${res.records.length} | Duplicates: ${res.duplicates.length} | Errors: ${res.errors.length}`,
              );
              if (res.records.length > 0) {
                try {
                  await saveMuhurthamReferences(res.records);
                  const saved = await fetchSavedMuhurthamReferences();
                  setRefRecords(saved);
                } catch (err) {
                  setErrorMsg(err instanceof Error ? err.message : 'Failed to save references');
                }
              }
            }}
            className="rounded-lg bg-slate-800 px-3 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
          >
            {lang === 'ta' ? 'CSV சேமி & சரிபார்' : 'Save CSV & Compare'}
          </button>
        </div>
        {csvNotice && <p className="text-[10px] text-slate-400">{csvNotice}</p>}
        {refRecords.length > 0 && candidates.length > 0 && (
          <div className="text-[10px] text-slate-300">
            {(() => {
              const refMap = new Map(refRecords.map((r) => [r.event_date, r]));
              const results = candidates.map((c) =>
                compareCandidateWithReference(c, refMap.get(c.eventDate)),
              );
              const matched = results.filter((r) => r.status === 'Match').length;
              const partial = results.filter((r) => r.status === 'Partial match').length;
              const mismatch = results.filter((r) => r.status === 'Mismatch').length;
              return `Match: ${matched} • Partial: ${partial} • Mismatch: ${mismatch}`;
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
