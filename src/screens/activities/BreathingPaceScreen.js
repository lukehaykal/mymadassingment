// Activity 7 — Breathing Pace Trainer (Medical Science)
// A breath-counter: tap once per breath over a timed window to get breaths/min.
// Includes a guided breathing pacer (animated circle) and a rest vs. exercise
// comparison, matching the brief's "record at rest, exercise, record again".

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getActivity } from '../../data/activities';
import { useTeam } from '../../context/TeamContext';
import {
  Screen, Card, SectionTitle, Body, PrimaryButton, GhostButton,
  InfoBox, StatTile, Steps, Field,
} from '../../components/UI';
import {
  ActivityHeader, TrialTable, GpsTag, VideoAttach, Reflection, RatingRow,
} from '../../components/ActivityKit';
import { colors, space, radius } from '../../theme/theme';

const activity = getActivity('breathing');
const MEASURE_SECONDS = 30; // count breaths for 30 s, then double for breaths/min

// The three measurement stages from the brief's write-up table.
const STAGES = [
  { key: 'rest', label: 'At rest', hint: 'Lie still, phone on chest, breathe normally.' },
  { key: 'ex1', label: 'After jogging', hint: 'Jog on the spot for 1 minute, then measure.' },
  { key: 'ex2', label: 'After star jumps', hint: 'Do 100 star jumps, then measure straight away.' },
];

export default function BreathingPaceScreen({ navigation }) {
  const { recordResult } = useTeam();

  // ---- breath counter ----
  const [stageIndex, setStageIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(MEASURE_SECONDS);
  const [breaths, setBreaths] = useState(0);
  const [results, setResults] = useState({}); // { rest: 12, ex1: 28, ... } breaths/min
  const tickRef = useRef(null);

  useEffect(() => () => clearInterval(tickRef.current), []);

  function startCount() {
    setBreaths(0);
    setSecondsLeft(MEASURE_SECONDS);
    setRunning(true);
    tickRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(tickRef.current);
          setRunning(false);
          // freeze the rate using the latest breath count
          setBreaths((b) => {
            const stageKey = STAGES[stageIndex].key;
            setResults((r) => ({ ...r, [stageKey]: b * (60 / MEASURE_SECONDS) }));
            return b;
          });
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }

  function tapBreath() {
    if (!running) return;
    Haptics.selectionAsync();
    setBreaths((b) => b + 1);
  }

  const liveRate = running
    ? Math.round((breaths / (MEASURE_SECONDS - secondsLeft || 1)) * 60)
    : 0;
  const stage = STAGES[stageIndex];
  const stageResult = results[stage.key];

  // ---- guided breathing pacer (animated circle) ----
  const scale = useRef(new Animated.Value(0.55)).current;
  const [pacing, setPacing] = useState(false);
  const [pacePhase, setPacePhase] = useState('Ready');
  const paceLoop = useRef(null);

  function runPaceCycle() {
    setPacePhase('Breathe in…');
    Animated.timing(scale, { toValue: 1, duration: 4000, useNativeDriver: true }).start(() => {
      setPacePhase('Hold…');
      paceLoop.current = setTimeout(() => {
        setPacePhase('Breathe out…');
        Animated.timing(scale, { toValue: 0.55, duration: 4000, useNativeDriver: true }).start(
          () => {
            paceLoop.current = setTimeout(() => {
              setPacing((on) => {
                if (on) runPaceCycle();
                return on;
              });
            }, 1000);
          }
        );
      }, 1500);
    });
  }

  function togglePacer() {
    if (pacing) {
      setPacing(false);
      clearTimeout(paceLoop.current);
      scale.stopAnimation();
      setPacePhase('Paused');
    } else {
      setPacing(true);
      runPaceCycle();
    }
  }
  useEffect(() => () => clearTimeout(paceLoop.current), []);

  // ---- write-up ----
  const [rows, setRows] = useState([
    { stage: 'Rest', predict: '', result: '' },
    { stage: 'Exercise 1', predict: '', result: '' },
    { stage: 'Exercise 2', predict: '', result: '' },
  ]);
  const updateRow = (i, key, val) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [key]: val } : row)));

  const [prediction, setPrediction] = useState('');
  const [reflection, setReflection] = useState('');
  const [rating, setRating] = useState(0);
  const [gps, setGps] = useState(null);
  const [video, setVideo] = useState(null);

  function save() {
    if (results.rest === undefined) {
      return Alert.alert('Measure first', 'Record at least the resting breathing rate.');
    }
    // Score rewards completing all three stages and showing a clear rest→exercise rise.
    const done = Object.keys(results).length;
    const rise =
      results.rest !== undefined && results.ex2 !== undefined
        ? Math.max(0, results.ex2 - results.rest)
        : 0;
    const score = Math.max(20, Math.min(100, done * 25 + Math.min(25, Math.round(rise))));
    recordResult('breathing', {
      score, prediction, reflection, rating, gps, video,
      data: {
        restRate: results.rest ?? null,
        afterJog: results.ex1 ?? null,
        afterStarJumps: results.ex2 ?? null,
        stagesCompleted: done,
      },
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
          Analyse how breathing changes between rest and exercise. Place the
          phone gently on your chest, then tap once for every breath you take so
          the app can work out your breaths per minute.
        </Body>
      </Card>

      <Card>
        <SectionTitle color={activity.color}>Equipment</SectionTitle>
        <Body>Mobile phone with STEMM Lab app · a flat surface or mat.</Body>
      </Card>

      <Card>
        <SectionTitle color={activity.color}>Instructions</SectionTitle>
        <Steps
          items={[
            'Lie down and place the phone gently on your chest.',
            'Start the counter and tap once for each full breath.',
            'Jog on the spot for 1 minute, then measure again.',
            'Do 100 star jumps, then measure straight away.',
            'Rotate through each team member and compare results.',
          ]}
        />
      </Card>

      {/* --- breath counter --- */}
      <Card accent={activity.color}>
        <SectionTitle color={activity.color}>
          Measure — {stage.label}
        </SectionTitle>
        <Body>{stage.hint}</Body>

        <View style={styles.stageRow}>
          {STAGES.map((s, i) => (
            <Pressable
              key={s.key}
              onPress={() => !running && setStageIndex(i)}
              style={[
                styles.stageChip,
                i === stageIndex && { backgroundColor: activity.color },
                results[s.key] !== undefined && styles.stageDone,
              ]}
            >
              <Text
                style={[
                  styles.stageText,
                  i === stageIndex && { color: colors.white },
                ]}
              >
                {results[s.key] !== undefined ? '✓ ' : ''}
                {s.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={tapBreath}
          disabled={!running}
          style={[
            styles.tapPad,
            { backgroundColor: running ? activity.color : colors.bg },
          ]}
        >
          <Text
            style={[
              styles.tapPadText,
              { color: running ? colors.white : colors.inkSoft },
            ]}
          >
            {running ? 'TAP for each breath' : 'Press start below'}
          </Text>
          <Text
            style={[
              styles.tapPadCount,
              { color: running ? colors.white : colors.inkFaint },
            ]}
          >
            {breaths} breaths
          </Text>
        </Pressable>

        <View style={styles.statRow}>
          <StatTile value={running ? secondsLeft : MEASURE_SECONDS} unit="s" label="Time left" color={activity.color} />
          <StatTile value={running ? liveRate : (stageResult ?? '—')} unit="/min" label="Breathing rate" color={activity.color} />
        </View>

        <PrimaryButton
          label={running ? 'Counting…' : `Start ${MEASURE_SECONDS}s count`}
          color={activity.color}
          onPress={startCount}
          disabled={running}
        />
        {stageResult !== undefined && !running && (
          <InfoBox title={`${stage.label}: ${stageResult} breaths/min`} color={activity.color}>
            Saved. Pick the next stage above, or move on to the write-up.
          </InfoBox>
        )}
      </Card>

      {/* --- guided pacer --- */}
      <Card>
        <SectionTitle color={activity.color}>Guided breathing pacer</SectionTitle>
        <Body>
          Follow the circle to practise a calm, even pace before measuring at
          rest: in for 4 seconds, hold, then out for 4 seconds.
        </Body>
        <View style={styles.pacerBox}>
          <Animated.View
            style={[
              styles.pacerCircle,
              { backgroundColor: activity.color + '33', borderColor: activity.color, transform: [{ scale }] },
            ]}
          />
          <Text style={[styles.pacerPhase, { color: activity.color }]}>{pacePhase}</Text>
        </View>
        <GhostButton
          label={pacing ? 'Stop pacer' : 'Start pacer'}
          color={activity.color}
          onPress={togglePacer}
        />
      </Card>

      {/* --- write-up --- */}
      <Card>
        <SectionTitle color={activity.color}>Write-up: breathing results</SectionTitle>
        <Field
          label="Predict your resting breaths per minute"
          value={prediction}
          onChangeText={setPrediction}
          placeholder="e.g. 12 breaths per minute"
          keyboardType="decimal-pad"
        />
        <TrialTable
          rowLabels={['At rest', 'After exercise 1', 'After exercise 2']}
          columns={[
            { key: 'predict', label: 'Predict (/min)', type: 'number' },
            { key: 'result', label: 'Outcome (/min)', type: 'number' },
          ]}
          rows={rows}
          onChange={updateRow}
        />
      </Card>

      <InfoBox title="Discussion — breathing and exercise" color={activity.color}>
        Breathing rate increases during exercise to supply more oxygen to the
        muscles and clear carbon dioxide. Sensors detect the chest moving,
        helping students visualise breathing patterns and how quickly the body
        recovers afterwards.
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
  stageRow: { flexDirection: 'row', gap: 6 },
  stageChip: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  stageDone: { borderColor: colors.success },
  stageText: { fontSize: 11, fontWeight: '700', color: colors.inkSoft, textAlign: 'center' },

  tapPad: {
    height: 150,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    gap: 6,
  },
  tapPadText: { fontSize: 17, fontWeight: '800' },
  tapPadCount: { fontSize: 14, fontWeight: '700' },
  statRow: { flexDirection: 'row', gap: space.sm },

  pacerBox: {
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pacerCircle: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
  },
  pacerPhase: { fontSize: 16, fontWeight: '800' },
});
