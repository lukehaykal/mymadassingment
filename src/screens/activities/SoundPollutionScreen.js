// Activity 2 — Sound Pollution Hunter (Environmental Science)
// Uses the microphone (expo-av metering) to measure approximate sound levels.

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Audio } from 'expo-av';
import { getActivity } from '../../data/activities';
import { useTeam } from '../../context/TeamContext';
import { soundBand, average } from '../../utils/calculations';
import {
  Screen, Card, SectionTitle, Body, PrimaryButton, GhostButton,
  InfoBox, StatTile, Steps, Field,
} from '../../components/UI';
import {
  ActivityHeader, TrialTable, GpsTag, VideoAttach, Reflection, RatingRow,
} from '../../components/ActivityKit';
import { colors, space, radius, type } from '../../theme/theme';

const activity = getActivity('sound');
const MEASURE_MS = 4000;
// Map dBFS metering (negative) to an approximate SPL-style reading.
const toApproxDb = (metering) =>
  Math.round(Math.max(0, Math.min(130, (metering ?? -100) + 100)));

export default function SoundPollutionScreen({ navigation }) {
  const { recordResult } = useTeam();

  const [measuring, setMeasuring] = useState(false);
  const [live, setLive] = useState(0);
  const [peak, setPeak] = useState(0);
  const [avg, setAvg] = useState(0);
  const recRef = useRef(null);
  const samplesRef = useRef([]);

  useEffect(() => {
    return () => {
      // Clean up any active recording when leaving the screen.
      if (recRef.current) recRef.current.stopAndUnloadAsync().catch(() => {});
    };
  }, []);

  async function measure() {
    try {
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        return Alert.alert('Microphone needed', 'Allow microphone access to measure sound.');
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });

      const recording = new Audio.Recording();
      const options = {
        ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
        isMeteringEnabled: true,
      };
      await recording.prepareToRecordAsync(options);
      recRef.current = recording;
      samplesRef.current = [];
      setMeasuring(true);
      setPeak(0);

      recording.setProgressUpdateInterval(100);
      recording.setOnRecordingStatusUpdate((status) => {
        if (status.isRecording && status.metering != null) {
          const db = toApproxDb(status.metering);
          samplesRef.current.push(db);
          setLive(db);
          setPeak((p) => Math.max(p, db));
        }
      });
      await recording.startAsync();

      setTimeout(async () => {
        try {
          await recording.stopAndUnloadAsync();
        } catch (e) {}
        recRef.current = null;
        setMeasuring(false);
        setAvg(average(samplesRef.current));
        setLive(0);
      }, MEASURE_MS);
    } catch (e) {
      setMeasuring(false);
      Alert.alert('Measurement failed', String(e.message || e));
    }
  }

  const band = soundBand(peak);

  // --- write-up ---
  const [rows, setRows] = useState([
    { action: 'Dropping a book', predict: '', db: '' },
    { action: '', predict: '', db: '' },
    { action: '', predict: '', db: '' },
  ]);
  const updateRow = (i, key, val) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [key]: val } : row)));

  const [prediction, setPrediction] = useState('');
  const [reflection, setReflection] = useState('');
  const [rating, setRating] = useState(0);
  const [gps, setGps] = useState(null);
  const [video, setVideo] = useState(null);

  function save() {
    if (peak === 0) {
      return Alert.alert('Measure first', 'Take at least one sound measurement.');
    }
    // Score rewards completing the comparison and tagging zones.
    const filled = rows.filter((r) => r.db).length;
    const score = Math.min(100, 40 + filled * 15 + (gps ? 15 : 0));
    recordResult('sound', {
      score, prediction, reflection, rating, gps, video,
      data: { peakDb: peak, avgDb: avg },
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
          Measure and compare sound levels from different classroom actions.
          Map the loud and quiet zones around your room.
        </Body>
      </Card>

      <Card>
        <SectionTitle color={activity.color}>Instructions</SectionTitle>
        <Steps
          items={[
            'Choose an action (dropping objects, talking, walking, stamping).',
            'Tap “Measure” and perform the action for 4 seconds.',
            'Record the peak sound level and the location.',
            'Repeat for different actions and compare.',
          ]}
        />
      </Card>

      {/* --- Sound meter --- */}
      <Card accent={activity.color}>
        <SectionTitle color={activity.color}>Sound meter</SectionTitle>
        <Text style={[styles.bigDb, { color: activity.color }]}>
          {measuring ? live : peak}
          <Text style={styles.dbUnit}> approx dB</Text>
        </Text>
        <View style={styles.meterTrack}>
          <View
            style={[
              styles.meterFill,
              {
                width: `${Math.min(100, (measuring ? live : peak) / 1.3)}%`,
                backgroundColor: activity.color,
              },
            ]}
          />
        </View>
        <PrimaryButton
          label={measuring ? 'Listening… (4s)' : 'Measure sound'}
          color={activity.color}
          onPress={measure}
          disabled={measuring}
        />
        {peak > 0 && !measuring && (
          <View style={styles.statRow}>
            <StatTile value={peak} unit="dB" label="Peak" color={activity.color} />
            <StatTile value={avg} unit="dB" label="Average" color={activity.color} />
          </View>
        )}
        {peak > 0 && (
          <View style={[styles.bandBox, { backgroundColor: colors[band.tone] + '18' }]}>
            <Text style={[styles.bandText, { color: colors[band.tone] }]}>
              {band.label}
            </Text>
          </View>
        )}
        <Body>
          Readings are an approximate, relative scale — phone microphones are not
          calibrated like a professional sound meter.
        </Body>
      </Card>

      {/* --- Write-up --- */}
      <Card>
        <SectionTitle color={activity.color}>Write-up: noise comparison</SectionTitle>
        <Field
          label="Predict which action will be loudest"
          value={prediction}
          onChangeText={setPrediction}
          placeholder="Your prediction…"
          multiline
        />
        <TrialTable
          rowLabels={['Action 1', 'Action 2', 'Action 3']}
          columns={[
            { key: 'action', label: 'Action', type: 'text' },
            { key: 'predict', label: 'Predict', type: 'text' },
            { key: 'db', label: 'Result (dB)', type: 'number' },
          ]}
          rows={rows}
          onChange={updateRow}
        />
      </Card>

      <InfoBox title="Discussion — sound and hearing" color={activity.color}>
        Sound intensity changes with energy and surfaces. Prolonged loud noise
        can harm hearing and concentration. Conversation (30–60 dB) is safe, but
        repeated exposure above 85 dB can damage hearing over time.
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
  bigDb: { ...type.display, fontSize: 46, textAlign: 'center' },
  dbUnit: { fontSize: 15, fontWeight: '700', color: colors.inkSoft },
  meterTrack: {
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  meterFill: { height: 14, borderRadius: 7 },
  statRow: { flexDirection: 'row', gap: space.sm },
  bandBox: { borderRadius: radius.sm, padding: space.sm, alignItems: 'center' },
  bandText: { fontWeight: '800', fontSize: 13 },
});
