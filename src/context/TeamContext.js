// App-wide state: the current team and all saved activity results.
// Wrapping the app in <TeamProvider> lets any screen read/update this.

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  loadTeam,
  saveTeam,
  clearTeam,
  loadResults,
  saveResult,
} from '../utils/storage';

const TeamContext = createContext(null);

// Generates the app-assigned "Team Discriminator" from the start-up screen.
function makeDiscriminator() {
  const letters = Array.from({ length: 3 }, () =>
    String.fromCharCode(65 + Math.floor(Math.random() * 26))
  ).join('');
  const digits = Math.floor(100 + Math.random() * 900);
  return `${letters}-${digits}`;
}

export function TeamProvider({ children }) {
  const [team, setTeam] = useState(null);
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [t, r] = await Promise.all([loadTeam(), loadResults()]);
      setTeam(t);
      setResults(r || {});
      setLoading(false);
    })();
  }, []);

  // Called by the start-up screen to register the team.
  async function registerTeam({ teamName, members, yearLevel }) {
    const newTeam = {
      teamName: teamName.trim(),
      members: members.map((m) => m.trim()).filter(Boolean),
      yearLevel,
      discriminator: makeDiscriminator(),
      createdAt: new Date().toISOString(),
    };
    await saveTeam(newTeam);
    setTeam(newTeam);
    return newTeam;
  }

  async function logout() {
    await clearTeam();
    setTeam(null);
    setResults({});
  }

  // Records one activity submission and updates the in-memory cache.
  async function recordResult(activityId, submission) {
    const updated = await saveResult(activityId, submission);
    if (updated) setResults(updated);
  }

  // Best (highest) score recorded for an activity.
  function bestScore(activityId) {
    const list = results[activityId] || [];
    return list.reduce((max, s) => Math.max(max, s.score || 0), 0);
  }

  function totalScore() {
    return Object.keys(results).reduce((sum, id) => sum + bestScore(id), 0);
  }

  return (
    <TeamContext.Provider
      value={{
        team,
        results,
        loading,
        registerTeam,
        logout,
        recordResult,
        bestScore,
        totalScore,
      }}
    >
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error('useTeam must be used inside <TeamProvider>');
  return ctx;
}
