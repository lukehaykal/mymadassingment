// Activity 3 — Hand Fan Challenge (Physics – Air Movement)
// Estimates the bending force on paper/card from stiffness and bend angle.

import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { getActivity } from '../../data/activities';
import { useTeam } from '../../context/TeamContext';
import { fanForce, STIFFNESS } from '../../utils/calculations';
import {
  Screen, Card, SectionTitle, Body, PrimaryButton, GhostButton,
  InfoBox, StatTile, Steps, NumberField, Field,
} from '../../components/UI';
import {
  ActivityHeader, TrialTable, GpsTag, VideoAttach, Reflection, RatingRow,
} from '../../components/ActivityKit';
import { colors, space, radius, type } from '../../theme/theme';

const activity = getActivity('fan');

export default function HandFanScreen({ navigation }) {
  const { recordResult } = useTeam();

  const [matIndex, setMatIndex] = useState(0);
  const [bend, setBend] = useState('30');
  const material = STIFFNESS[matIndex];
  const result = fanForce({ stiffness: material.k, bendDegrees: bend });

  const [rows, setRows] = useState([
    { design: '1 cm folds', distance: '30', bend: '' },
    { design: 'No folds', distance: '30', bend: '' },
    { design: '', distance: '', bend: '' },
  ]);
  const updateRow = (i, key, val) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [key]: val } : row)));

  const [prediction, setPrediction] = useState('');
  const [reflection, setReflection] = useState('');
  const [rating, setRating] = useState(0);
  const [gps, setGps] = useState(null);
  const [video, setVideo] = useState(null);

  function save() {
    const filled = rows.filter((r) => r.bend).length;
    if (filled === 0) {
      return Alert.alert('Record a result', 'Measure the bend for at least one design.');
    }
    const score = Math.min(100, 40 + filled * 20);
    recordResult('fan', {
      score, prediction, reflection, rating, gps, video,
      data: { material: material.name, k: material.k, bend, force: result.force },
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
          Test how moving air affects flexible materials. Estimate the force
          applied using the stiffness of the material and the bend angle.
        </Body>
      </Card>

      <Card>
        <SectionTitle color={activity.color}>Instructions</SectionTitle>
        <Steps
          items={[
            'Stand the paper or card upright on a table.',
            'Fan air towards it from 15, 30 and 45 cm away.',
            'Measure the bend angle in degrees for each design.',
            'Repeat with stiffer materials and compare.',
          ]}
        />
      </Card>

      {/* --- Force estimator --- */}
      <Card accent={activity.color}>
        <SectionTitle color={activity.color}>Force estimator</SectionTitle>
        <Body>Pick a material — each has a stiffness coefficient k (N/rad).</Body>
        <View style={styles.matWrap}>
          {STIFFNESS.map((m, i) => (
            <Pressable
              key={m.name}
              onPress={() => setMatIndex(i)}
              style={[styles.matChip, matIndex === i && { backgroundColor: activity.color }]}
            >
              <Text style={[styles.matText, matIndex === i && { color: colors.white }]}>
                {m.name}
              </Text>
              <Text style={[styles.matK, matIndex === i && { color: '#FFFFFFCC' }]}>
                k = {m.k}
              </Text>
            </Pressable>
          ))}
        </View>
        <NumberField label="Observed bend angle (degrees)" value={bend} onChangeText={setBend} />
        <View style={styles.statRow}>
          <StatTile value={result.thetaRad} unit="rad" label="Bend angle" color={activity.color} />
          <StatTile value={result.force} unit="N" label="Estimated force" color={activity.color} />
        </View>
        <Body>
          Force ≈ k × θ, where θ is the bend angle in radians. Stiffer materials
          need much more force to bend the same amount.
        </Body>
      </Card>

      {/* --- Write-up --- */}
      <Card>
        <SectionTitle color={activity.color}>Write-up: fan designs</SectionTitle>
        <Field
          label="Predict which design moves the paper most"
          value={prediction}
          onChangeText={setPrediction}
          placeholder="Your prediction…"
          multiline
        />
        <TrialTable
          rowLabels={['Design 1', 'Design 2', 'Design 3']}
          columns={[
            { key: 'design', label: 'Design', type: 'text' },
            { key: 'distance', label: 'Distance (cm)', type: 'number' },
            { key: 'bend', label: 'Bend (°)', type: 'number' },
          ]}
          rows={rows}
          onChange={updateRow}
        />
      </Card>

      <InfoBox title="Discussion — moving air and force" color={activity.color}>
        Moving air applies a force to objects in its path. Paper bends because it
        is flexible (plasticity), and repeated bending can weaken it. The bend
        angle under a steady fan speed tells you how much force the air applied.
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
  matWrap: { gap: 8 },
  matChip: {
    backgroundColor: colors.bg,
    borderRadius: radius.sm,
    padding: space.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.line,
  },
  matText: { fontSize: 13, fontWeight: '700', color: colors.ink },
  matK: { fontSize: 13, fontWeight: '700', color: colors.inkSoft },
  statRow: { flexDirection: 'row', gap: space.sm },
});
