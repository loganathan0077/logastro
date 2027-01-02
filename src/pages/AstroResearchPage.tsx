import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Database,
  FileSearch,
  GitCompare,
  History,
  LayoutDashboard,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import {
  fetchComparisons,
  fetchHouseResearchForCase,
  fetchResearchCases,
  fetchResearchHistory,
  fetchTraditionalRules,
  isCurrentUserAdmin,
  validateChartPlacements,
  type AstroHouseResearch,
  type AstroPredictionComparison,
  type AstroResearchCase,
  type AstroResearchHistoryItem,
  type AstroTraditionalRule,
  type ChartValidationResult,
} from '../services/astroResearchService';
import type { Language } from '../types/panchapakshi';

type ResearchTab =
  | 'dashboard'
  | 'records'
  | 'bhavas'
  | 'rules'
  | 'comparisons'
  | 'analytics'
  | 'history';

interface AstroResearchPageProps {
  lang: Language;
}

export const AstroResearchPage: React.FC<AstroResearchPageProps> = ({ lang }) => {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<ResearchTab>('dashboard');
  const [cases, setCases] = useState<AstroResearchCase[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [houses, setHouses] = useState<AstroHouseResearch[]>([]);
  const [rules, setRules] = useState<AstroTraditionalRule[]>([]);
  const [comparisons, setComparisons] = useState<AstroPredictionComparison[]>([]);
  const [history, setHistory] = useState<AstroResearchHistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [validationResult, setValidationResult] = useState<ChartValidationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const admin = await isCurrentUserAdmin();
      setIsAdmin(admin);
      if (!admin) return;
      try {
        const [c, r, cmp, h] = await Promise.all([
          fetchResearchCases(),
          fetchTraditionalRules(),
          fetchComparisons(),
          fetchResearchHistory(),
        ]);
        setCases(c);
        setRules(r);
        setComparisons(cmp);
        setHistory(h);
        if (c.length > 0) {
          setSelectedCaseId(c[0].id);
          const hRes = await fetchHouseResearchForCase(c[0].id);
          setHouses(hRes);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load research data');
      }
    })();
  }, []);

  const runInitialCaseValidation = async () => {
    const res = await validateChartPlacements(
      {
        dob: '1993-10-30',
        hour12: 1,
        minute: 47,
        ampm: 'AM',
        placeName: 'Coimbatore',
        latitude: 11.0168,
        longitude: 76.9558,
        timezone: 'Asia/Kolkata',
      },
      {
        Lagna: 'Simmam',
        Sun: 'Thulaam',
        Mars: 'Viruchigam',
        Mercury: 'Viruchigam',
        Jupiter: 'Thulaam',
        Venus: 'Kanni',
      },
      {
        Lagna: 'Simmam',
        Jupiter: 'Thulaam',
        Mars: 'Mithunam',
        Mercury: 'Mithunam',
        Saturn: 'Kanni',
        Ketu: 'Kanni',
      },
    );
    setValidationResult(res);
  };

  if (isAdmin === null) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 text-center text-xs text-slate-400">
        {lang === 'ta' ? 'அனுமதி சரிபார்க்கப்படுகிறது...' : 'Verifying administrator access...'}
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 text-center space-y-2">
        <ShieldAlert className="mx-auto h-6 w-6 text-rose-400" />
        <h2 className="text-sm font-bold text-rose-300">
          {lang === 'ta' ? 'நிர்வாகி அனுமதி தேவை' : 'Administrator Access Required'}
        </h2>
        <p className="text-xs text-slate-400">
          {lang === 'ta'
            ? 'ASTRO RESEARCH ENGINE தொகுதியை அங்கீகரிக்கப்பட்ட நிர்வாகிகள் மட்டுமே அணுக முடியும்.'
            : 'Only authorized administrators (app_metadata.role = admin) can access the Astro Research Engine.'}
        </p>
      </div>
    );
  }

  const subTabs: Array<{ id: ResearchTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'Research Dashboard', icon: LayoutDashboard },
    { id: 'records', label: 'Horoscope Records', icon: Database },
    { id: 'bhavas', label: '12 Bhava Research', icon: Layers },
    { id: 'rules', label: 'Traditional Rules', icon: BookOpen },
    { id: 'comparisons', label: 'Prediction vs Actual', icon: GitCompare },
    { id: 'analytics', label: 'Research Analytics', icon: BarChart3 },
    { id: 'history', label: 'Research History', icon: History },
  ];

  const completedHouses = houses.filter((h) => h.research_status === 'completed').length;
  const pendingHouses = 12 - completedHouses;
  const countByStatus = (s: string) => comparisons.filter((c) => c.comparison_status === s).length;

  return (
    <div className="space-y-4">
      <div className="px-1">
        <h1 className="text-base font-bold text-amber-400">ASTRO RESEARCH ENGINE</h1>
        <p className="text-[11px] text-slate-400">
          Admin-only empirical Bhava & divisional chart research module
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = activeSubTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveSubTab(t.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-slate-800 bg-[#0F172A] text-slate-300 hover:border-amber-500/40'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {activeSubTab === 'dashboard' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-3">
              <p className="text-[10px] text-slate-400">Horoscopes Studied</p>
              <p className="text-lg font-bold text-amber-400">{cases.length}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-3">
              <p className="text-[10px] text-slate-400">Completed Houses</p>
              <p className="text-lg font-bold text-emerald-400">{completedHouses}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-3">
              <p className="text-[10px] text-slate-400">Pending Houses</p>
              <p className="text-lg font-bold text-slate-200">{pendingHouses}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-3">
              <p className="text-[10px] text-slate-400">Correct / Partial / Incorrect / Unverified</p>
              <p className="text-xs font-bold text-amber-300">
                {countByStatus('Correct')} / {countByStatus('Partially Aligned')} /{' '}
                {countByStatus('Incorrect')} / {countByStatus('Unverified')}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/25 bg-[#0F172A] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-amber-300">
                12 Bhava Overview {selectedCaseId ? '' : '(No case loaded yet)'}
              </h2>
              <button
                type="button"
                onClick={() => void runInitialCaseValidation()}
                className="flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/30"
              >
                <FileSearch className="h-3.5 w-3.5" />
                <span>Validate Initial 3rd-House Case (30-10-1993)</span>
              </button>
            </div>

            {validationResult && (
              <div className="rounded-xl border border-slate-700 bg-slate-900 p-3 text-[11px] space-y-1">
                <p className="font-semibold text-amber-300">
                  D1: {validationResult.d1Status} • D3: {validationResult.d3Status}
                </p>
                {validationResult.mismatches.length > 0 ? (
                  <ul className="list-disc pl-4 text-rose-300">
                    {validationResult.mismatches.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> All supplied D1 & D3 placements match calculated chart.
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => {
                const h = houses.find((item) => item.house_number === num);
                const status = h?.research_status ?? 'pending';
                return (
                  <div
                    key={num}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-2 text-center"
                  >
                    <p className="text-xs font-bold text-amber-300">Bhava {num}</p>
                    <p className="text-[10px] text-slate-400">{status}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeSubTab !== 'dashboard' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-4 space-y-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search records, rules, or history..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          />
          <p className="text-xs text-slate-400">
            Showing {activeSubTab} view • {cases.length} cases • {rules.length} rules •{' '}
            {comparisons.length} comparisons • {history.length} history entries.
          </p>
        </div>
      )}
    </div>
  );
};
