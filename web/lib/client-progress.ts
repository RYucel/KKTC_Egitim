import type { AttemptRecord, MistakeItem, StudentProfile } from './types';

export const DEFAULT_PROFILE_ID = 'ogrenci-1';
const PROFILES_KEY = 'kktc_kgs_profiles_v2';
const ACTIVE_KEY = 'kktc_kgs_active_profile_v2';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(dateA + 'T00:00:00Z').getTime();
  const b = new Date(dateB + 'T00:00:00Z').getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function createDefaultProfile(
  profileId = DEFAULT_PROFILE_ID,
  name = 'KGS Öğrencisi',
  avatar = '🦊',
  targetCollege = 'Türk Maarif Koleji (TMK)'
): StudentProfile {
  return {
    profileId,
    name,
    avatar,
    grade: '5. Sınıf',
    targetCollege,
    createdAt: new Date().toISOString(),
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    attempts: [],
    mistakes: {},
  };
}

function readAllProfiles(): Record<string, StudentProfile> {
  if (typeof window === 'undefined') {
    const def = createDefaultProfile();
    return { [def.profileId]: def };
  }
  try {
    const raw = window.localStorage.getItem(PROFILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, StudentProfile>;
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  const def = createDefaultProfile();
  const init = { [def.profileId]: def };
  writeAllProfiles(init);
  return init;
}

function writeAllProfiles(map: Record<string, StudentProfile>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(map));
  } catch {
    // quota fallback
  }
}

export function getActiveProfileId(): string {
  if (typeof window === 'undefined') return DEFAULT_PROFILE_ID;
  try {
    return window.localStorage.getItem(ACTIVE_KEY) || DEFAULT_PROFILE_ID;
  } catch {
    return DEFAULT_PROFILE_ID;
  }
}

export function setActiveProfileId(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    // ignore
  }
}

export function listStoredProfiles(): Array<{
  profileId: string;
  name: string;
  avatar: string;
  targetCollege: string;
  xp: number;
  streakDays: number;
}> {
  const all = readAllProfiles();
  return Object.values(all)
    .map((p) => ({
      profileId: p.profileId,
      name: p.name,
      avatar: p.avatar,
      targetCollege: p.targetCollege,
      xp: p.xp ?? 0,
      streakDays: p.streakDays ?? 0,
    }))
    .sort((a, b) => a.profileId.localeCompare(b.profileId));
}

export function getStoredProfile(profileId = DEFAULT_PROFILE_ID): StudentProfile {
  const all = readAllProfiles();
  if (all[profileId]) return all[profileId];
  const created = createDefaultProfile(profileId);
  all[profileId] = created;
  writeAllProfiles(all);
  return created;
}

export function saveStoredProfile(profile: StudentProfile): void {
  const all = readAllProfiles();
  all[profile.profileId] = profile;
  writeAllProfiles(all);
}

export function createNewStoredProfile(input: {
  name: string;
  avatar: string;
  targetCollege: string;
}): StudentProfile {
  const slug =
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'ogrenci';
  const profileId = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const profile = createDefaultProfile(profileId, input.name.trim(), input.avatar, input.targetCollege);
  saveStoredProfile(profile);
  setActiveProfileId(profileId);
  return profile;
}

export function updateStoredProfileInfo(
  profileId: string,
  updates: { name?: string; avatar?: string; targetCollege?: string }
): StudentProfile {
  const profile = getStoredProfile(profileId);
  if (updates.name?.trim()) profile.name = updates.name.trim().slice(0, 40);
  if (updates.avatar?.trim()) profile.avatar = updates.avatar.trim();
  if (updates.targetCollege?.trim()) profile.targetCollege = updates.targetCollege.trim();
  saveStoredProfile(profile);
  return profile;
}

export function recordStoredAttempt(profileId: string, attempt: AttemptRecord): StudentProfile {
  const profile = getStoredProfile(profileId);
  if (profile.attempts.some((a) => a.attemptId === attempt.attemptId)) {
    return profile;
  }

  profile.attempts.unshift(attempt);
  if (profile.attempts.length > 200) {
    profile.attempts = profile.attempts.slice(0, 200);
  }

  const today = todayStr();
  if (!profile.lastActiveDate) {
    profile.streakDays = 1;
  } else {
    const diff = daysBetween(profile.lastActiveDate, today);
    if (diff === 1) profile.streakDays += 1;
    else if (diff > 1) profile.streakDays = 1;
  }
  profile.lastActiveDate = today;

  const earnedXp =
    attempt.correctCount * 10 +
    (attempt.totalQuestions - attempt.emptyCount) * 2 +
    (attempt.kind === 'past_exam' ? 30 : 15);
  profile.xp = (profile.xp ?? 0) + earnedXp;

  const now = attempt.completedAt || new Date().toISOString();
  for (const r of attempt.results) {
    const existing = profile.mistakes[r.questionKey];
    if (!r.isCorrect) {
      const item: MistakeItem = {
        questionKey: r.questionKey,
        source: r.source,
        subject: r.subject,
        topic: r.topic,
        correctOption: r.correctOption,
        lastSelectedOption: r.selectedOption,
        wrongCount: (existing?.wrongCount ?? 0) + 1,
        consecutiveCorrect: 0,
        mastered: false,
        lastSeenAt: now,
        prompt: r.prompt ?? existing?.prompt,
        passage: r.passage ?? existing?.passage,
        options: r.options ?? existing?.options,
        explanation: r.explanation ?? existing?.explanation,
        pastExamRef: r.pastExamRef ?? existing?.pastExamRef,
      };
      profile.mistakes[r.questionKey] = item;
    } else if (existing && !existing.mastered) {
      existing.consecutiveCorrect += 1;
      existing.lastSelectedOption = r.selectedOption;
      existing.lastSeenAt = now;
      existing.mastered = true;
    }
  }

  saveStoredProfile(profile);
  return profile;
}

export function markStoredMistakeMastered(profileId: string, questionKey: string): StudentProfile {
  const profile = getStoredProfile(profileId);
  const item = profile.mistakes[questionKey];
  if (item) {
    item.mastered = true;
    item.consecutiveCorrect += 1;
    item.lastSeenAt = new Date().toISOString();
    saveStoredProfile(profile);
  }
  return profile;
}

export function exportProfileBackup(profileId: string): string {
  const profile = getStoredProfile(profileId);
  return JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), profile }, null, 2);
}

export function importProfileBackup(jsonText: string): StudentProfile {
  const parsed = JSON.parse(jsonText);
  const profile = (parsed.profile || parsed) as StudentProfile;
  if (!profile?.profileId || !Array.isArray(profile.attempts)) {
    throw new Error('Geçersiz yedek dosyası.');
  }
  saveStoredProfile(profile);
  setActiveProfileId(profile.profileId);
  return profile;
}
