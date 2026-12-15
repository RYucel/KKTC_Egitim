'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { computeAnalytics } from '@/lib/analytics';
import {
  DEFAULT_PROFILE_ID,
  createNewStoredProfile,
  exportProfileBackup,
  getActiveProfileId,
  getStoredProfile,
  importProfileBackup,
  listStoredProfiles,
  markStoredMistakeMastered,
  recordStoredAttempt,
  setActiveProfileId,
  updateStoredProfileInfo,
} from '@/lib/client-progress';
import type { AnalyticsSummary, AttemptRecord, MistakeItem } from '@/lib/types';

export interface ProfileSummary {
  profileId: string;
  name: string;
  avatar: string;
  targetCollege: string;
  xp: number;
  streakDays: number;
}

interface ProfileContextValue {
  profileId: string;
  profiles: ProfileSummary[];
  analytics: AnalyticsSummary | null;
  loading: boolean;
  setProfileId: (id: string) => void;
  refreshAnalytics: () => Promise<void>;
  createProfile: (input: { name: string; avatar: string; targetCollege: string }) => Promise<void>;
  updateProfile: (input: { name?: string; avatar?: string; targetCollege?: string }) => Promise<void>;
  saveAttempt: (attempt: AttemptRecord) => void;
  getMistakes: (opts?: { subject?: string; includeMastered?: boolean }) => {
    mistakes: MistakeItem[];
    totalActive: number;
    totalMastered: number;
  };
  markMastered: (questionKey: string) => void;
  exportBackup: () => string;
  importBackup: (jsonText: string) => void;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profileId, setProfileIdState] = useState<string>(DEFAULT_PROFILE_ID);
  const [profiles, setProfiles] = useState<ProfileSummary[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const syncState = useCallback((id: string) => {
    const profile = getStoredProfile(id);
    setAnalytics(computeAnalytics(profile));
    setProfiles(listStoredProfiles());
    setLoading(false);
  }, []);

  useEffect(() => {
    const active = getActiveProfileId();
    setProfileIdState(active);
    syncState(active);
  }, [syncState]);

  const setProfileId = useCallback(
    (id: string) => {
      setActiveProfileId(id);
      setProfileIdState(id);
      syncState(id);
    },
    [syncState]
  );

  const refreshAnalytics = useCallback(async () => {
    syncState(profileId);
  }, [profileId, syncState]);

  const createProfile = useCallback(
    async (input: { name: string; avatar: string; targetCollege: string }) => {
      const created = createNewStoredProfile(input);
      setProfileIdState(created.profileId);
      syncState(created.profileId);
    },
    [syncState]
  );

  const updateProfile = useCallback(
    async (input: { name?: string; avatar?: string; targetCollege?: string }) => {
      updateStoredProfileInfo(profileId, input);
      syncState(profileId);
    },
    [profileId, syncState]
  );

  const saveAttempt = useCallback(
    (attempt: AttemptRecord) => {
      recordStoredAttempt(profileId, attempt);
      syncState(profileId);
    },
    [profileId, syncState]
  );

  const getMistakes = useCallback(
    (opts?: { subject?: string; includeMastered?: boolean }) => {
      if (loading) {
        return { mistakes: [], totalActive: 0, totalMastered: 0 };
      }
      const profile = getStoredProfile(profileId);
      const all = Object.values(profile.mistakes || {});
      const totalActive = all.filter((m) => !m.mastered).length;
      const totalMastered = all.filter((m) => m.mastered).length;
      let items = opts?.includeMastered ? all : all.filter((m) => !m.mastered);
      if (opts?.subject && opts.subject !== 'all') {
        items = items.filter((m) => m.subject === opts.subject);
      }
      items.sort((a, b) => b.wrongCount - a.wrongCount || b.lastSeenAt.localeCompare(a.lastSeenAt));
      return { mistakes: items, totalActive, totalMastered };
    },
    [profileId, loading]
  );

  const markMastered = useCallback(
    (questionKey: string) => {
      markStoredMistakeMastered(profileId, questionKey);
      syncState(profileId);
    },
    [profileId, syncState]
  );

  const exportBackup = useCallback(() => exportProfileBackup(profileId), [profileId]);

  const importBackup = useCallback(
    (jsonText: string) => {
      const imported = importProfileBackup(jsonText);
      setProfileIdState(imported.profileId);
      syncState(imported.profileId);
    },
    [syncState]
  );

  return (
    <ProfileContext.Provider
      value={{
        profileId,
        profiles,
        analytics,
        loading,
        setProfileId,
        refreshAnalytics,
        createProfile,
        updateProfile,
        saveAttempt,
        getMistakes,
        markMastered,
        exportBackup,
        importBackup,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfile must be used inside ProfileProvider');
  }
  return ctx;
}
