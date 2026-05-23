// Shared building blocks specific to activity screens:
// coloured header, editable trial table, GPS tagging, video attach, reflection.

import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { colors, space, radius, type } from '../theme/theme';
import { Card, Field, Pill, SectionTitle } from './UI';

/** Coloured banner shown at the top of every activity screen. */
export function ActivityHeader({ activity }) {
  return (
    <View style={[styles.header, { backgroundColor: activity.color }]}>
      <Text style={styles.headerIcon}>{activity.icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.headerEyebrow}>
          ACTIVITY {activity.number} · {activity.group.toUpperCase()}
        </Text>
        <Text style={styles.headerTitle}>{activity.title}</Text>
        <Text style={styles.headerCategory}>{activity.category}</Text>
      </View>
    </View>
  );
}

/**
 * Editable "write-up" table. columns is an array of { key, label, type }.
 * rows is state held by the parent; onChange(rowIndex, key, value) updates it.
 */
export function TrialTable({ columns, rows, onChange, rowLabels }) {
  return (
    <View style={styles.table}>
      <View style={[styles.tRow, styles.tHead]}>
        <View style={[styles.tCell, styles.tLabelCell]}>
          <Text style={styles.tHeadText}>Trial</Text>
        </View>
        {columns.map((c) => (
          <View key={c.key} style={styles.tCell}>
            <Text style={styles.tHeadText}>{c.label}</Text>
          </View>
        ))}
      </View>
      {rows.map((row, i) => (
        <View key={i} style={styles.tRow}>
          <View style={[styles.tCell, styles.tLabelCell]}>
            <Text style={styles.tRowLabel}>{rowLabels[i]}</Text>
          </View>
          {columns.map((c) => (
            <View key={c.key} style={styles.tCell}>
              <Field
                value={String(row[c.key] ?? '')}
                onChangeText={(v) => onChange(i, c.key, v)}
                placeholder="—"
                keyboardType={c.type === 'number' ? 'decimal-pad' : 'default'}
                style={styles.tInput}
              />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** Captures and displays a GPS location tag for the result. */
export function GpsTag({ gps, onCapture }) {
  const [busy, setBusy] = useState(false);

  async function capture() {
    setBusy(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location needed', 'Allow location access to tag this activity.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      onCapture({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        at: new Date().toISOString(),
      });
    } catch (e) {
      Alert.alert('Could not get location', String(e.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Pressable style={styles.tagRow} onPress={capture} disabled={busy}>
      <Text style={styles.tagIcon}>📍</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.tagLabel}>GPS location tag</Text>
        <Text style={styles.tagValue}>
          {gps
            ? `${gps.lat.toFixed(4)}, ${gps.lng.toFixed(4)}`
            : busy
            ? 'Getting location…'
            : 'Tap to tag where you did this activity'}
        </Text>
      </View>
      {gps ? <Pill label="Tagged" tone="success" /> : <Pill label="Add" />}
    </Pressable>
  );
}

/** Records or picks a short video as supporting evidence. */
export function VideoAttach({ video, onAttach }) {
  async function record() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera needed', 'Allow camera access to record a video.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      videoMaxDuration: 30,
      quality: 0.5,
    });
    if (!res.canceled) onAttach(res.assets[0].uri);
  }

  async function pick() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.5,
    });
    if (!res.canceled) onAttach(res.assets[0].uri);
  }

  return (
    <View style={styles.tagRow}>
      <Text style={styles.tagIcon}>🎥</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.tagLabel}>Activity video</Text>
        <Text style={styles.tagValue} numberOfLines={1}>
          {video ? 'Video attached ✓' : 'Record or upload a clip of your test'}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Pressable onPress={record} style={styles.miniBtn}>
          <Text style={styles.miniBtnText}>Record</Text>
        </Pressable>
        <Pressable onPress={pick} style={styles.miniBtn}>
          <Text style={styles.miniBtnText}>Upload</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Free-text reflection field for the write-up. */
export function Reflection({ value, onChange }) {
  return (
    <Card>
      <SectionTitle>Team reflection</SectionTitle>
      <Field
        value={value}
        onChangeText={onChange}
        placeholder="Were you right? Any surprises? What would you change?"
        multiline
        numberOfLines={4}
        style={{ minHeight: 90, textAlignVertical: 'top' }}
      />
    </Card>
  );
}

/** Star-style 1–5 rating row (the brief asks teams to rate each activity). */
export function RatingRow({ rating, onRate }) {
  return (
    <View style={styles.rateRow}>
      <Text style={styles.tagLabel}>Rate this activity</Text>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => onRate(n)}>
            <Text style={{ fontSize: 26 }}>{n <= rating ? '⭐' : '☆'}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  headerIcon: { fontSize: 40 },
  headerEyebrow: { ...type.tiny, color: '#FFFFFFCC', marginBottom: 2 },
  headerTitle: { fontSize: 19, fontWeight: '800', color: colors.white },
  headerCategory: { fontSize: 12, color: '#FFFFFFDD', marginTop: 2, fontWeight: '600' },

  table: { borderRadius: radius.sm, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  tRow: { flexDirection: 'row' },
  tHead: { backgroundColor: colors.primary },
  tCell: { flex: 1, padding: 5, justifyContent: 'center' },
  tLabelCell: { flex: 1.1, backgroundColor: colors.bg },
  tHeadText: { color: colors.white, fontSize: 11, fontWeight: '800', textAlign: 'center' },
  tRowLabel: { fontSize: 12, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  tInput: { paddingVertical: 7, textAlign: 'center', fontSize: 13 },

  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tagIcon: { fontSize: 22 },
  tagLabel: { fontSize: 13, fontWeight: '800', color: colors.ink },
  tagValue: { fontSize: 12, color: colors.inkSoft, marginTop: 1 },

  miniBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.sm,
  },
  miniBtnText: { color: colors.white, fontSize: 12, fontWeight: '700' },

  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
