# STEMM Lab — Mobile Application (CSE3MAD Assessment 4)

STEMM Lab turns real-world physical activities into game-based Science,
Technology, Engineering, Mathematics and Medicine (STEMM) learning experiences
for upper-primary and lower-high-school students. Teams complete hands-on
challenges, capture data with the phone's sensors, GPS, camera and timers, and
compete on a leaderboard.

Built with **React Native + Expo (SDK 53)** and runnable from **VS Code via
Expo Go**.

---

## 1. Getting started

### Prerequisites
- **Node.js 18+** and npm
- The **Expo Go** app on your phone (iOS App Store / Google Play)
- VS Code (recommended) — phone and computer must be on the **same Wi-Fi**

### Install & run

```bash
# from the project root (the folder containing this README)
npm install

# align native package versions with your installed Expo SDK / Expo Go
npx expo install --fix

# start the dev server
npx expo start
```

A QR code appears in the terminal. **Scan it with Expo Go** (Android: scan in the
Expo Go app; iOS: scan with the Camera app). The app loads on your device.

> **If Expo Go reports an SDK mismatch:** Expo Go always uses the latest SDK.
> Create a fresh project with the current SDK and copy this code in:
> ```bash
> npx create-expo-app@latest stemm-lab-fresh
> ```
> Then copy the `src/` folder and `App.js` into it, merge the `dependencies`
> from this `package.json`, and run `npx expo install --fix`.

---

## 2. How to use the app

1. **App start-up** — enter your team name, each member's first name and your
   year level. The app assigns a unique **Team Discriminator** (e.g. `KQbefore-481`).
2. **Activities** — the home screen lists all seven activities, grouped into
   *Engineering Challenges* and *Health & Medical Sciences*.
3. **Run an activity** — each screen has an overview, instructions, an
   interactive measurement tool (sensor / timer / mic), a write-up table, a
   GPS tag, a video attach option and a 1–5 star rating.
4. **Save results** — each activity computes a 0–100 score and stores it.
5. **Leaderboard** — see how your team ranks against others.
6. **Team** — review your team details and result history, or reset the team.

---

## 3. The seven activities

| # | Activity | Device capability used |
|---|----------|------------------------|
| 1 | Parachute Drop Challenge | Timer + physics calculations (velocity, acceleration, drag, g-force) |
| 2 | Sound Pollution Hunter | Microphone metering (approx. dB) |
| 3 | Hand Fan Challenge | Force estimate from stiffness × bend angle |
| 4 | Earthquake-Resistant Structure | Accelerometer (shake magnitude) |
| 5 | Human Performance Lab | Accelerometer (movement smoothness) |
| 6 | Reaction Board Challenge | Touch timing + coordination mini-game |
| 7 | Breathing Pace Trainer | Tap-counter + animated breathing pacer |

All activities support GPS location tagging and video capture/upload.

---

## 4. Project architecture

```
stemm-lab/
├── App.js                  # entry point: providers + navigation
├── app.json                # Expo config + permissions
└── src/
    ├── theme/               # design tokens (colours, spacing, type)
    ├── data/                # activity metadata
    ├── utils/               # calculations + AsyncStorage wrapper
    ├── services/            # Firebase integration stub
    ├── context/             # TeamContext (global state)
    ├── components/          # shared UI + activity building blocks
    └── screens/             # start-up, home, leaderboard, team
        └── activities/      # the 7 activity screens
```

The codebase keeps a clear separation of **components**, **services** and
**screens**, with no hard-coded credentials.

---

## 5. Data storage

The app currently stores teams and results **on-device** with
`@react-native-async-storage/async-storage`, so it runs fully offline for
demos and marking. For the assessment's SQLite/Relational requirement, the
storage layer in `src/utils/storage.js` is isolated behind a small API
(`loadTeam`, `saveResult`, …) and can be swapped for `expo-sqlite` without
touching the screens.

---

## 6. Firebase integration

`src/services/firebase.js` contains a documented, ready-to-fill stub. Firebase
is **not** wired up by default because it requires your own project
credentials, and the rubric forbids committing API keys.

The three Firebase technologies and why each is selected:

- **Authentication** — anonymous sign-in gives every team a stable identity
  without asking young students for passwords.
- **Cloud Firestore** — stores team profiles and activity results so the
  leaderboard can sync live across devices.
- **Test Lab** — runs the built APK across real Android devices to check the
  sensor and camera features behave on hardware the team doesn't own.

To enable: create a Firebase project, add `expo install firebase`, paste your
config into a `.env` file (read via `app.config.js` / `expo-constants`), and
follow the commented steps in `firebase.js`.

---

## 7. Limitations & future improvements

- Microphone "dB" is a relative approximation, not a calibrated reading.
- Leaderboard uses sample teams until Firestore sync is enabled.
- Future work: live multi-device leaderboard, SQLite migration, push
  notifications for timed challenges, and AdMob.

---

*Built for La Trobe University CSE3MAD Assessment 4.*
# mymadassingment
