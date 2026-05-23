// Home screen: shows the team banner and the grid of all 7 activities,
// grouped into Engineering Challenges and Health & Medical Sciences.

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTeam } from '../context/TeamContext';
import { ACTIVITIES } from '../data/activities';
import { Screen, Card } from '../components/UI';
import { colors, space, radius, type, shadow } from '../theme/theme';

function ActivityCard({ activity, score, onPress }) {
  const done = score > 0;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.actCard, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.actIcon, { backgroundColor: activity.color + '22' }]}>
        <Text style={{ fontSize: 26 }}>{activity.icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.actNum}>ACTIVITY {activity.number}</Text>
        <Text style={styles.actTitle}>{activity.title}</Text>
        <Text style={styles.actBlurb} numberOfLines={2}>
          {activity.blurb}
        </Text>
      </View>
      <View style={styles.actRight}>
        {done ? (
          <View style={[styles.scoreChip, { backgroundColor: activity.color }]}>
            <Text style={styles.scoreChipText}>{score}</Text>
          </View>
        ) : (
          <Text style={[styles.go, { color: activity.color }]}>›</Text>
        )}
      </View>
    </Pressable>
  );
}

export default function HomeScreen({ navigation }) {
  const { team, bestScore, totalScore } = useTeam();

  const groups = ['Engineering Challenges', 'Health & Medical Sciences'];

  return (
    <Screen>
      <Card style={styles.banner}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerHi}>Team</Text>
          <Text style={styles.bannerTeam}>{team?.teamName}</Text>
          <Text style={styles.bannerMeta}>
            {team?.yearLevel} · #{team?.discriminator}
          </Text>
        </View>
        <View style={styles.bannerScore}>
          <Text style={styles.bannerScoreNum}>{totalScore()}</Text>
          <Text style={styles.bannerScoreLabel}>total points</Text>
        </View>
      </Card>

      {groups.map((group) => (
        <View key={group} style={{ gap: space.sm }}>
          <Text style={styles.groupTitle}>{group}</Text>
          {ACTIVITIES.filter((a) => a.group === group).map((a) => (
            <ActivityCard
              key={a.id}
              activity={a}
              score={bestScore(a.id)}
              onPress={() => navigation.navigate(a.route)}
            />
          ))}
        </View>
      ))}

      <Text style={styles.footer}>
        Complete activities to earn points and climb the leaderboard.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primaryDark },
  bannerHi: { ...type.tiny, color: '#FFFFFF99' },
  bannerTeam: { fontSize: 22, fontWeight: '800', color: colors.white },
  bannerMeta: { fontSize: 12, color: '#FFFFFFBB', marginTop: 2, fontWeight: '600' },
  bannerScore: { alignItems: 'center' },
  bannerScoreNum: { fontSize: 30, fontWeight: '800', color: colors.accent },
  bannerScoreLabel: { fontSize: 10, color: '#FFFFFFAA', fontWeight: '700' },

  groupTitle: { ...type.heading, color: colors.ink, marginTop: space.sm },

  actCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.md,
    ...shadow.card,
  },
  actIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actNum: { ...type.tiny, color: colors.inkFaint },
  actTitle: { fontSize: 15, fontWeight: '800', color: colors.ink },
  actBlurb: { fontSize: 12, color: colors.inkSoft, marginTop: 2, lineHeight: 16 },
  actRight: { width: 36, alignItems: 'center' },
  go: { fontSize: 30, fontWeight: '800' },
  scoreChip: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  scoreChipText: { color: colors.white, fontWeight: '800', fontSize: 13 },

  footer: { fontSize: 12, color: colors.inkFaint, textAlign: 'center', marginTop: space.sm },
});
