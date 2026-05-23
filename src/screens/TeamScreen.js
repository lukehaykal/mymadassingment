// Team screen: shows team details, recent saved results, and a reset option.

import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useTeam } from '../context/TeamContext';
import { ACTIVITIES, getActivity } from '../data/activities';
import { Screen, Card, SectionTitle, GhostButton, Body } from '../components/UI';
import { colors, space, radius, type } from '../theme/theme';

export default function TeamScreen() {
  const { team, results, logout } = useTeam();

  const allResults = Object.keys(results)
    .flatMap((id) => (results[id] || []).map((r) => ({ ...r, activityId: id })))
    .sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''))
    .slice(0, 12);

  function confirmReset() {
    Alert.alert('Reset team?', 'This clears your team and all saved results.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: logout },
    ]);
  }

  return (
    <Screen>
      <Text style={styles.h1}>Your Team</Text>

      <Card style={{ backgroundColor: colors.primaryDark }}>
        <Text style={styles.teamName}>{team?.teamName}</Text>
        <Text style={styles.disc}>Team Discriminator: {team?.discriminator}</Text>
        <View style={styles.memberWrap}>
          {team?.members.map((m, i) => (
            <View key={i} style={styles.memberChip}>
              <Text style={styles.memberText}>{m}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.year}>{team?.yearLevel}</Text>
      </Card>

      <Card>
        <SectionTitle>Recent results</SectionTitle>
        {allResults.length === 0 ? (
          <Body>No saved results yet. Complete an activity to see it here.</Body>
        ) : (
          allResults.map((r, i) => {
            const a = getActivity(r.activityId);
            return (
              <View key={i} style={styles.resRow}>
                <Text style={{ fontSize: 16 }}>{a?.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.resTitle}>{a?.title}</Text>
                  <Text style={styles.resMeta}>
                    {new Date(r.savedAt).toLocaleString()}
                    {r.gps ? '  · 📍 tagged' : ''}
                    {r.video ? '  · 🎥 video' : ''}
                  </Text>
                </View>
                <Text style={[styles.resScore, { color: a?.color }]}>+{r.score}</Text>
              </View>
            );
          })
        )}
      </Card>

      <Card>
        <SectionTitle>About STEMM Lab</SectionTitle>
        <Body>
          {ACTIVITIES.length} hands-on activities across Engineering and Health &
          Medical Sciences. Built with React Native + Expo for CSE3MAD
          Assessment 4.
        </Body>
      </Card>

      <GhostButton label="Reset team & data" color={colors.danger} onPress={confirmReset} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { ...type.display, color: colors.ink },
  teamName: { fontSize: 22, fontWeight: '800', color: colors.white },
  disc: { fontSize: 12, color: '#FFFFFFBB', marginTop: 2, fontWeight: '600' },
  memberWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.sm },
  memberChip: {
    backgroundColor: '#FFFFFF22',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  memberText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  year: { color: colors.accent, fontWeight: '800', marginTop: space.sm, fontSize: 13 },

  resRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: 7 },
  resTitle: { fontSize: 13, fontWeight: '700', color: colors.ink },
  resMeta: { fontSize: 11, color: colors.inkSoft, marginTop: 1 },
  resScore: { fontSize: 15, fontWeight: '800' },
});
