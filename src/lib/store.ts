"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { DEFAULT_MILESTONES } from "./data";
import type { LearnerProfile, LearnerState, ProgressMilestone } from "./types";

const STORAGE_KEY = "brightfuture-learner-v1";

const EMPTY_PROFILE: LearnerProfile = {
  name: "",
  school: "",
  grade: "",
  fields: [],
  interests: [],
  goal: "",
  onboarded: false,
};

function defaultState(): LearnerState {
  return {
    profile: EMPTY_PROFILE,
    connectedMentorIds: [],
    savedScholarshipIds: [],
    appliedScholarshipIds: [],
    milestones: DEFAULT_MILESTONES.map((m) => ({ ...m })),
  };
}

function readState(): LearnerState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as LearnerState;
    return {
      ...defaultState(),
      ...parsed,
      profile: { ...EMPTY_PROFILE, ...parsed.profile },
      milestones:
        parsed.milestones?.length > 0
          ? parsed.milestones
          : DEFAULT_MILESTONES.map((m) => ({ ...m })),
    };
  } catch {
    return defaultState();
  }
}

let memoryState = defaultState();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function writeState(next: LearnerState) {
  memoryState = next;
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return memoryState;
}

function getServerSnapshot() {
  return defaultState();
}

function syncMilestones(state: LearnerState): LearnerState {
  const milestones = state.milestones.map((m) => {
    if (m.id === "ms1" && state.profile.onboarded && !m.completed) {
      return {
        ...m,
        completed: true,
        completedAt: new Date().toISOString(),
      };
    }
    if (
      m.id === "ms2" &&
      state.connectedMentorIds.length > 0 &&
      !m.completed
    ) {
      return {
        ...m,
        completed: true,
        completedAt: new Date().toISOString(),
      };
    }
    if (
      m.id === "ms3" &&
      state.savedScholarshipIds.length >= 3 &&
      !m.completed
    ) {
      return {
        ...m,
        completed: true,
        completedAt: new Date().toISOString(),
      };
    }
    if (
      m.id === "ms4" &&
      state.appliedScholarshipIds.length > 0 &&
      !m.completed
    ) {
      return {
        ...m,
        completed: true,
        completedAt: new Date().toISOString(),
      };
    }
    return m;
  });
  return { ...state, milestones };
}

export function useLearnerState() {
  const [hydrated, setHydrated] = useState(false);
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    memoryState = readState();
    emit();
    setHydrated(true);
  }, []);

  const saveProfile = useCallback((profile: LearnerProfile) => {
    writeState(
      syncMilestones({
        ...memoryState,
        profile: { ...profile, onboarded: true },
      }),
    );
  }, []);

  const connectMentor = useCallback((mentorId: string) => {
    if (memoryState.connectedMentorIds.includes(mentorId)) return;
    writeState(
      syncMilestones({
        ...memoryState,
        connectedMentorIds: [...memoryState.connectedMentorIds, mentorId],
      }),
    );
  }, []);

  const disconnectMentor = useCallback((mentorId: string) => {
    writeState({
      ...memoryState,
      connectedMentorIds: memoryState.connectedMentorIds.filter(
        (id) => id !== mentorId,
      ),
    });
  }, []);

  const toggleSaveScholarship = useCallback((scholarshipId: string) => {
    const saved = memoryState.savedScholarshipIds.includes(scholarshipId)
      ? memoryState.savedScholarshipIds.filter((id) => id !== scholarshipId)
      : [...memoryState.savedScholarshipIds, scholarshipId];
    writeState(syncMilestones({ ...memoryState, savedScholarshipIds: saved }));
  }, []);

  const markApplied = useCallback((scholarshipId: string) => {
    const saved = memoryState.savedScholarshipIds.includes(scholarshipId)
      ? memoryState.savedScholarshipIds
      : [...memoryState.savedScholarshipIds, scholarshipId];
    const applied = memoryState.appliedScholarshipIds.includes(scholarshipId)
      ? memoryState.appliedScholarshipIds
      : [...memoryState.appliedScholarshipIds, scholarshipId];
    writeState(
      syncMilestones({
        ...memoryState,
        savedScholarshipIds: saved,
        appliedScholarshipIds: applied,
      }),
    );
  }, []);

  const toggleMilestone = useCallback((milestoneId: string) => {
    const milestones: ProgressMilestone[] = memoryState.milestones.map((m) => {
      if (m.id !== milestoneId) return m;
      if (m.completed) {
        return { ...m, completed: false, completedAt: undefined };
      }
      return {
        ...m,
        completed: true,
        completedAt: new Date().toISOString(),
      };
    });
    writeState({ ...memoryState, milestones });
  }, []);

  const resetAll = useCallback(() => {
    writeState(defaultState());
  }, []);

  return {
    state,
    hydrated,
    saveProfile,
    connectMentor,
    disconnectMentor,
    toggleSaveScholarship,
    markApplied,
    toggleMilestone,
    resetAll,
  };
}

export function progressPercent(milestones: ProgressMilestone[]): number {
  if (!milestones.length) return 0;
  const done = milestones.filter((m) => m.completed).length;
  return Math.round((done / milestones.length) * 100);
}
