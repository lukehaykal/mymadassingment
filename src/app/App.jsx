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
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";

import { TeamProvider, useTeam } from '../context/TeamContext.js';
import { colors } from '../theme/theme.js';
import StartupScreen from '../screens/StartupScreen.js';
import HomeScreen from '../screens/HomeScreen.js';
import LeaderboardScreen from '../screens/LeaderboardScreen.js';
import TeamScreen from '../screens/TeamScreen.js';
import ParachuteDropScreen from '../screens/activities/ParachuteDropScreen.js';
import SoundPollutionScreen from '../screens/activities/SoundPollutionScreen.js';
import HandFanScreen from '../screens/activities/HandFanScreen.js';
import EarthquakeScreen from '../screens/activities/EarthquakeScreen.js';
import PerformanceLabScreen from '../screens/activities/PerformanceLabScreen.js';
import ReactionBoardScreen from '../screens/activities/ReactionBoardScreen.js';
import BreathingPaceScreen from '../screens/activities/BreathingPaceScreen.js';

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use

// https://firebase.google.com/docs/web/setup#available-libraries

import '../../firebase.js';
const { firebaseConfig } = require('../../firebase.js');

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

const auth = getAuth(app);


function loginA() {
  setEmail(email);
  setPassword(password);
  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      //Signed in
      const user = userCredential.user;
      debug("signinEmailPassword", "success", + user.email);
      setloginout('login: ' + user.email);
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      setloginout('login unsuccessful');
      debug("SignedInEmailPasssword: ", errorCode, " ", errorMessage);
    });
}

debug("loginA", "login:", + email + "password:" + password);


function createA() {
  setEmail(email);
  setPassword(pword);
  setCreate('created');
  createUserWithEmailAndPassword(auth, email, pword)
signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      //Signed in
      const user = userCredential.user;
      debug("CreateEmailPassword", "success", + user.email);
      setloginout('Created + login : ' + user.email);
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      setloginout('create unsuccessful');
      debug("CreateEmailPasssword: ", errorCode, " ", errorMessage);
    });
  debug("createA", "created:", + email + "password:" + password);
}

function logoutA() {
  setEmail(email);
  setPassword(pword);
  debug("logoutA", "logout:", + email + "password:" + password);
  signOut(auth);
      then((userCredential) => {
      //Signed in
      const user = userCredential.user;
      debug("SignoutEmailPassword", "success", + user.email);
      setloginout('Signout + login : ' + user.email);
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      setloginout('signout unsuccessful');
      debug("SignoutEmailPasssword: ", errorCode, " ", errorMessage);
    });
  debug("createA", "created:", + email + "password:" + password);
}


function deleteA() {
  setEmail(email);
  setPassword(pword);
  deleteUser(auth.currentUser)
      .then((userCredential) => {
      //Signed in
      debug("DeleteEmailPassword", "success", + user.email);
      setloginout('Delete ' + user.email);
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      setloginout('Delete unsuccessful');
      debug("DeleteEmailPasssword: ", errorCode, " ", errorMessage);
    });

  

  debug("deleteA", "delete:", + email + "password:" + password);
  
}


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
