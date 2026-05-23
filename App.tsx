// STEMM Lab — application entry point.
// Wires up global state (TeamProvider), navigation, and the start-up gate:
// teams must register before they can reach the main app.

import 'react-native-gesture-handler';
import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { TeamProvider, useTeam } from './src/context/TeamContext';
import { colors } from './src/theme/theme';

import StartupScreen from './src/screens/StartupScreen';
import HomeScreen from './src/screens/HomeScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import TeamScreen from './src/screens/TeamScreen';

import ParachuteDropScreen from './src/screens/activities/ParachuteDropScreen';
import SoundPollutionScreen from './src/screens/activities/SoundPollutionScreen';
import HandFanScreen from './src/screens/activities/HandFanScreen';
import EarthquakeScreen from './src/screens/activities/EarthquakeScreen';
import PerformanceLabScreen from './src/screens/activities/PerformanceLabScreen';
import ReactionBoardScreen from './src/screens/activities/ReactionBoardScreen';
import BreathingPaceScreen from './src/screens/activities/BreathingPaceScreen';

// Import the functions you need from the SDKs you need

import { initializeApp } from "firebase/app";

import { getAnalytics } from "firebase/analytics";

// TODO: Add SDKs for Firebase products that you want to use

// https://firebase.google.com/docs/web/setup#available-libraries

import './firebase.js';
const { firebaseConfig } = require('./firebase.js');

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);



const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Simple emoji-based tab icon (keeps the app dependency-light for Expo Go).
function tabIcon(emoji) {
  return ({ focused }) => (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>
  );
}

// Bottom tabs: the three main areas of the app.
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '800' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line },
        tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'STEMM Lab', tabBarLabel: 'Activities', tabBarIcon: tabIcon('🧪') }}
      />
      <Tab.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
        options={{ tabBarIcon: tabIcon('🏆') }}
      />
      <Tab.Screen
        name="Team"
        component={TeamScreen}
        options={{ tabBarIcon: tabIcon('👥') }}
      />
    </Tab.Navigator>
  );
}

// Native stack: the tabs plus every activity screen, opened from the Home grid.
function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '800' },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="ParachuteDrop" component={ParachuteDropScreen} options={{ title: 'Parachute Drop' }} />
      <Stack.Screen name="SoundPollution" component={SoundPollutionScreen} options={{ title: 'Sound Pollution' }} />
      <Stack.Screen name="HandFan" component={HandFanScreen} options={{ title: 'Hand Fan' }} />
      <Stack.Screen name="Earthquake" component={EarthquakeScreen} options={{ title: 'Earthquake Test' }} />
      <Stack.Screen name="PerformanceLab" component={PerformanceLabScreen} options={{ title: 'Performance Lab' }} />
      <Stack.Screen name="ReactionBoard" component={ReactionBoardScreen} options={{ title: 'Reaction Board' }} />
      <Stack.Screen name="BreathingPace" component={BreathingPaceScreen} options={{ title: 'Breathing Pace' }} />
    </Stack.Navigator>
  );
}

// Decides what to show: a loading spinner, the start-up flow, or the main app.
function Root() {
  const { team, loading } = useTeam();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading STEMM Lab…</Text>
      </View>
    );
  }

  if (!team) {
    return <StartupScreen />;
  }

  return (
    <NavigationContainer>
      <MainNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <TeamProvider>
          <Root />
        </TeamProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    gap: 12,
  },
  loadingText: { color: colors.inkSoft, fontWeight: '700' },
});
