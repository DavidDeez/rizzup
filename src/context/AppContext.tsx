import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  Achievement,
  AppData,
  Approach,
  ApproachOutcome,
  CelebrationPayload,
  Interaction,
  InteractionType,
  Person,
  PersonStatus,
  UserSettings,
} from '../types/models';
import {
  clearAppData,
  createInitialData,
  generateId,
  loadAppData,
  normalizeAppData,
  parseImportedJson,
  pickAvatarColor,
  saveAppData,
} from '../lib/storage';
import { apiFetchUserData, apiSaveUserData, getAuthToken } from '../lib/api';
import {
  isSupabaseConfigured,
  supabaseFetchData,
  supabaseGetSessionUser,
  supabaseSaveData,
} from '../lib/supabase';
import { getTodayKey, toLocalDateKey } from '../lib/dates';
import { computeStreakStats, getMilestoneTier, type StreakStats } from '../lib/streaks';
import { XP_VALUES, computeXpStats, hasContactBonus, type XpStats } from '../lib/xp';
import { computeAchievements } from '../lib/achievements';
import { playChallengeSound, playLogSound, playStreakCelebrationSound } from '../lib/sounds';
import { getActiveReminderSlot, sendLocalNotification } from '../lib/notifications';
import type { InAppAlert } from '../components/InAppAlertPopup';

export interface LogApproachInput {
  personId?: string;
  personName?: string;
  timestamp: string;
  location?: string;
  starter?: string;
  notes?: string;
  rating?: number;
  outcome: ApproachOutcome;
}

export interface AddPersonInput {
  name: string;
  whereMet?: string;
  interests?: string;
  notes?: string;
  status: PersonStatus;
  firstApproachedDate?: string;
}

interface AppContextValue {
  data: AppData;
  todayKey: string;
  streakStats: StreakStats;
  xpStats: XpStats;
  achievements: Achievement[];
  celebration: CelebrationPayload | null;
  dismissCelebration: () => void;
  inAppAlert: InAppAlert | null;
  triggerInAppAlert: (title: string, body: string) => void;
  dismissInAppAlert: () => void;
  isQuotaReminderDue: boolean;
  logApproach: (input: LogApproachInput) => Approach;
  updateApproach: (id: string, updates: Partial<LogApproachInput>) => void;
  deleteApproach: (id: string) => void;
  addPerson: (input: AddPersonInput) => Person;
  updatePerson: (id: string, updates: Partial<Omit<Person, 'id' | 'interactions'>>) => void;
  addPersonInteraction: (personId: string, type: InteractionType, summary: string, date?: string) => void;
  deletePersonInteraction: (personId: string, interactionId: string) => void;
  archivePerson: (id: string, archived: boolean) => void;
  deletePerson: (id: string) => void;
  toggleDailyChallenge: () => void;
  activateStreakFreeze: () => void;
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetStreak: () => void;
  exportDataJson: () => string;
  importDataJson: (jsonText: string) => { ok: true } | { ok: false; error: string };
  deleteAllData: () => void;
  hydrateFromServer: (serverData: Partial<AppData> | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());
  const [celebration, setCelebration] = useState<CelebrationPayload | null>(null);
  const [inAppAlert, setInAppAlert] = useState<InAppAlert | null>(null);

  const triggerInAppAlert = useCallback((title: string, body: string) => {
    setInAppAlert({ id: Date.now(), title, body });
  }, []);

  const dismissInAppAlert = useCallback(() => {
    setInAppAlert(null);
  }, []);

  // Persist to localStorage & sync to Supabase / backend when signed in
  useEffect(() => {
    saveAppData(data);

    const syncTimer = window.setTimeout(() => {
      if (isSupabaseConfigured) {
        void supabaseGetSessionUser().then((supaUser) => {
          if (supaUser) {
            void supabaseSaveData(supaUser.id, data);
          }
        });
        return;
      }
      if (getAuthToken()) {
        void apiSaveUserData(data);
      }
    }, 150);

    return () => window.clearTimeout(syncTimer);
  }, [data]);

  // Hydrate from Supabase or backend on initial mount
  useEffect(() => {
    let cancelled = false;

    if (isSupabaseConfigured) {
      void supabaseGetSessionUser().then(async (supaUser) => {
        if (!supaUser || cancelled) return;
        const serverData = await supabaseFetchData(supaUser.id);
        if (!cancelled && serverData) {
          setData(normalizeAppData(serverData));
        }
      });
      return () => {
        cancelled = true;
      };
    }

    if (!getAuthToken()) return;
    void apiFetchUserData().then((serverData) => {
      if (!cancelled && serverData) {
        setData(normalizeAppData(serverData));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep local calendar day fresh across midnight
  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = getTodayKey();
      setTodayKey((prev) => (prev === current ? prev : current));
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  // Sync dark/light class & theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    if (data.settings.theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', data.settings.theme === 'light' ? '#f4f5f7' : '#101114');
    }
  }, [data.settings.theme]);

  const streakStats = useMemo(
    () =>
      computeStreakStats(
        data.approaches,
        data.completedChallengeDates,
        data.settings,
        data.longestStreakRecord,
        todayKey,
        data.frozenDates
      ),
    [
      data.approaches,
      data.completedChallengeDates,
      data.settings,
      data.longestStreakRecord,
      todayKey,
      data.frozenDates,
    ]
  );

  const xpStats = useMemo(
    () =>
      computeXpStats(
        data.approaches,
        streakStats.activityByDate,
        data.settings,
        streakStats.currentStreak,
        todayKey
      ),
    [data.approaches, streakStats.activityByDate, data.settings, streakStats.currentStreak, todayKey]
  );

  const achievements = useMemo(
    () =>
      computeAchievements(
        data.approaches.length,
        streakStats.totalCompletedDays,
        streakStats.longestStreak
      ),
    [data.approaches.length, streakStats.totalCompletedDays, streakStats.longestStreak]
  );

  const [isQuotaReminderDue, setIsQuotaReminderDue] = useState(false);

  // Check daily quota reminder every 4 hours from 8am to 11pm (8:00, 12:00, 16:00, 20:00)
  useEffect(() => {
    const evaluateReminder = () => {
      const slot = getActiveReminderSlot(todayKey, new Date());
      const due = !streakStats.todayQuotaMet && slot !== null;
      setIsQuotaReminderDue(due);

      if (
        due &&
        slot &&
        data.settings.notificationsEnabled &&
        data.lastNotifiedSlot !== slot
      ) {
        const remaining = Math.max(1, data.settings.dailyQuota - streakStats.todayCount);
        const title = 'RIZZUP Daily Quota';
        const body = `${streakStats.todayCount}/${data.settings.dailyQuota} approaches done today. ${remaining} left to keep your ${streakStats.currentStreak}-day streak going.`;
        triggerInAppAlert(title, body);
        setData((prev) => ({ ...prev, lastNotifiedSlot: slot }));
        void sendLocalNotification(title, body);
      }
    };

    evaluateReminder();
    const timer = window.setInterval(evaluateReminder, 60_000);
    return () => window.clearInterval(timer);
  }, [
    data.settings.notificationsEnabled,
    data.settings.dailyQuota,
    data.lastNotifiedSlot,
    streakStats.todayQuotaMet,
    streakStats.todayCount,
    streakStats.currentStreak,
    todayKey,
  ]);

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  const logApproach = useCallback(
    (input: LogApproachInput): Approach => {
      const nowIso = new Date().toISOString();
      const approachId = generateId('app');
      const timestamp = input.timestamp || nowIso;
      const localDate = toLocalDateKey(timestamp);
      const trimmedName = input.personName?.trim() || '';

      let finalPersonId = input.personId;
      let finalPersonName = trimmedName || undefined;

      setData((prev) => {
        let nextPeople = [...prev.people];

        if (finalPersonId) {
          const existing = nextPeople.find((p) => p.id === finalPersonId);
          if (existing) {
            finalPersonName = existing.name;
            const summaryParts = [
              input.location ? `At ${input.location}` : null,
              input.notes?.trim() || input.starter?.trim() || 'Logged an approach',
            ].filter(Boolean);

            const interaction: Interaction = {
              id: generateId('int'),
              personId: existing.id,
              date: timestamp,
              type: 'approach',
              summary: summaryParts.join(' — '),
              approachId,
            };

            const latestDate =
              new Date(timestamp).getTime() > new Date(existing.lastInteractionDate).getTime()
                ? timestamp
                : existing.lastInteractionDate;

            nextPeople = nextPeople.map((p) =>
              p.id === existing.id
                ? {
                    ...p,
                    lastInteractionDate: latestDate,
                    whereMet: p.whereMet || input.location?.trim() || undefined,
                    archived: false,
                    interactions: [interaction, ...p.interactions],
                    updatedAt: nowIso,
                  }
                : p
            );
          } else {
            finalPersonId = undefined;
          }
        } else if (trimmedName) {
          // Create a new Person record automatically so the user can track her
          const newPersonId = generateId('per');
          finalPersonId = newPersonId;
          finalPersonName = trimmedName;
          const initialStatus: PersonStatus = hasContactBonus(input.outcome)
            ? 'talking'
            : 'approached';

          const interaction: Interaction = {
            id: generateId('int'),
            personId: newPersonId,
            date: timestamp,
            type: 'approach',
            summary: input.notes?.trim() || input.starter?.trim() || 'First approach',
            approachId,
          };

          const newPerson: Person = {
            id: newPersonId,
            name: trimmedName,
            avatarColor: pickAvatarColor(trimmedName + newPersonId),
            firstApproachedDate: timestamp,
            lastInteractionDate: timestamp,
            whereMet: input.location?.trim() || undefined,
            notes: input.notes?.trim() || undefined,
            status: initialStatus,
            archived: false,
            interactions: [interaction],
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          nextPeople = [newPerson, ...nextPeople];
        }

        const newApproach: Approach = {
          id: approachId,
          personId: finalPersonId,
          personName: finalPersonName,
          timestamp,
          localDate,
          location: input.location?.trim() || undefined,
          starter: input.starter?.trim() || undefined,
          notes: input.notes?.trim() || undefined,
          rating: input.rating,
          outcome: input.outcome,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        const nextApproaches = [newApproach, ...prev.approaches];
        const nextStreak = computeStreakStats(
          nextApproaches,
          prev.completedChallengeDates,
          prev.settings,
          prev.longestStreakRecord,
          todayKey
        );

        const nextLongest = Math.max(prev.longestStreakRecord, nextStreak.longestStreak);
        let nextCelebratedDates = prev.celebratedDates;

        const shouldCelebrate =
          localDate === todayKey &&
          nextStreak.todayQuotaMet &&
          !prev.celebratedDates.includes(todayKey);

        if (shouldCelebrate) {
          nextCelebratedDates = [...prev.celebratedDates, todayKey];
          const milestone = getMilestoneTier(nextStreak.currentStreak);
          playStreakCelebrationSound(prev.settings.soundEnabled, milestone !== null);
          // Trigger overlay right after state commit
          queueMicrotask(() => {
            setCelebration({
              streak: nextStreak.currentStreak,
              quota: prev.settings.dailyQuota,
              xpEarned: XP_VALUES.DAILY_QUOTA,
              milestone,
            });
          });
        } else {
          playLogSound(prev.settings.soundEnabled);
        }

        return {
          ...prev,
          approaches: nextApproaches,
          people: nextPeople,
          celebratedDates: nextCelebratedDates,
          longestStreakRecord: nextLongest,
        };
      });

      return {
        id: approachId,
        personId: finalPersonId,
        personName: finalPersonName,
        timestamp,
        localDate,
        location: input.location?.trim() || undefined,
        starter: input.starter?.trim() || undefined,
        notes: input.notes?.trim() || undefined,
        outcome: input.outcome,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
    },
    [todayKey]
  );

  const updateApproach = useCallback((id: string, updates: Partial<LogApproachInput>) => {
    const nowIso = new Date().toISOString();
    setData((prev) => {
      const target = prev.approaches.find((a) => a.id === id);
      if (!target) return prev;

      const nextTimestamp = updates.timestamp ?? target.timestamp;
      const nextLocalDate = toLocalDateKey(nextTimestamp);

      const updatedApproach: Approach = {
        ...target,
        personId: updates.personId !== undefined ? updates.personId : target.personId,
        personName:
          updates.personName !== undefined
            ? updates.personName.trim() || undefined
            : target.personName,
        timestamp: nextTimestamp,
        localDate: nextLocalDate,
        location:
          updates.location !== undefined ? updates.location.trim() || undefined : target.location,
        starter:
          updates.starter !== undefined ? updates.starter.trim() || undefined : target.starter,
        notes: updates.notes !== undefined ? updates.notes.trim() || undefined : target.notes,
        rating: 'rating' in updates ? updates.rating : target.rating,
        outcome: updates.outcome ?? target.outcome,
        updatedAt: nowIso,
      };

      const nextApproaches = prev.approaches.map((a) => (a.id === id ? updatedApproach : a));
      const nextPeople = prev.people.map((person) => {
        if (person.id !== updatedApproach.personId) return person;
        return {
          ...person,
          interactions: person.interactions.map((item) =>
            item.approachId === id
              ? {
                  ...item,
                  date: nextTimestamp,
                  summary:
                    updatedApproach.notes ||
                    updatedApproach.starter ||
                    (updatedApproach.location ? `At ${updatedApproach.location}` : item.summary),
                }
              : item
          ),
          updatedAt: nowIso,
        };
      });

      const recomputed = computeStreakStats(
        nextApproaches,
        prev.completedChallengeDates,
        prev.settings,
        0,
        todayKey,
        prev.frozenDates
      );

      return {
        ...prev,
        approaches: nextApproaches,
        people: nextPeople,
        celebratedDates: prev.celebratedDates.filter(
          (d) => Boolean(recomputed.activityByDate[d]?.quotaMet)
        ),
        longestStreakRecord: recomputed.longestStreak,
      };
    });
  }, [todayKey]);

  const deleteApproach = useCallback(
    (id: string) => {
      setData((prev) => {
        const nextApproaches = prev.approaches.filter((a) => a.id !== id);
        const recomputed = computeStreakStats(
          nextApproaches,
          prev.completedChallengeDates,
          prev.settings,
          0,
          todayKey,
          prev.frozenDates
        );

        return {
          ...prev,
          approaches: nextApproaches,
          people: prev.people.map((p) => ({
            ...p,
            interactions: p.interactions.filter((item) => item.approachId !== id),
          })),
          celebratedDates: prev.celebratedDates.filter(
            (d) => Boolean(recomputed.activityByDate[d]?.quotaMet)
          ),
          longestStreakRecord: recomputed.longestStreak,
        };
      });
    },
    [todayKey]
  );

  const addPerson = useCallback((input: AddPersonInput): Person => {
    const nowIso = new Date().toISOString();
    const id = generateId('per');
    const firstDate = input.firstApproachedDate || nowIso;
    const person: Person = {
      id,
      name: input.name.trim(),
      avatarColor: pickAvatarColor(input.name + id),
      firstApproachedDate: firstDate,
      lastInteractionDate: firstDate,
      whereMet: input.whereMet?.trim() || undefined,
      interests: input.interests?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
      status: input.status,
      archived: false,
      interactions: input.notes?.trim()
        ? [
            {
              id: generateId('int'),
              personId: id,
              date: firstDate,
              type: 'note',
              summary: input.notes.trim(),
            },
          ]
        : [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    setData((prev) => ({
      ...prev,
      people: [person, ...prev.people],
    }));

    return person;
  }, []);

  const updatePerson = useCallback(
    (id: string, updates: Partial<Omit<Person, 'id' | 'interactions'>>) => {
      const nowIso = new Date().toISOString();
      setData((prev) => {
        const nextPeople = prev.people.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updates,
                name: updates.name !== undefined ? updates.name.trim() : p.name,
                whereMet:
                  updates.whereMet !== undefined
                    ? updates.whereMet.trim() || undefined
                    : p.whereMet,
                interests:
                  updates.interests !== undefined
                    ? updates.interests.trim() || undefined
                    : p.interests,
                notes: updates.notes !== undefined ? updates.notes.trim() || undefined : p.notes,
                updatedAt: nowIso,
              }
            : p
        );

        const updatedPerson = nextPeople.find((p) => p.id === id);
        const nextApproaches =
          updatedPerson && updates.name !== undefined
            ? prev.approaches.map((a) =>
                a.personId === id ? { ...a, personName: updatedPerson.name } : a
              )
            : prev.approaches;

        return {
          ...prev,
          people: nextPeople,
          approaches: nextApproaches,
        };
      });
    },
    []
  );

  const addPersonInteraction = useCallback(
    (personId: string, type: InteractionType, summary: string, date?: string) => {
      const trimmed = summary.trim();
      if (!trimmed) return;
      const nowIso = new Date().toISOString();
      const interactionDate = date || nowIso;

      setData((prev) => ({
        ...prev,
        people: prev.people.map((p) => {
          if (p.id !== personId) return p;
          const newInteraction: Interaction = {
            id: generateId('int'),
            personId,
            date: interactionDate,
            type,
            summary: trimmed,
          };
          const latestDate =
            new Date(interactionDate).getTime() > new Date(p.lastInteractionDate).getTime()
              ? interactionDate
              : p.lastInteractionDate;
          return {
            ...p,
            lastInteractionDate: latestDate,
            interactions: [newInteraction, ...p.interactions],
            updatedAt: nowIso,
          };
        }),
      }));
    },
    []
  );

  const deletePersonInteraction = useCallback(
    (personId: string, interactionId: string) => {
      setData((prev) => {
        const targetPerson = prev.people.find((p) => p.id === personId);
        const targetInteraction = targetPerson?.interactions.find((i) => i.id === interactionId);
        const linkedApproachId = targetInteraction?.approachId;

        const nextApproaches = linkedApproachId
          ? prev.approaches.filter((a) => a.id !== linkedApproachId)
          : prev.approaches;

        const recomputed = computeStreakStats(
          nextApproaches,
          prev.completedChallengeDates,
          prev.settings,
          0,
          todayKey,
          prev.frozenDates
        );

        return {
          ...prev,
          approaches: nextApproaches,
          people: prev.people.map((p) =>
            p.id === personId
              ? {
                  ...p,
                  interactions: p.interactions.filter((item) => item.id !== interactionId),
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
          celebratedDates: prev.celebratedDates.filter(
            (d) => Boolean(recomputed.activityByDate[d]?.quotaMet)
          ),
          longestStreakRecord: recomputed.longestStreak,
        };
      });
    },
    [todayKey]
  );

  const archivePerson = useCallback((id: string, archived: boolean) => {
    setData((prev) => ({
      ...prev,
      people: prev.people.map((p) =>
        p.id === id ? { ...p, archived, updatedAt: new Date().toISOString() } : p
      ),
    }));
  }, []);

  const deletePerson = useCallback(
    (id: string) => {
      // Permanently remove the person, all their notes/interactions, and all linked approach records
      setData((prev) => {
        const nextApproaches = prev.approaches.filter((a) => a.personId !== id);
        const recomputed = computeStreakStats(
          nextApproaches,
          prev.completedChallengeDates,
          prev.settings,
          0,
          todayKey,
          prev.frozenDates
        );
        return {
          ...prev,
          people: prev.people.filter((p) => p.id !== id),
          approaches: nextApproaches,
          celebratedDates: prev.celebratedDates.filter(
            (d) => Boolean(recomputed.activityByDate[d]?.quotaMet)
          ),
          longestStreakRecord: recomputed.longestStreak,
        };
      });
    },
    [todayKey]
  );

  const toggleDailyChallenge = useCallback(() => {
    setData((prev) => {
      const exists = prev.completedChallengeDates.includes(todayKey);
      if (!exists) {
        playChallengeSound(prev.settings.soundEnabled);
      }
      return {
        ...prev,
        completedChallengeDates: exists
          ? prev.completedChallengeDates.filter((d) => d !== todayKey)
          : [...prev.completedChallengeDates, todayKey],
      };
    });
  }, [todayKey]);

  const activateStreakFreeze = useCallback(() => {
    setData((prev) => {
      if (prev.frozenDates.includes(todayKey)) return prev;
      const stats = computeStreakStats(
        prev.approaches,
        prev.completedChallengeDates,
        prev.settings,
        prev.longestStreakRecord,
        todayKey,
        prev.frozenDates
      );
      if (stats.todayQuotaMet || stats.freezesAvailable <= 0) return prev;
      return {
        ...prev,
        frozenDates: [...prev.frozenDates, todayKey],
      };
    });
  }, [todayKey]);

  const updateSettings = useCallback((updates: Partial<UserSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...updates,
      },
    }));
  }, []);

  const resetStreak = useCallback(() => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        streakResetAt: new Date().toISOString(),
      },
      celebratedDates: prev.celebratedDates.filter((d) => d !== todayKey),
    }));
  }, [todayKey]);

  const exportDataJson = useCallback(() => {
    return JSON.stringify(data, null, 2);
  }, [data]);

  const importDataJson = useCallback(
    (jsonText: string): { ok: true } | { ok: false; error: string } => {
      const result = parseImportedJson(jsonText);
      if (!result.ok) return result;
      setData(result.data);
      return { ok: true };
    },
    []
  );

  const deleteAllData = useCallback(() => {
    clearAppData();
    const fresh = createInitialData();
    fresh.settings.onboardingCompleted = true;
    setData(fresh);
  }, []);

  const hydrateFromServer = useCallback((serverData: Partial<AppData> | null) => {
    if (!serverData) return;
    setData(normalizeAppData(serverData));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      todayKey,
      streakStats,
      xpStats,
      achievements,
      celebration,
      dismissCelebration,
      inAppAlert,
      triggerInAppAlert,
      dismissInAppAlert,
      isQuotaReminderDue,
      logApproach,
      updateApproach,
      deleteApproach,
      addPerson,
      updatePerson,
      addPersonInteraction,
      deletePersonInteraction,
      archivePerson,
      deletePerson,
      toggleDailyChallenge,
      activateStreakFreeze,
      updateSettings,
      resetStreak,
      exportDataJson,
      importDataJson,
      deleteAllData,
      hydrateFromServer,
    }),
    [
      data,
      todayKey,
      streakStats,
      xpStats,
      achievements,
      celebration,
      dismissCelebration,
      inAppAlert,
      triggerInAppAlert,
      dismissInAppAlert,
      isQuotaReminderDue,
      logApproach,
      updateApproach,
      deleteApproach,
      addPerson,
      updatePerson,
      addPersonInteraction,
      deletePersonInteraction,
      archivePerson,
      deletePerson,
      toggleDailyChallenge,
      activateStreakFreeze,
      updateSettings,
      resetStreak,
      exportDataJson,
      importDataJson,
      deleteAllData,
      hydrateFromServer,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
