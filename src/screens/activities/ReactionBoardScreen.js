// Activity 6 — Reaction Board Challenge (Neuroscience + Mathematics)
// Phase 1/2: reaction-time test with a dominant/non-dominant hand toggle.
// Phase 3: a tap-the-target coordination mini-game.

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getActivity } from '../../data/activities';
import { useTeam } from '../../context/TeamContext';
import { average } from '../../utils/calculations';
import {
  Screen, Card, SectionTitle, Body, PrimaryButton, GhostButton,
  InfoBox, StatTile, Steps, Field,
} from '../../components/UI';
import {
  ActivityHeader, TrialTable, GpsTag, VideoAttach, Reflection, RatingRow,
} from '../../components/ActivityKit';
import { colors, space, radius, type } from '../../theme/theme';

const activity = getActivity('reaction');
const TARGET_ROUNDS = 6;

export default function ReactionBoardScreen({ navigation }) {
  const { recordResult } = useTeam();

  // ---- Phase 1 & 2: reaction test ----
  const [hand, setHand] = useState('Dominant');
  const [phase, setPhase] = useState('idle'); // idle|waiting|ready|tooSoon|result
  const [reaction, setReaction] = useState(0);
  const [rounds, setRounds] = useState([]); // ms values
  const readyAt = useRef(0);
  const waitTimer = useRef(null);

  useEffect(() => () => clearTimeout(waitTimer.current), []);

  function startRound() {
    setPhase('waiting');
    setReaction(0);
    const delay = 1500 + Math.random() * 3000;
    waitTimer.current = setTimeout(() => {
      readyAt.current = Date.now();
      setPhase('ready');
    }, delay);
  }

  function tapPad() {
    if (phase === 'idle' || phase === 'result' || phase === 'tooSoon') {
      startRound();
    } else if (phase === 'waiting') {
      clearTimeout(waitTimer.current);
      setPhase('tooSoon');
    } else if (phase === 'ready') {
      const ms = Date.now() - readyAt.current;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setReaction(ms);
      setRounds((r) => [...r, ms]);
      setPhase('result');
    }
  }

  const avgReaction = average(rounds);

  const padStyle =
    phase === 'ready'
      ? { bg: colors.success, text: 'TAP NOW!' }
      : phase === 'waiting'
      ? { bg: colors.danger, text: 'Wait for green…' }
      : phase === 'tooSoon'
      ? { bg: colors.warning, text: 'Too soon! Tap to retry' }
      : phase === 'result'
      ? { bg: activity.color, text: `${reaction} ms — tap to go again` }
      : { bg: activity.color, text: 'Tap to start' };

  // ---- Phase 3: target tap coordination ----
  const [boxW, setBoxW] = useState(300);
  const [target, setTarget] = useState(null); // {x,y}
  const [tapRound, setTapRound] = useState(0);
  const [tapTimes, setTapTimes] = useState([]);
  const tapStart = useRef(0);

  function spawnTarget(roundJustDone) {
    if (roundJustDone >= TARGET_ROUNDS) {
      setTarget(null);
      return;
    }
    const x = 10 + Math.random() * (boxW - 70);
    const y = 10 + Math.random() * 190;
    setTarget({ x, y });
    tapStart.current = Date.now();
  }

  function startTargetGame() {
    setTapTimes([]);
    setTapRound(0);
    spawnTarget(0);
  }

  function hitTarget() {
    const t = Date.now() - tapStart.current;
    Haptics.selectionAsync();
    const next = tapRound + 1;
    setTapTimes((arr) => [...arr, t]);
    setTapRound(next);
    spawnTarget(next);
  }

  const avgTap = average(tapTimes);

  // ---- write-up ----
  const [rows, setRows] = useState([
    { attempt: 'Attempt 1', predict: '', result: '' },
    { attempt: 'Attempt 2', predict: '', result: '' },
    { attempt: 'Attempt 3', predict: '', result: '' },
  ]);
  const updateRow = (i, key, val) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [key]: val } : row)));

  const [prediction, setPrediction] = useState('');
  const [reflection, setReflection] = useState('');
  const [rating, setRating] = useState(0);
  const [gps, setGps] = useState(null);
  const [video, setVideo] = useState(null);

  function save() {
    if (rounds.length === 0) {
      return Alert.alert('Run the test', 'Complete at least one reaction round.');
    }
    // Faster reaction = higher score.
    const score = Math.max(20, Math.min(100, Math.round(100 - (avgReaction - 180) / 6)));
    recordResult('reaction', {
      score, prediction, reflection, rating, gps, video,
      data: { hand, avgReaction, bestReaction: Math.min(...rounds), avgTap },
      trials: rows,
    });
    Alert.alert('Results saved', `Your team earned ${score} points!`, [
      { text: 'Back to activities', onPress: () => navigation.navigate('Home') },
    ]);
  }

  return (
    <Screen>
      <ActivityHeader activity={activity} />

      <Card>
        <SectionTitle color={activity.color}>Overview</SectionTitle>
        <Body>
          Measure reaction time, coordination and improvement through repeated
          digital challenges. Compare your dominant and non-dominant hands.
        </Body>
      </Card>

      <Card>
        <SectionTitle color={activity.color}>Instructions</SectionTitle>
        <Steps
          items={[
            'Phase 1 — tap the pad the instant it turns green.',
            'Phase 2 — switch to your non-dominant hand and repeat.',
            'Phase 3 — tap the moving targets as fast as you can.',
            'Rotate through each team member and compare results.',
          ]}
        />
      </Card>

      {/* --- Phase 1 & 2 --- */}
      <Card accent={activity.color}>
        <SectionTitle color={activity.color}>Phase 1 & 2 — Reaction test</SectionTitle>
        <View style={styles.handRow}>
          {['Dominant', 'Non-dominant'].map((h) => (
            <Pressable
              key={h}
              onPress={() => setHand(h)}
              style={[styles.handChip, hand === h && { backgroundColor: activity.color }]}
            >
              <Text style={[styles.handText, hand === h && { color: colors.white }]}>
                {h} hand
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={tapPad}
          style={[styles.pad, { backgroundColor: padStyle.bg }]}
        >
          <Text style={styles.padText}>{padStyle.text}</Text>
        </Pressable>
        {rounds.length > 0 && (
          <View style={styles.statRow}>
            <StatTile value={avgReaction} unit="ms" label="Average" color={activity.color} />
            <StatTile value={Math.min(...rounds)} unit="ms" label="Best" color={activity.color} />
            <StatTile value={rounds.length} label="Rounds" color={activity.color} />
          </View>
        )}
      </Card>

      {/* --- Phase 3 --- */}
      <Card>
        <SectionTitle color={activity.color}>Phase 3 — Target tap</SectionTitle>
        <View
          style={styles.gameBox}
          onLayout={(e) => setBoxW(e.nativeEvent.layout.width)}
        >
          {target ? (
            <Pressable
              onPress={hitTarget}
              style={[styles.dot, { left: target.x, top: target.y, backgroundColor: activity.color }]}
            />
          ) : (
            <Text style={styles.gameHint}>
              {tapTimes.length > 0
                ? `Done! Average ${avgTap} ms`
                : 'Tap “Start” then chase the dots'}
            </Text>
          )}
        </View>
        <PrimaryButton
          label={target ? `Target ${tapRound + 1} of ${TARGET_ROUNDS}` : 'Start target game'}
          color={activity.color}
          onPress={startTargetGame}
          disabled={!!target}
        />
      </Card>

      {/* --- Write-up --- */}
      <Card>
        <SectionTitle color={activity.color}>Write-up: reaction results</SectionTitle>
        <Field
          label="Predict your reaction time (ms)"
          value={prediction}
          onChangeText={setPrediction}
          placeholder="Your prediction…"
          keyboardType="decimal-pad"
        />
        <TrialTable
          rowLabels={['Attempt 1', 'Attempt 2', 'Attempt 3']}
          columns={[
            { key: 'predict', label: 'Predict (ms)', type: 'number' },
            { key: 'result', label: 'Result (ms)', type: 'number' },
          ]}
          rows={rows}
          onChange={updateRow}
        />
      </Card>

      <InfoBox title="Discussion — reaction time" color={activity.color}>
        Reaction time measures how quickly the brain processes information and
        sends signals to the muscles. Practice can improve speed and
        coordination, and comparing hands shows how dominance affects
        performance.
      </InfoBox>

      <Card>
        <GpsTag gps={gps} onCapture={setGps} />
        <View style={{ height: space.sm }} />
        <VideoAttach video={video} onAttach={setVideo} />
        <View style={{ height: space.sm }} />
        <RatingRow rating={rating} onRate={setRating} />
      </Card>

      <Reflection value={reflection} onChange={setReflection} />

      <PrimaryButton label="Save results & score" color={activity.color} onPress={save} />
      <GhostButton label="Back" color={activity.color} onPress={() => navigation.goBack()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  handRow: { flexDirection: 'row', gap: 8 },
  handChip: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    paddingVertical: 9,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  handText: { fontSize: 12, fontWeight: '700', color: colors.inkSoft },
  pad: {
    height: 150,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  padText: { color: colors.white, fontSize: 19, fontWeight: '800' },
  statRow: { flexDirection: 'row', gap: space.sm },

  gameBox: {
    height: 220,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameHint: { color: colors.inkSoft, fontSize: 13, fontWeight: '600' },
  dot: { position: 'absolute', width: 52, height: 52, borderRadius: 26 },
});
