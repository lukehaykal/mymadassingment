// Activity 1 — Parachute Drop Challenge (Engineering + Physics)
// Tap-timer for fall time, full physics calculations and g-force on impact.

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { getActivity } from '../../data/activities';
import { useTeam } from '../../context/TeamContext';
import { parachuteCalc, gForceCalc, gForceBand, round } from '../../utils/calculations';
import {
  Screen, Card, SectionTitle, Heading, Body, PrimaryButton, GhostButton,
  NumberField, InfoBox, StatTile, Steps, Field,
} from '../../components/UI';
import {
  ActivityHeader, TrialTable, GpsTag, VideoAttach, Reflection, RatingRow,
} from '../../components/ActivityKit';
import { colors, space, radius, type } from '../../theme/theme';

const activity = getActivity('parachute');

export default function ParachuteDropScreen({ navigation }) {
  const { recordResult } = useTeam();

  // --- fall timer ---
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0);
  const intRef = useRef(null);
  useEffect(() => () => clearInterval(intRef.current), []);

  function toggleTimer() {
    if (running) {
      clearInterval(intRef.current);
      setRunning(false);
    } else {
      startRef.current = Date.now();
      setElapsed(0);
      setRunning(true);
      intRef.current = setInterval(
        () => setElapsed((Date.now() - startRef.current) / 1000),
        20
      );
    }
  }

  // --- measurements ---
  const [height, setHeight] = useState('1.0');
  const [mass, setMass] = useState('0.20');
  const [contactTime, setContactTime] = useState('0.05');
  const [reboundTime, setReboundTime] = useState('');

  const calc = parachuteCalc({ height, time: elapsed, mass });
  const g = gForceCalc({
    impactSpeed: calc.finalVelocity,
    contactTime,
    reboundTime,
  });
  const band = gForceBand(g.gForce);

  // --- write-up table (3 prototypes) ---
  const [rows, setRows] = useState([
    { design: 'No parachute', time: '', land: '' },
    { design: '', time: '', land: '' },
    { design: '', time: '', land: '' },
  ]);
  const updateRow = (i, key, val) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [key]: val } : row)));

  const [prediction, setPrediction] = useState('');
  const [reflection, setReflection] = useState('');
  const [rating, setRating] = useState(0);
  const [gps, setGps] = useState(null);
  const [video, setVideo] = useState(null);

  function scoreRun() {
    // Reward a slow, safe landing: low velocity and low g-force score higher.
    const base = 100 - calc.finalVelocity * 14 - g.gForce * 2.5;
    return Math.max(15, Math.min(100, Math.round(base)));
  }

  function save() {
    if (elapsed === 0) {
      return Alert.alert('Time the drop first', 'Use the timer to record a fall time.');
    }
    const score = scoreRun();
    recordResult('parachute', {
      score, prediction, reflection, rating, gps, video,
      data: { height, mass, time: round(elapsed), ...calc, gForce: g.gForce },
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
          Design, build and test a parachute for a small toy to reduce its
          landing speed and impact force. Iterate up to three prototypes within
          the time and material limits.
        </Body>
      </Card>

      <Card>
        <SectionTitle color={activity.color}>Equipment</SectionTitle>
        <Body>
          Small toy · table or elevated surface · paper or plastic · string ·
          scissors · tape · this phone.
        </Body>
      </Card>

      <Card>
        <SectionTitle color={activity.color}>Instructions</SectionTitle>
        <Steps
          items={[
            'Drop the toy with no parachute and time the fall (baseline).',
            'Build a parachute using the materials provided.',
            'Drop from the same height and time the fall again.',
            'Redesign and test up to three prototypes within 20 minutes.',
            'Record results, attach a video and write your reflection.',
          ]}
        />
      </Card>

      {/* --- Live fall timer --- */}
      <Card accent={activity.color}>
        <SectionTitle color={activity.color}>Drop timer</SectionTitle>
        <Text style={styles.bigTimer}>{elapsed.toFixed(2)}s</Text>
        <PrimaryButton
          label={running ? 'Stop — it landed' : 'Start — drop now'}
          color={running ? colors.danger : activity.color}
          onPress={toggleTimer}
        />
        <Body>Tap “Start” as you release the toy, “Stop” the instant it lands.</Body>
      </Card>

      {/* --- Inputs --- */}
      <Card>
        <SectionTitle color={activity.color}>Measurements</SectionTitle>
        <NumberField label="Drop height (m)" value={height} onChangeText={setHeight} />
        <NumberField label="Toy mass (kg)" value={mass} onChangeText={setMass} />
      </Card>

      {/* --- Physics results --- */}
      <Card>
        <SectionTitle color={activity.color}>Calculated results</SectionTitle>
        <View style={styles.statRow}>
          <StatTile value={calc.finalVelocity} unit="m/s" label="Final velocity" color={activity.color} />
          <StatTile value={calc.acceleration} unit="m/s²" label="Acceleration" color={activity.color} />
        </View>
        <View style={styles.statRow}>
          <StatTile value={calc.weight} unit="N" label="Weight" color={activity.color} />
          <StatTile value={calc.netForce} unit="N" label="Net force" color={activity.color} />
          <StatTile value={calc.dragForce} unit="N" label="Drag force" color={activity.color} />
        </View>
        <Body>
          Final velocity = distance ÷ time. Drag force = weight − net force. A
          bigger drag force means a slower, safer landing.
        </Body>
      </Card>

      {/* --- G-force --- */}
      <Card>
        <SectionTitle color={activity.color}>G-force on impact</SectionTitle>
        <NumberField
          label="Contact time (s) — from slow-motion video"
          value={contactTime}
          onChangeText={setContactTime}
        />
        <NumberField
          label="Time to top of bounce (s) — leave blank if no bounce"
          value={reboundTime}
          onChangeText={setReboundTime}
        />
        <View style={styles.statRow}>
          <StatTile value={g.gForce} unit="g" label="G-force" color={activity.color} />
          <StatTile
            value={g.bounced ? 'Yes' : 'No'}
            label="Bounced?"
            color={activity.color}
          />
        </View>
        <View style={[styles.bandBox, { backgroundColor: colors[band.tone] + '18' }]}>
          <Text style={[styles.bandText, { color: colors[band.tone] }]}>
            {g.gForce} g — {band.label}
          </Text>
        </View>
      </Card>

      {/* --- Write-up --- */}
      <Card>
        <SectionTitle color={activity.color}>Write-up: prototypes</SectionTitle>
        <Field
          label="Predict which parachute design will be best"
          value={prediction}
          onChangeText={setPrediction}
          placeholder="Your prediction…"
          multiline
        />
        <TrialTable
          rowLabels={['Test 1', 'Test 2', 'Test 3']}
          columns={[
            { key: 'design', label: 'Design', type: 'text' },
            { key: 'time', label: 'Fall (s)', type: 'number' },
            { key: 'land', label: 'Landed in zone?', type: 'text' },
          ]}
          rows={rows}
          onChange={updateRow}
        />
      </Card>

      <InfoBox title="Discussion — parachutes and forces" color={activity.color}>
        Gravity pulls objects downward so they speed up as they fall. A parachute
        increases air resistance (drag) which acts upward and slows the fall. A
        slower fall means less force at landing — a safer touch-down. Engineers
        improve designs through repeated testing.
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
  bigTimer: { ...type.display, fontSize: 44, color: colors.ink, textAlign: 'center', fontVariant: ['tabular-nums'] },
  statRow: { flexDirection: 'row', gap: space.sm },
  bandBox: { borderRadius: radius.sm, padding: space.sm, alignItems: 'center' },
  bandText: { fontWeight: '800', fontSize: 13 },
});
