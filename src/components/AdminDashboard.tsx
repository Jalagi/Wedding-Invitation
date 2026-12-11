import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import type { LanguageCode, RsvpEntry, WeddingData, WeddingEvent } from '../types/wedding';
import { SAMPLE_WEDDING_DATA, UPLOADED_CARD_WEDDING_DATA } from '../data/weddingData';
import {
  checkAdminSession,
  loadRsvps,
  loginAdmin,
  logoutAdmin,
  saveWeddingData,
} from '../services/storageService';
import { isSafeHttpUrl } from '../utils/security';
import { WeddingCardUploader } from './WeddingCardUploader';

interface AdminDashboardProps {
  data: WeddingData;
  language: LanguageCode;
  rsvps: RsvpEntry[];
  onDataUpdated: (updated: WeddingData) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onExitAdmin: () => void;
}

type AdminTab = 'details' | 'events' | 'family' | 'upload' | 'rsvps';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  data,
  language,
  rsvps,
  onDataUpdated,
  onLanguageChange,
  onExitAdmin,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [draft, setDraft] = useState<WeddingData>(data);
  const [activeTab, setActiveTab] = useState<AdminTab>('details');
  const [saveNotice, setSaveNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [rsvpList, setRsvpList] = useState<RsvpEntry[]>(rsvps);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [loadingRsvps, setLoadingRsvps] = useState(false);

  const refreshRsvps = useCallback(async () => {
    setLoadingRsvps(true);
    setRsvpError(null);
    try {
      const result = await loadRsvps();
      setRsvpList(result.rsvps);
      if (result.error) setRsvpError(result.error);
    } finally {
      setLoadingRsvps(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void checkAdminSession().then((session) => {
      if (!active) return;
      setCheckingSession(false);
      if (session.authenticated) {
        setIsAuthenticated(true);
        setSignedInEmail(session.email || null);
        void refreshRsvps();
      }
    });
    return () => {
      active = false;
    };
  }, [refreshRsvps]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await loginAdmin(emailInput.trim(), passwordInput);
      if (!res.ok) {
        setAuthError(res.error || 'Authentication failed.');
      } else {
        setIsAuthenticated(true);
        setSignedInEmail(res.email || emailInput.trim());
        setPasswordInput('');
        void refreshRsvps();
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setIsAuthenticated(false);
    setSignedInEmail(null);
    setRsvpList([]);
  };

  const handleSave = async () => {
    if (draft.publicUrlOverride?.trim() && !isSafeHttpUrl(draft.publicUrlOverride)) {
      setSaveNotice({
        ok: false,
        text: 'Public Share URL must start with https:// (or http://localhost).',
      });
      return;
    }

    setSaving(true);
    setSaveNotice(null);
    try {
      const result = await saveWeddingData(draft);
      if (result.ok) {
        onDataUpdated(draft);
      }
      setSaveNotice({ ok: result.ok, text: result.message });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (preset: 'card' | 'sample') => {
    const fresh = preset === 'sample' ? SAMPLE_WEDDING_DATA : UPLOADED_CARD_WEDDING_DATA;
    setDraft(fresh);
    const result = await saveWeddingData(fresh);
    if (result.ok) {
      onDataUpdated(fresh);
      setSaveNotice({
        ok: true,
        text:
          preset === 'sample'
            ? 'Reset to sample preview dataset and saved to server.'
            : 'Reset to extracted Marathi card details (Sangita & Prathamesh) and saved to server.',
      });
    } else {
      setSaveNotice({ ok: false, text: result.message });
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wedding-data-${draft.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const updateEvent = (index: number, patch: Partial<WeddingEvent>) => {
    setDraft((prev) => {
      const nextEvents = [...prev.events];
      nextEvents[index] = { ...nextEvents[index], ...patch };
      return { ...prev, events: nextEvents };
    });
  };

  const addCustomEvent = () => {
    const newEv: WeddingEvent = {
      id: `ev-${Date.now()}`,
      type: 'custom',
      title: { en: 'New Ceremony', mr: 'नवीन कार्यक्रम', te: 'కొత్త వేడుక' },
      date: '',
      time: '',
      venue: draft.venue.name,
      address: draft.venue.address,
      description: { en: '', mr: '', te: '' },
      enabled: true,
    };
    setDraft((prev) => ({ ...prev, events: [...prev.events, newEv] }));
  };

  const removeEvent = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      events: prev.events.filter((_, i) => i !== index),
    }));
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#220407] text-[#F3DC8A] flex items-center justify-center p-4 font-royal text-sm">
        Verifying owner session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#220407] text-[#FDF8EE] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-[#3A070D] p-7 sm:p-9 royal-frame">
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 text-xs text-[#D4AF37] hover:underline mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Invitation
          </button>

          <div className="flex items-center gap-2.5 mb-2">
            <Lock className="w-5 h-5 text-[#D4AF37]" />
            <h1 className="font-display text-2xl text-gold-gradient">Wedding Invitation Manager</h1>
          </div>
          <p className="text-xs text-[#F6ECD9]/80 leading-relaxed">
            Server-authenticated owner portal for managing wedding details, card OCR uploads, and RSVPs.
          </p>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#240407] border border-[#D4AF37]/30 p-3 text-[11px] text-[#F6ECD9]/80">
            <ShieldAlert className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <span>
              Protected by server-side authentication and signed HttpOnly session cookies. Only the authorized owner account can modify wedding details or view guest RSVPs.
            </span>
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-4 text-sm">
            <div>
              <label className="block text-xs text-[#D4AF37] mb-1">Owner Email</label>
              <input
                type="email"
                required
                autoComplete="username"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full rounded-xl bg-[#1E0306] border border-[#D4AF37]/45 px-3.5 py-2.5 text-[#FDF8EE]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#D4AF37] mb-1">Password</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full rounded-xl bg-[#1E0306] border border-[#D4AF37]/45 px-3.5 py-2.5 text-[#FDF8EE]"
              />
            </div>

            {authError && <p className="text-xs text-red-300">{authError}</p>}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-gold-foil px-5 py-3 text-xs font-royal font-bold tracking-widest uppercase text-[#2B0609] hover:brightness-110 transition cursor-pointer disabled:opacity-60"
            >
              {authLoading ? 'Signing In...' : 'Sign In to Invitation Manager'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1E0306] text-[#FDF8EE] pb-16">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 border-b border-[#D4AF37]/40 bg-[#2B0609]/95 backdrop-blur-md px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 px-3 py-1.5 text-xs text-[#F3DC8A] hover:bg-[#4A0B11] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Website</span>
            </button>
            <h1 className="font-display text-lg sm:text-xl text-gold-gradient">
              Wedding Invitation Manager
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleReset('card')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 px-3 py-1.5 text-xs text-[#F6ECD9] hover:bg-white/5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Card Data</span>
            </button>
            <button
              type="button"
              onClick={() => void handleReset('sample')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 px-3 py-1.5 text-xs text-[#F6ECD9] hover:bg-white/5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Sample Data</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 px-3 py-1.5 text-xs text-[#F6ECD9] hover:bg-white/5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-1.5 rounded-full bg-gold-foil px-4 py-1.5 text-xs font-royal font-bold uppercase text-[#2B0609] hover:brightness-110 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              title={signedInEmail ? `Signed in as ${signedInEmail}` : 'Sign out'}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-400/40 px-3 py-1.5 text-xs text-red-200 hover:bg-red-950/50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {saveNotice && (
          <div
            className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs border ${
              saveNotice.ok
                ? 'bg-emerald-950/70 border-emerald-400/40 text-emerald-200'
                : 'bg-red-950/70 border-red-400/40 text-red-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{saveNotice.text}</span>
          </div>
        )}

        {draft.extractedUnclearNotes.length > 0 && (
          <div className="rounded-2xl bg-[#3A070D]/70 border border-[#D4AF37]/35 p-4 text-xs text-[#FDE68A]">
            <p className="font-semibold mb-1">Extraction Review Notes:</p>
            <ul className="list-disc pl-5 space-y-0.5 text-[#F6ECD9]/85">
              {draft.extractedUnclearNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#D4AF37]/25 pb-3">
          {[
            { id: 'details' as AdminTab, label: 'Couple & Venue', icon: Calendar },
            { id: 'events' as AdminTab, label: 'Event Timeline', icon: Calendar },
            { id: 'family' as AdminTab, label: 'Family, Languages & Theme', icon: Users },
            { id: 'upload' as AdminTab, label: 'Upload Card (OCR)', icon: Upload },
            { id: 'rsvps' as AdminTab, label: `RSVPs (${rsvpList.length})`, icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-gold-foil text-[#2B0609] font-bold'
                    : 'bg-[#2B0609] text-[#F6ECD9]/80 border border-[#D4AF37]/30 hover:text-[#F3DC8A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Couple, Ceremony & Venue */}
        {activeTab === 'details' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="rounded-2xl bg-[#2B0609] border border-[#D4AF37]/35 p-5 space-y-3">
              <h2 className="font-display text-base text-[#F3DC8A]">Bride Details</h2>
              <label className="block">
                <span className="text-[#D4AF37]">Bride Name</span>
                <input
                  type="text"
                  value={draft.bride.name}
                  onChange={(e) =>
                    setDraft({ ...draft, bride: { ...draft.bride, name: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Qualification</span>
                <input
                  type="text"
                  value={draft.bride.qualification}
                  onChange={(e) =>
                    setDraft({ ...draft, bride: { ...draft.bride, qualification: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Bride Parents</span>
                <input
                  type="text"
                  value={draft.bride.parents}
                  onChange={(e) =>
                    setDraft({ ...draft, bride: { ...draft.bride, parents: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Residence</span>
                <input
                  type="text"
                  value={draft.bride.residence}
                  onChange={(e) =>
                    setDraft({ ...draft, bride: { ...draft.bride, residence: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
            </div>

            <div className="rounded-2xl bg-[#2B0609] border border-[#D4AF37]/35 p-5 space-y-3">
              <h2 className="font-display text-base text-[#F3DC8A]">Groom Details</h2>
              <label className="block">
                <span className="text-[#D4AF37]">Groom Name</span>
                <input
                  type="text"
                  value={draft.groom.name}
                  onChange={(e) =>
                    setDraft({ ...draft, groom: { ...draft.groom, name: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Qualification</span>
                <input
                  type="text"
                  value={draft.groom.qualification}
                  onChange={(e) =>
                    setDraft({ ...draft, groom: { ...draft.groom, qualification: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Groom Parents</span>
                <input
                  type="text"
                  value={draft.groom.parents}
                  onChange={(e) =>
                    setDraft({ ...draft, groom: { ...draft.groom, parents: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Residence</span>
                <input
                  type="text"
                  value={draft.groom.residence}
                  onChange={(e) =>
                    setDraft({ ...draft, groom: { ...draft.groom, residence: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
            </div>

            <div className="rounded-2xl bg-[#2B0609] border border-[#D4AF37]/35 p-5 space-y-3">
              <h2 className="font-display text-base text-[#F3DC8A]">Wedding Date &amp; Venue</h2>
              <label className="block">
                <span className="text-[#D4AF37]">Display Wedding Date</span>
                <input
                  type="text"
                  value={draft.ceremony.displayDate}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      ceremony: { ...draft.ceremony, displayDate: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Countdown ISO DateTime (IST)</span>
                <input
                  type="text"
                  value={draft.ceremony.isoDateTime}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      ceremony: { ...draft.ceremony, isoDateTime: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Muhurtham Time</span>
                <input
                  type="text"
                  value={draft.ceremony.muhurthamTime}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      ceremony: { ...draft.ceremony, muhurthamTime: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Venue Name</span>
                <input
                  type="text"
                  value={draft.venue.name}
                  onChange={(e) =>
                    setDraft({ ...draft, venue: { ...draft.venue, name: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Complete Venue Address</span>
                <textarea
                  rows={2}
                  value={draft.venue.address}
                  onChange={(e) =>
                    setDraft({ ...draft, venue: { ...draft.venue, address: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
            </div>

            <div className="rounded-2xl bg-[#2B0609] border border-[#D4AF37]/35 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base text-[#F3DC8A]">Optional Reception Details</h2>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.reception.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        reception: { ...draft.reception, enabled: e.target.checked },
                      })
                    }
                    className="accent-[#D4AF37]"
                  />
                  <span>Show Reception</span>
                </label>
              </div>
              <label className="block">
                <span className="text-[#D4AF37]">Reception Date</span>
                <input
                  type="text"
                  value={draft.reception.date}
                  onChange={(e) =>
                    setDraft({ ...draft, reception: { ...draft.reception, date: e.target.value } })
                  }
                  placeholder="e.g., 12 February 2027"
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Reception Time</span>
                <input
                  type="text"
                  value={draft.reception.time}
                  onChange={(e) =>
                    setDraft({ ...draft, reception: { ...draft.reception, time: e.target.value } })
                  }
                  placeholder="e.g., 7:00 PM onwards"
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Reception Venue &amp; Address</span>
                <textarea
                  rows={2}
                  value={draft.reception.venue}
                  onChange={(e) =>
                    setDraft({ ...draft, reception: { ...draft.reception, venue: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
              <label className="block">
                <span className="text-[#D4AF37]">Public Share URL Override (Optional)</span>
                <input
                  type="url"
                  value={draft.publicUrlOverride || ''}
                  onChange={(e) => setDraft({ ...draft, publicUrlOverride: e.target.value })}
                  placeholder="https://your-wedding-invitation.vercel.app"
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>
            </div>
          </div>
        )}

        {/* TAB 2: Events Timeline */}
        {activeTab === 'events' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#F6ECD9]/80">
                Only enabled events with a Date, Time, and Venue appear on the guest timeline.
              </p>
              <button
                type="button"
                onClick={addCustomEvent}
                className="inline-flex items-center gap-1.5 rounded-full bg-gold-foil px-4 py-1.5 text-xs font-bold text-[#2B0609] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Event
              </button>
            </div>

            {draft.events.map((ev, idx) => (
              <div
                key={ev.id}
                className="rounded-2xl bg-[#2B0609] border border-[#D4AF37]/35 p-4 space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 font-semibold text-[#F3DC8A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ev.enabled}
                      onChange={(e) => updateEvent(idx, { enabled: e.target.checked })}
                      className="accent-[#D4AF37]"
                    />
                    <span>Show Event: {ev.title.en || ev.type}</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => removeEvent(idx)}
                    className="inline-flex items-center gap-1 text-red-300 hover:text-red-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={ev.title[language]}
                    onChange={(e) =>
                      updateEvent(idx, { title: { ...ev.title, [language]: e.target.value } })
                    }
                    placeholder={`Event Name (${language.toUpperCase()})`}
                    className="rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                  />
                  <input
                    type="text"
                    value={ev.date}
                    onChange={(e) => updateEvent(idx, { date: e.target.value })}
                    placeholder="Date (e.g. Wednesday, 10 Feb 2027)"
                    className="rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                  />
                  <input
                    type="text"
                    value={ev.time}
                    onChange={(e) => updateEvent(idx, { time: e.target.value })}
                    placeholder="Time (e.g. 5:00 PM)"
                    className="rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={ev.venue}
                    onChange={(e) => updateEvent(idx, { venue: e.target.value })}
                    placeholder="Venue Name"
                    className="rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                  />
                  <input
                    type="text"
                    value={ev.description[language]}
                    onChange={(e) =>
                      updateEvent(idx, {
                        description: { ...ev.description, [language]: e.target.value },
                      })
                    }
                    placeholder={`Description (${language.toUpperCase()})`}
                    className="rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: Family, Languages & Theme */}
        {activeTab === 'family' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="rounded-2xl bg-[#2B0609] border border-[#D4AF37]/35 p-5 space-y-3">
              <h2 className="font-display text-base text-[#F3DC8A]">
                Custom Messages &amp; Default Language
              </h2>

              <label className="block">
                <span className="text-[#D4AF37]">Active Website Language</span>
                <select
                  value={language}
                  onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                >
                  <option value="en">English (Default)</option>
                  <option value="mr">Marathi (मराठी)</option>
                  <option value="te">Telugu (తెలుగు)</option>
                </select>
              </label>

              {(['en', 'mr', 'te'] as LanguageCode[]).map((langCode) => (
                <label key={langCode} className="block">
                  <span className="text-[#D4AF37]">
                    Poetic Invitation Message ({langCode.toUpperCase()})
                  </span>
                  <textarea
                    rows={3}
                    value={draft.poeticInvitation[langCode]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        poeticInvitation: {
                          ...draft.poeticInvitation,
                          [langCode]: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                  />
                </label>
              ))}
            </div>

            <div className="rounded-2xl bg-[#2B0609] border border-[#D4AF37]/35 p-5 space-y-3">
              <h2 className="font-display text-base text-[#F3DC8A]">
                Grandparents, Elders &amp; Theme
              </h2>

              <label className="block">
                <span className="text-[#D4AF37]">Bride-Side Grandparents</span>
                <input
                  type="text"
                  value={draft.grandparents.brideGrandparents}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      grandparents: { ...draft.grandparents, brideGrandparents: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>

              <label className="block">
                <span className="text-[#D4AF37]">Groom-Side Grandparents</span>
                <input
                  type="text"
                  value={draft.grandparents.groomGrandparents}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      grandparents: { ...draft.grandparents, groomGrandparents: e.target.value },
                    })
                  }
                  placeholder="Optional — leave blank if not provided"
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>

              <label className="block">
                <span className="text-[#D4AF37]">Elders / Aaple Vinit (comma separated)</span>
                <input
                  type="text"
                  value={draft.eldersAapleVinit.join(', ')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      eldersAapleVinit: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="mt-1 w-full rounded-xl bg-[#180204] border border-[#D4AF37]/35 px-3 py-2 text-[#FDF8EE]"
                />
              </label>

              <div className="pt-2 space-y-2 border-t border-[#D4AF37]/20">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.theme.enablePetals}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        theme: { ...draft.theme, enablePetals: e.target.checked },
                      })
                    }
                    className="accent-[#D4AF37]"
                  />
                  <span>Enable Floating Marigold &amp; Jasmine Petals</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Upload Replacement Card (OCR + Review) */}
        {activeTab === 'upload' && (
          <WeddingCardUploader
            currentData={draft}
            language={language}
            onApplyExtractedData={(updated) => setDraft(updated)}
          />
        )}

        {/* TAB 5: Guest RSVPs */}
        {activeTab === 'rsvps' && (
          <div className="rounded-2xl bg-[#2B0609] border border-[#D4AF37]/35 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg text-[#F3DC8A]">
                  Guest Attendance &amp; RSVPs ({rsvpList.length})
                </h2>
                <p className="text-xs text-[#F6ECD9]/80 mt-0.5">
                  Confirmed Attending Headcount:{' '}
                  <span className="font-semibold text-[#F3DC8A]">
                    {rsvpList
                      .filter((r) => r.status === 'attending')
                      .reduce((sum, r) => sum + r.attendees, 0)}{' '}
                    guests
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => void refreshRsvps()}
                disabled={loadingRsvps}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 px-3.5 py-1.5 text-xs text-[#F3DC8A] hover:bg-white/5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingRsvps ? 'animate-spin' : ''}`} />
                <span>{loadingRsvps ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>

            {rsvpError && (
              <div className="rounded-xl bg-amber-950/50 border border-amber-400/40 p-3 text-xs text-amber-200">
                {rsvpError}
              </div>
            )}

            {rsvpList.length === 0 ? (
              <p className="text-xs text-[#F6ECD9]/70">No RSVP submissions recorded yet.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {rsvpList.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1A0305] border border-[#D4AF37]/25 p-3"
                  >
                    <div>
                      <p className="font-semibold text-[#FDF8EE]">{item.guestName}</p>
                      {item.message && <p className="text-[#F6ECD9]/75 mt-0.5">{item.message}</p>}
                      <p className="text-[11px] text-[#F6ECD9]/50 mt-0.5">
                        {new Date(item.submittedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 font-medium ${
                          item.status === 'attending'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                            : 'bg-amber-950 text-amber-200 border border-amber-500/40'
                        }`}
                      >
                        {item.status === 'attending'
                          ? `Attending (${item.attendees})`
                          : 'Unable to Attend'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
