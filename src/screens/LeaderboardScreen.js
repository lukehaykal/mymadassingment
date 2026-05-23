// Leaderboard screen.
// Shows this team's best score per activity and a ranked board. A few sample
// teams are included so the competitive UI is demonstrable while offline;
// connecting Firebase (src/services/firebase.js) makes this a live, real board.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTeam } from '../context/TeamContext';
import { ACTIVITIES } from '../data/activities';
import { Screen, Card, SectionTitle, InfoBox } from '../components/UI';
import { colors, space, radius, type } from '../theme/theme';

// Demo competitors so the leaderboard is populated before Firebase is wired up.
const SAMPLE_TEAMS = [
  { name: 'Quantum Quokkas', score: 540, sample: true },
  { name: 'The Force Field', score: 410, sample: true },
  { name: 'Reaction Raptors', score: 295, sample: true },
];

export default function LeaderboardScreen() {
  const { team, totalScore, bestScore } = useTeam();

  const board = [
    ...SAMPLE_TEAMS,
    { name: team?.teamName || 'Your team', score: totalScore(), you: true },
  ].sort((a, b) => b.score - a.score);

  return (
    <Screen>
      <Text style={styles.h1}>Leaderboard</Text>

      <Card>
        <SectionTitle>Team rankings</SectionTitle>
        {board.map((t, i) => (
          <View
            key={t.name + i}
            style={[styles.rankRow, t.you && styles.rankYou]}
          >
            <View style={[styles.rankNum, i === 0 && styles.rankGold]}>
              <Text style={[styles.rankNumText, i === 0 && { color: colors.white }]}>
                {i + 1}
              </Text>
            </View>
            <Text style={[styles.rankName, t.you && { color: colors.primary }]}>
              {t.name} {t.you ? '(you)' : t.sample ? '· sample' : ''}
            </Text>
            <Text style={styles.rankScore}>{t.score}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <SectionTitle>Your scores by activity</SectionTitle>
        {ACTIVITIES.map((a) => {
          const s = bestScore(a.id);
          return (
            <View key={a.id} style={styles.actRow}>
              <Text style={{ fontSize: 18 }}>{a.icon}</Text>
              <Text style={styles.actName} numberOfLines={1}>
                {a.title}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { width: `${Math.min(100, s)}%`, backgroundColor: a.color },
                  ]}
                />
              </View>
              <Text style={styles.actScore}>{s}</Text>
            </View>
          );
        })}
      </Card>

      <InfoBox title="Live leaderboard" color={colors.accent}>
        Sample teams are shown for demonstration. Connecting Firebase Firestore
        turns this into a real-time board shared across every team's device.
      </InfoBox>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { ...type.display, color: colors.ink },

  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: 8,
  },
  rankYou: {
    backgroundColor: colors.primary + '12',
    borderRadius: radius.sm,
    paddingHorizontal: 8,
  },
  rankNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankGold: { backgroundColor: colors.warning },
  rankNumText: { fontWeight: '800', fontSize: 13, color: colors.inkSoft },
  rankName: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.ink },
  rankScore: { fontSize: 16, fontWeight: '800', color: colors.primary },

  actRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: 6 },
  actName: { width: 96, fontSize: 11, fontWeight: '600', color: colors.inkSoft },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  barFill: { height: 10, borderRadius: 5 },
  actScore: { width: 28, textAlign: 'right', fontSize: 13, fontWeight: '800', color: colors.ink },
});
