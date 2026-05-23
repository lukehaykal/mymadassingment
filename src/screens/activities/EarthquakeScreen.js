// Activity 4 — Earthquake-Resistant Structure (Engineering + Earth Science)
// Uses the accelerometer to measure how much a structure shakes.

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import { getActivity } from '../../data/activities';
import { useTeam } from '../../context/TeamContext';
import { shakeMagnitude, average } from '../../utils/calculations';
import {
  Screen, Card, SectionTitle, Body, PrimaryButton, GhostButton,
  InfoBox, StatTile, Steps, Field,
} from '../../components/UI';
import {
  ActivityHeader, TrialTable, GpsTag, VideoAttach, Reflection, RatingRow,
} from '../../components/ActivityKit';
import { colors, space, radius, type } from '../../theme/theme';

const activity = getActivity('earthquake');
const RECORD_MS = 5000;

export default function EarthquakeScreen({ navigation }) {
  const { recordResult } = useTeam();

  const [recording, setRecording] = useState(false);
  const [live, setLive] = useState(0);
  const [maxShake, setMaxShake] = useState(0);
  const [avgShake, setAvgShake] = useState(0);
  const subRef = useRef(null);
  const samplesRef = useRef([]);

  useEffect(() => () => subRef.current && subRef.current.remove(), []);

  function record() {
    samplesRef.current = [];
    setMaxShake(0);
    setRecording(true);
    Accelerometer.setUpdateInterval(50);
    subRef.current = Accelerometer.addListener((data) => {
      const m = shakeMagnitude(data);
      samplesRef.current.push(m);
      setLive(m);
      setMaxShake((p) => Math.max(p, m));
    });
    setTimeout(() => {
      if (subRef.current) subRef.current.remove();
      subRef.current = null;
      setRecording(false);
      setAvgShake(average(samplesRef.current));
      setLive(0);
    }, RECORD_MS);
  }

  const [rows, setRows] = useState([
    { design: '4 folds + 4 pillars', max: '', notes: '' },
    { design: '', max: '', notes: '' },
    { design: '', max: '', notes: '' },
  ]);
  const updateRow = (i, key, val) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [key]: val } : row)));

  const [prediction, setPrediction] = useState('');
  const [reflection, setReflection] = useState('');
  const [rating, setRating] = useState(0);
  const [gps, setGps] = useState(null);
  const [video, setVideo] = useState(null);

  function save() {
    if (maxShake === 0) {
      return Alert.alert('Record a shake test', 'Use the recorder while shaking the table.');
    }
    // Less shake = a better structure = a higher score.
    const score = Math.max(20, Math.min(100, Math.round(100 - maxShake * 8)));
    recordResult('earthquake', {
      score, prediction, reflection, rating, gps, video,
      data: { maxShake, avgShake },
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
          Design a structure that withstands vibration, simulating an
          earthquake. Modify it to reduce how much the phone on top shakes.
        </Body>
      </Card>

      <Card>
        <SectionTitle color={activity.color}>Instructions</SectionTitle>
        <Steps
          items={[
            'Build an anti-vibration layer by folding paper or card.',
            'Place a flat platform on top, then the phone in the centre.',
            'Tap “Record” and gently shake the table for 5 seconds.',
            'Add more pillars or folds and test again to reduce movement.',
          ]}
        />
      </Card>

      {/* --- Vibration recorder --- */}
      <Card accent={activity.color}>
        <SectionTitle color={activity.color}>Vibration recorder</SectionTitle>
        <Text style={[styles.bigVal, { color: activity.color }]}>
          {(recording ? live : maxShake).toFixed(2)}
          <Text style={styles.unit}> m/s²</Text>
        </Text>
        <View style={styles.meterTrack}>
          <View
            style={[
              styles.meterFill,
              {
                width: `${Math.min(100, (recording ? live : maxShake) * 8)}%`,
                backgroundColor: activity.color,
              },
            ]}
          />
        </View>
        <PrimaryButton
          label={recording ? 'Recording… (5s)' : 'Record shake test'}
          color={activity.color}
          onPress={record}
          disabled={recording}
        />
        {maxShake > 0 && !recording && (
          <View style={styles.statRow}>
            <StatTile value={maxShake.toFixed(2)} unit="m/s²" label="Peak shake" color={activity.color} />
            <StatTile value={avgShake.toFixed(2)} unit="m/s²" label="Average shake" color={activity.color} />
          </View>
        )}
        <Body>A lower peak shake means a stronger, better-engineered structure.</Body>
      </Card>

      {/* --- Write-up --- */}
      <Card>
        <SectionTitle color={activity.color}>Write-up: structure designs</SectionTitle>
        <Field
          label="Predict which design shakes the least"
          value={prediction}
          onChangeText={setPrediction}
          placeholder="Your prediction…"
          multiline
        />
        <TrialTable
          rowLabels={['Design 1', 'Design 2', 'Design 3']}
          columns={[
            { key: 'design', label: 'Design', type: 'text' },
            { key: 'max', label: 'Peak (m/s²)', type: 'number' },
            { key: 'notes', label: 'Notes', type: 'text' },
          ]}
          rows={rows}
          onChange={updateRow}
        />
      </Card>

      <InfoBox title="Discussion — earthquakes and engineering" color={activity.color}>
        Earthquakes cause ground vibrations that can collapse poorly designed
        structures. Engineers design buildings to absorb and spread out that
        energy safely — using flexible joints, cross-bracing and strong
        foundations.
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
  bigVal: { ...type.display, fontSize: 44, textAlign: 'center' },
  unit: { fontSize: 15, fontWeight: '700', color: colors.inkSoft },
  meterTrack: { height: 14, borderRadius: 7, backgroundColor: colors.bg, overflow: 'hidden' },
  meterFill: { height: 14, borderRadius: 7 },
  statRow: { flexDirection: 'row', gap: space.sm },
});
