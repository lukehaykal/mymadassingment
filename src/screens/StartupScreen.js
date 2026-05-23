// App Start-Up screen.
// Collects Team Name, member first names and year level; the app assigns the
// Team Discriminator. Matches the "App Start-Up" section of the project brief.

import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTeam } from '../context/TeamContext';
import { Screen, Card, Field, PrimaryButton, SectionTitle, Body } from '../components/UI';
import { colors, space, radius, type } from '../theme/theme';

const YEAR_LEVELS = ['Year 5', 'Year 6', 'Year 7', 'Year 8', 'Year 9'];

export default function StartupScreen() {
  const { registerTeam } = useTeam();
  const [teamName, setTeamName] = useState('');
  const [members, setMembers] = useState(['', '']);
  const [yearLevel, setYearLevel] = useState('Year 6');
  const [error, setError] = useState('');

  function updateMember(i, value) {
    const next = [...members];
    next[i] = value;
    setMembers(next);
  }

  function addMember() {
    if (members.length < 6) setMembers([...members, '']);
  }

  function start() {
    if (!teamName.trim()) return setError('Please enter a team name.');
    if (!members.some((m) => m.trim())) return setError('Add at least one team member.');
    setError('');
    registerTeam({ teamName, members, yearLevel });
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.logo}>🔬</Text>
        <Text style={styles.brand}>STEMM Lab</Text>
        <Text style={styles.tagline}>Real-World STEMM Games</Text>
      </View>

      <Card>
        <SectionTitle>Create your team</SectionTitle>
        <Body>
          Turn real-world challenges into Science, Technology, Engineering, Maths
          and Medicine games. Set up your team to get started.
        </Body>
      </Card>

      <Card>
        <Field
          label="Team name"
          value={teamName}
          onChangeText={setTeamName}
          placeholder="e.g. The Gravity Crew"
        />

        <Text style={styles.fieldLabel}>Team members (first names)</Text>
        {members.map((m, i) => (
          <Field
            key={i}
            value={m}
            onChangeText={(v) => updateMember(i, v)}
            placeholder={`Member ${i + 1}`}
          />
        ))}
        {members.length < 6 && (
          <Pressable onPress={addMember}>
            <Text style={styles.addMember}>+ Add another member</Text>
          </Pressable>
        )}

        <Text style={styles.fieldLabel}>Grade / year level</Text>
        <View style={styles.chips}>
          {YEAR_LEVELS.map((y) => (
            <Pressable
              key={y}
              onPress={() => setYearLevel(y)}
              style={[styles.chip, yearLevel === y && styles.chipOn]}
            >
              <Text style={[styles.chipText, yearLevel === y && styles.chipTextOn]}>
                {y}
              </Text>
            </Pressable>
          ))}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton label="Start exploring" onPress={start} />
        <Text style={styles.note}>
          A unique Team Discriminator will be assigned automatically.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: space.lg, gap: 2 },
  logo: { fontSize: 56 },
  brand: { ...type.display, color: colors.primaryDark, fontSize: 30 },
  tagline: { ...type.small, color: colors.inkSoft },
  fieldLabel: { ...type.small, color: colors.ink, fontWeight: '700', marginTop: 4 },
  addMember: { color: colors.primary, fontWeight: '700', fontSize: 13, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.inkSoft },
  chipTextOn: { color: colors.white },
  error: { color: colors.danger, fontSize: 13, fontWeight: '600' },
  note: { fontSize: 11, color: colors.inkFaint, textAlign: 'center' },
});
