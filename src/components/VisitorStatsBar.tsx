import React, { useEffect, useRef, useState } from 'react';
import { Eye, Flame, KeyRound, LogIn, LogOut, ShieldCheck, Users, X } from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type { Car } from '../types/car';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';

export interface PublicVisitorSummary {
  totalUniqueVisitors: number;
  totalPageViews: number;
  todayUniqueVisitors: number;
  todayPageViews: number;
  todayDate: string;
  topComparisons: Array<{
    carASlug: string;
    carBSlug: string;
    count: number;
  }>;
}

interface AdminVisitorAnalytics extends PublicVisitorSummary {
  dailyHistory: Array<{
    date: string;
    uniqueVisitors: number;
    pageViews: number;
  }>;
}

export interface VisitorStatsBarProps {
  cars: Car[];
  carASlug: string;
  carBSlug: string;
  onSelectPair: (slugA: string, slugB: string) => void;
}

const VISITOR_STORAGE_KEY = 'otocetvel-visitor-id';
const ADMIN_SESSION_KEY = 'otocetvel-admin-key';

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `sess_${Date.now().toString(36)}`;
  }
}

function getSavedAdminKey(): string {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) || '';
  } catch {
    return '';
  }
}

function isFirebasePopupAuthorizedHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return (
    host.endsWith('.run.app') ||
    host.endsWith('.firebaseapp.com') ||
    host.endsWith('.web.app')
  );
}

function formatTrInt(value: number): string {
  return new Intl.NumberFormat('tr-TR').format(value);
}

function formatShortTrDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}.${parts[1]}`;
}

export const VisitorStatsBar: React.FC<VisitorStatsBarProps> = ({
  cars,
  carASlug,
  carBSlug,
  onSelectPair,
}) => {
  const [summary, setSummary] = useState<PublicVisitorSummary | null>(null);
  const [loadError, setLoadError] = useState<boolean>(false);

  // Admin analytics modal state (Admin Access Key or Firebase Auth on authorized hosts)
  const [user, setUser] = useState<User | null>(null);
  const [savedAdminKey, setSavedAdminKey] = useState<string>(getSavedAdminKey);
  const [adminKeyInput, setAdminKeyInput] = useState<string>('');
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [adminData, setAdminData] = useState<AdminVisitorAnalytics | null>(null);
  const [adminLoading, setAdminLoading] = useState<boolean>(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  const hasRecordedVisitRef = useRef<boolean>(false);
  const lastTrackedPairRef = useRef<string>([carASlug, carBSlug].sort().join('|'));

  const isAdminSignedIn = Boolean(savedAdminKey || user);
  const canUseFirebasePopup = isFirebasePopupAuthorizedHost();

  const findCarName = (slug: string) => {
    const car = cars.find((c) => c.slug === slug);
    return car ? `${car.brand} ${car.model}` : slug;
  };

  // Track Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Record visit once on mount and hydrate live counters
  useEffect(() => {
    if (hasRecordedVisitRef.current) return;
    hasRecordedVisitRef.current = true;

    const visitorId = getOrCreateVisitorId();
    fetch('/api/stats/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId, carA: carASlug, carB: carBSlug }),
    })
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('stats_unavailable');
        }
        return res.json() as Promise<PublicVisitorSummary>;
      })
      .then((data) => {
        setSummary(data);
        setLoadError(false);
      })
      .catch(() => {
        setLoadError(true);
      });
  }, [carASlug, carBSlug]);

  // Record subsequent comparison switches
  useEffect(() => {
    const pairKey = [carASlug, carBSlug].sort().join('|');
    if (pairKey === lastTrackedPairRef.current) return;
    lastTrackedPairRef.current = pairKey;

    fetch('/api/stats/comparison', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ carA: carASlug, carB: carBSlug }),
    })
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        return res.ok && contentType.includes('application/json')
          ? (res.json() as Promise<PublicVisitorSummary>)
          : null;
      })
      .then((data) => {
        if (data) setSummary(data);
      })
      .catch(() => {
        // Non-blocking background counter
      });
  }, [carASlug, carBSlug]);

  const loadAdminAnalyticsWithKey = async (key: string): Promise<boolean> => {
    setAdminLoading(true);
    setAdminError(null);
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { 'x-admin-key': key },
      });
      const payload = (await res.json()) as AdminVisitorAnalytics & { error?: string };
      if (!res.ok) {
        setAdminError(payload.error || 'Yönetici istatistikleri alınamadı.');
        setAdminData(null);
        if (res.status === 401) {
          setSavedAdminKey('');
          try {
            window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
          } catch {
            // Ignore storage errors
          }
        }
        return false;
      }
      setSavedAdminKey(key);
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, key);
      } catch {
        // Ignore storage errors
      }
      setAdminData(payload);
      return true;
    } catch {
      setAdminError('Yönetici raporu yüklenirken bir hata oluştu.');
      return false;
    } finally {
      setAdminLoading(false);
    }
  };

  const loadAdminAnalyticsWithFirebase = async () => {
    setAdminLoading(true);
    setAdminError(null);
    try {
      const res = await authFetch('/api/admin/stats');
      const payload = (await res.json()) as AdminVisitorAnalytics & { error?: string };
      if (!res.ok) {
        setAdminError(payload.error || 'Yönetici istatistikleri alınamadı.');
        setAdminData(null);
        return;
      }
      setAdminData(payload);
    } catch {
      setAdminError('Oturum doğrulanırken bir hata oluştu.');
    } finally {
      setAdminLoading(false);
    }
  };

  const handleOpenAdmin = async () => {
    setShowAdminModal(true);
    setAdminError(null);
    if (savedAdminKey) {
      await loadAdminAnalyticsWithKey(savedAdminKey);
    } else if (auth.currentUser) {
      await loadAdminAnalyticsWithFirebase();
    }
  };

  const handleAdminKeySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = adminKeyInput.trim();
    if (!trimmed) {
      setAdminError('Lütfen yönetici erişim anahtarını girin.');
      return;
    }
    const ok = await loadAdminAnalyticsWithKey(trimmed);
    if (ok) {
      setAdminKeyInput('');
    }
  };

  const handleGoogleLogin = async () => {
    setAdminError(null);
    setAdminLoading(true);
    try {
      await signInWithGoogle();
      await loadAdminAnalyticsWithFirebase();
    } catch {
      setAdminError('Google ile giriş iptal edildi veya tamamlanamadı.');
      setAdminLoading(false);
    }
  };

  const handleLogout = async () => {
    setSavedAdminKey('');
    setAdminKeyInput('');
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    if (auth.currentUser) {
      await logOut();
    }
    setAdminData(null);
    setAdminError(null);
  };

  const maxDailyViews = Math.max(
    1,
    ...(adminData?.dailyHistory.map((d) => d.pageViews) ?? [1])
  );

  // Hide the visitor ribbon cleanly when no analytics backend/database is configured
  if (loadError || !summary) {
    return null;
  }

  return (
    <>
      {/* Slim Swiss Bottom Visitor Ribbon */}
      <section
        aria-label="Ziyaretçi İstatistikleri"
        data-testid="visitor-stats-bar"
        className="border-t border-[#E4E7EC] pt-4 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5">
          <dl className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-1.5 text-xs">
            <div className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#0057FF] shrink-0" aria-hidden="true" />
              <dt className="text-[#717887]">Toplam Tekil</dt>
              <dd
                data-testid="stat-total-visitors"
                className="font-mono tabular-nums text-sm font-semibold text-[#0F1115]"
              >
                {formatTrInt(summary.totalUniqueVisitors)}
              </dd>
            </div>

            <span className="hidden sm:inline-block h-3.5 w-px bg-[#E4E7EC]" aria-hidden="true" />

            <div className="inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#FF4D00] shrink-0" aria-hidden="true" />
              <dt className="text-[#717887]">Bugün Tekil</dt>
              <dd
                data-testid="stat-today-visitors"
                className="font-mono tabular-nums text-sm font-semibold text-[#0F1115]"
              >
                {formatTrInt(summary.todayUniqueVisitors)}
              </dd>
            </div>

            <span className="hidden sm:inline-block h-3.5 w-px bg-[#E4E7EC]" aria-hidden="true" />

            <div className="inline-flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#717887] shrink-0" aria-hidden="true" />
              <dt className="text-[#717887]">Görüntüleme</dt>
              <dd
                data-testid="stat-total-views"
                className="font-mono tabular-nums text-sm font-semibold text-[#0F1115]"
              >
                {formatTrInt(summary.totalPageViews)}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleOpenAdmin}
            className="min-h-[34px] px-2.5 py-1 rounded-[4px] bg-white hover:bg-[#F5F6F8] border border-[#E4E7EC] hover:border-[#0F1115] text-xs font-medium text-[#525866] hover:text-[#0F1115] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#0057FF] shrink-0" aria-hidden="true" />
            <span>{isAdminSignedIn ? 'Yönetici Raporu' : 'Yönetici Girişi'}</span>
          </button>
        </div>

        {/* Slim Inline Popular Pairs Strip */}
        {summary.topComparisons.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-medium text-[#717887] mr-1">
              En Çok Kıyaslananlar:
            </span>
            {summary.topComparisons.map((pair) => (
              <button
                key={`${pair.carASlug}-${pair.carBSlug}`}
                type="button"
                onClick={() => onSelectPair(pair.carASlug, pair.carBSlug)}
                className="min-h-[28px] px-2 py-0.5 rounded-[4px] bg-[#F5F6F8] hover:bg-white border border-[#E4E7EC] hover:border-[#0057FF] text-[11px] text-[#525866] hover:text-[#0057FF] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span className="truncate max-w-[190px]">
                  {findCarName(pair.carASlug)} / {findCarName(pair.carBSlug)}
                </span>
                <span className="font-mono tabular-nums text-[10px] text-[#717887]">
                  {formatTrInt(pair.count)}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Protected Owner Analytics Modal */}
      {showAdminModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-analytics-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1115]/50 backdrop-blur-xs sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAdminModal(false);
          }}
        >
          <div className="w-full sm:max-w-xl rounded-t-xl sm:rounded-[8px] bg-white border border-[#D5DBE3] shadow-2xl overflow-hidden text-[#0F1115]">
            <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0057FF] shrink-0" aria-hidden="true" />
                <h3 id="admin-analytics-title" className="text-base font-bold text-[#0F1115]">
                  Yönetici Ziyaretçi Raporu
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminModal(false)}
                aria-label="Rapor penceresini kapat"
                className="min-h-[38px] min-w-[38px] rounded-[4px] flex items-center justify-center text-[#525866] hover:text-[#0F1115] hover:bg-[#F5F6F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {!isAdminSignedIn ? (
                <div className="space-y-4 py-2">
                  <p className="text-sm text-[#525866]">
                    Son 14 günlük tekil ziyaretçi ve sayfa görüntüleme raporunu açmak için yönetici
                    erişim anahtarınızı girin.
                  </p>

                  <form onSubmit={handleAdminKeySubmit} className="space-y-3">
                    <div className="relative">
                      <KeyRound
                        className="w-4 h-4 text-[#717887] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="password"
                        value={adminKeyInput}
                        onChange={(e) => setAdminKeyInput(e.target.value)}
                        placeholder="Yönetici erişim anahtarı"
                        aria-label="Yönetici erişim anahtarı"
                        autoComplete="current-password"
                        className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-[4px] bg-white border border-[#D5DBE3] focus:border-[#0057FF] focus:outline-none text-sm font-mono text-[#0F1115] placeholder:text-[#8E96A5]"
                      />
                    </div>

                    {adminError && (
                      <div
                        role="alert"
                        className="rounded-[4px] bg-[#DC2626]/10 border border-[#DC2626]/30 px-3.5 py-2.5 text-xs text-[#DC2626]"
                      >
                        {adminError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={adminLoading}
                      className="w-full min-h-[42px] px-5 py-2.5 rounded-[4px] bg-[#0F1115] hover:bg-[#232730] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{adminLoading ? 'Doğrulanıyor...' : 'Raporu Aç'}</span>
                    </button>
                  </form>

                  {canUseFirebasePopup && (
                    <div className="pt-2 border-t border-[#ECEFF3] text-center">
                      <button
                        type="button"
                        disabled={adminLoading}
                        onClick={handleGoogleLogin}
                        className="min-h-[38px] px-4 py-2 rounded-[4px] bg-[#F5F6F8] hover:bg-[#EAEDF2] border border-[#D5DBE3] text-xs font-medium text-[#0F1115] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Google ile Yönetici Girişi</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#525866] pb-2 border-b border-[#ECEFF3]">
                    <span className="truncate">
                      Oturum:{' '}
                      <strong className="text-[#0F1115]">
                        {user?.email || 'Yönetici (Erişim Anahtarı)'}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="min-h-[34px] px-2.5 py-1 rounded-[4px] bg-[#F5F6F8] hover:bg-[#EAEDF2] border border-[#D5DBE3] text-[#0F1115] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Çıkış Yap</span>
                    </button>
                  </div>

                  {adminLoading && (
                    <p className="text-xs text-[#717887] py-6 text-center">
                      Günlük ziyaretçi verileri yükleniyor...
                    </p>
                  )}

                  {adminError && (
                    <div
                      role="alert"
                      className="rounded-[4px] bg-[#DC2626]/10 border border-[#DC2626]/30 px-4 py-3 text-xs text-[#DC2626]"
                    >
                      {adminError}
                    </div>
                  )}

                  {adminData && !adminLoading && (
                    <div className="space-y-4">
                      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div className="rounded-[4px] bg-[#F5F6F8] border border-[#E4E7EC] p-3">
                          <dt className="text-[11px] text-[#717887]">Toplam Tekil</dt>
                          <dd className="mt-1 font-mono tabular-nums text-base font-bold text-[#0F1115]">
                            {formatTrInt(adminData.totalUniqueVisitors)}
                          </dd>
                        </div>
                        <div className="rounded-[4px] bg-[#F5F6F8] border border-[#E4E7EC] p-3">
                          <dt className="text-[11px] text-[#717887]">Toplam Gösterim</dt>
                          <dd className="mt-1 font-mono tabular-nums text-base font-bold text-[#0F1115]">
                            {formatTrInt(adminData.totalPageViews)}
                          </dd>
                        </div>
                        <div className="rounded-[4px] bg-[#F5F6F8] border border-[#E4E7EC] p-3">
                          <dt className="text-[11px] text-[#717887]">Bugün Tekil</dt>
                          <dd className="mt-1 font-mono tabular-nums text-base font-bold text-[#0057FF]">
                            {formatTrInt(adminData.todayUniqueVisitors)}
                          </dd>
                        </div>
                        <div className="rounded-[4px] bg-[#F5F6F8] border border-[#E4E7EC] p-3">
                          <dt className="text-[11px] text-[#717887]">Bugün Gösterim</dt>
                          <dd className="mt-1 font-mono tabular-nums text-base font-bold text-[#FF4D00]">
                            {formatTrInt(adminData.todayPageViews)}
                          </dd>
                        </div>
                      </dl>

                      {/* 14-day Daily Bar Breakdown */}
                      <div className="rounded-[4px] bg-[#F5F6F8] border border-[#E4E7EC] p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#0F1115]">Son 14 Günlük Trafik</span>
                          <span className="font-mono text-[11px] text-[#717887]">
                            Tekil / Gösterim
                          </span>
                        </div>

                        {adminData.dailyHistory.length === 0 ? (
                          <p className="text-xs text-[#717887] py-4 text-center">
                            Henüz günlük geçmiş kaydı oluşmadı.
                          </p>
                        ) : (
                          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                            {adminData.dailyHistory.map((day) => {
                              const pct = Math.max(
                                6,
                                Math.round((day.pageViews / maxDailyViews) * 100)
                              );
                              return (
                                <div
                                  key={day.date}
                                  className="grid grid-cols-12 items-center gap-2 text-xs"
                                >
                                  <span className="col-span-3 sm:col-span-2 font-mono tabular-nums text-[#525866]">
                                    {formatShortTrDate(day.date)}
                                  </span>
                                  <div className="col-span-6 sm:col-span-7 h-2 rounded-full bg-[#E4E7EC] overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[#0057FF]"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className="col-span-3 font-mono tabular-nums text-right text-[#0F1115]">
                                    {formatTrInt(day.uniqueVisitors)} /{' '}
                                    {formatTrInt(day.pageViews)}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
