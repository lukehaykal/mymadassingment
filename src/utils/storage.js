// Local persistence layer.
// Uses AsyncStorage now; see src/services/firebase.js for the cloud upgrade path.

import AsyncStorage from '@react-native-async-storage/async-storage';

const TEAM_KEY = '@stemmlab/team';
const RESULTS_KEY = '@stemmlab/results';

export async function loadTeam() {
  try {
    const raw = await AsyncStorage.getItem(TEAM_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.warn('loadTeam failed', e);
    return null;
  }
}

export async function saveTeam(team) {
  try {
    await AsyncStorage.setItem(TEAM_KEY, JSON.stringify(team));
  } catch (e) {
    console.warn('saveTeam failed', e);
  }
}

export async function clearTeam() {
  try {
    await AsyncStorage.multiRemove([TEAM_KEY, RESULTS_KEY]);
  } catch (e) {
    console.warn('clearTeam failed', e);
  }
}

// Results are stored as { [activityId]: [submission, submission, ...] }
export async function loadResults() {
  try {
    const raw = await AsyncStorage.getItem(RESULTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    console.warn('loadResults failed', e);
    return {};
  }
}

export async function saveResult(activityId, submission) {
  try {
    const all = await loadResults();
    const list = all[activityId] || [];
    const entry = { ...submission, savedAt: new Date().toISOString() };
    all[activityId] = [entry, ...list].slice(0, 20);
    await AsyncStorage.setItem(RESULTS_KEY, JSON.stringify(all));
    return all;
  } catch (e) {
    console.warn('saveResult failed', e);
    return null;
  }
}
