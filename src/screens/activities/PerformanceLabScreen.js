// Activity 5 — Human Performance Lab (Medical Science + Biomechanics)
// Uses the accelerometer to measure how smoothly the body moves.

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import { getActivity } from '../../data/activities';
import { useTeam } from '../../context/TeamContext';
import { shakeMagnitude, average, round } from '../../utils/calculations';
import {
  Screen, Card, SectionTitle, Body, PrimaryButton, GhostButton,
  InfoBox, StatTile, Steps, Field,
} from '../../components/UI';
import {
  ActivityHeader, TrialTable, GpsTag, VideoAttach, Reflection, RatingRow,
} from '../../components/ActivityKit';
import { colors, space, radius, type } from '../../theme/theme';

const activity = getActivity('performance');
const RECORD_MS = 8000;
const MOVEMENTS = ['Slow arm raise', 'Side reach & hold', 'Controlled lunge'];

export default function PerformanceLabScreen({ navigation }) {
  const { recordResult } = useTeam();

  const [movement, setMovement] = useState(0);
  const [recording, setRecording] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [live, setLive] = useState(0);
  const [smoothness, setSmoothness] = useState(0);
  const [peak, setPeak] = useState(0);
  const subRef = useRef(null);
  const samplesRef = useRef([]);
  const tickRef = useRef(null);

  useEffect(() => {
    return () => {
      if (subRef.current) subRef.current.remove();
      clearInterval(tickRef.current);
    };
  }, []);

  function record() {
    samplesRef.current = [];
    setPeak(0);
    setRecording(true);
    setCountdown(Math.round(RECORD_MS / 1000));
    Accelerometer.setUpdateInterval(50);
    subRef.current = Accelerometer.addListener((data) => {
      const m = shakeMagnitude(data);
      samplesRef.current.push(m);
      setLive(m);
      setPeak((p) => Math.max(p, m));
    });
    tickRef.current = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    setTimeout(() => {
      if (subRef.current) subRef.current.remove();
      subRef.current = null;
      clearInterval(tickRef.current);
      setRecording(false);
      setSmoothness(average(samplesRef.current));
      setLive(0);
    }, RECORD_MS);
  }

  // Smoothness score: a calmer (lower) average gives a higher score.
  const smoothScore = smoothness > 0
    ? Math.max(20, Math.min(100, Math.round(100 - smoothness * 35)))
    : 0;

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
    if (smoothness === 0) {
      return Alert.alert('Record a movement', 'Complete at least one movement recording.');
    }
    recordResult('performance', {
      score: smoothScore, prediction, reflection, rating, gps, video,
      data: { movement: MOVEMENTS[movement], smoothness: round(smoothness, 3), peak: round(peak, 3) },
      trials: rows,
    });
    Alert.alert('Results saved', `Your team earned ${smoothScore} points!`, [
      { text: 'Back to activities', onPress: () => navigation.navigate('Home') },
    ]);
  }

  return (
    <Screen>
      <ActivityHeader activity={activity} />

      <Card>
        <SectionTitle color={activity.color}>Overview</SectionTitle>
        <Body>
          Investigate how the body moves by measuring the speed and smoothness
          of controlled movements. Smoother movement shows better coordination.
        </Body>
      </Card>

      <Card>
        <SectionTitle color={activity.color}>Instructions</SectionTitle>
        <Steps
          items={[
            'Hold the phone firmly in one hand.',
            'Choose a movement and tap “Record”.',
            'Perform the movement slowly and smoothly for 8 seconds.',
            'Review your smoothness score and try to improve it.',
          ]}
        />
      </Card>

      {/* --- Movement picker --- */}
      <Card accent={activity.color}>
        <SectionTitle color={activity.color}>Choose a movement</SectionTitle>
        <View style={styles.movWrap}>
          {MOVEMENTS.map((m, i) => (
            <Pressable
              key={m}
              onPress={() => setMovement(i)}
              style={[styles.movChip, movement === i && { backgroundColor: activity.color }]}
            >
              <Text style={[styles.movText, movement === i && { color: colors.white }]}>
                {m}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.bigVal, { color: activity.color }]}>
          {recording ? `${countdown}s` : smoothScore || '—'}
        </Text>
        <Text style={styles.bigLabel}>
          {recording ? 'recording…' : smoothScore ? 'smoothness score' : 'not measured yet'}
        </Text>
        <View style={styles.meterTrack}>
          <View
            style={[
              styles.meterFill,
              { width: `${Math.min(100, live * 60)}%`, backgroundColor: activity.color },
            ]}
          />
        </View>
        <PrimaryButton
          label={recording ? 'Keep moving smoothly…' : 'Record movement'}
          color={activity.color}
          onPress={record}
          disabled={recording}
        />
        {smoothness > 0 && !recording && (
          <View style={styles.statRow}>
            <StatTile value={round(smoothness, 2)} unit="m/s²" label="Avg movement" color={activity.color} />
            <StatTile value={round(peak, 2)} unit="m/s²" label="Peak jerk" color={activity.color} />
          </View>
        )}
      </Card>

      {/* --- Write-up --- */}
      <Card>
        <SectionTitle color={activity.color}>Write-up: movement attempts</SectionTitle>
        <Field
          label="Which movement is hardest to keep smooth?"
          value={prediction}
          onChangeText={setPrediction}
          placeholder="Your prediction…"
          multiline
        />
        <TrialTable
          rowLabels={['Attempt 1', 'Attempt 2', 'Attempt 3']}
          columns={[
            { key: 'predict', label: 'Predict', type: 'text' },
            { key: 'result', label: 'Smoothness score', type: 'number' },
          ]}
          rows={rows}
          onChange={updateRow}
        />
      </Card>

      <InfoBox title="Discussion — biomechanics" color={activity.color}>
        Muscles and joints work together to create movement. Faster movements
        often reduce control, while smoother movements show better coordination.
        The phone's sensors measure how quickly and smoothly the body moves,
        helping you understand biomechanics and fatigue.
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
  movWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  movChip: {
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.line,
  },
  movText: { fontSize: 12, fontWeight: '700', color: colors.inkSoft },
  bigVal: { ...type.display, fontSize: 46, textAlign: 'center', marginTop: space.sm },
  bigLabel: { fontSize: 11, fontWeight: '700', color: colors.inkSoft, textAlign: 'center' },
  meterTrack: { height: 12, borderRadius: 6, backgroundColor: colors.bg, overflow: 'hidden' },
  meterFill: { height: 12, borderRadius: 6 },
  statRow: { flexDirection: 'row', gap: space.sm },
});
