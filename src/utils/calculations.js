// Physics + maths helpers for STEMM Lab.
// Formulas follow the activity brief so High School calculations match the worksheet.

export const G = 9.8; // m/s^2

const round = (n, dp = 2) => {
  if (!isFinite(n)) return 0;
  const f = Math.pow(10, dp);
  return Math.round(n * f) / f;
};

/**
 * Parachute Drop calculations.
 * height in metres, time in seconds, mass in kg.
 */
export function parachuteCalc({ height, time, mass }) {
  const h = Number(height) || 0;
  const t = Number(time) || 0;
  const m = Number(mass) || 0;

  const finalVelocity = t > 0 ? h / t : 0; // dropped from rest
  const acceleration = t > 0 ? finalVelocity / t : 0; // initial velocity = 0
  const netForce = m * acceleration;
  const weight = m * G;
  const dragForce = weight - netForce;

  return {
    finalVelocity: round(finalVelocity),
    acceleration: round(acceleration),
    netForce: round(netForce),
    weight: round(weight),
    dragForce: round(dragForce),
  };
}

/**
 * G-force on impact.
 * impactSpeed (m/s), contactTime (s), and optional reboundTime (s) for a bounce.
 */
export function gForceCalc({ impactSpeed, contactTime, reboundTime }) {
  const v = Number(impactSpeed) || 0;
  const tc = Number(contactTime) || 0;
  const tUp = Number(reboundTime) || 0;

  const vUp = tUp > 0 ? G * tUp : 0;
  const deltaV = v + vUp; // vUp is 0 when there is no bounce
  const gForce = tc > 0 ? deltaV / tc / G : 0;

  return {
    bounced: tUp > 0,
    upwardVelocity: round(vUp),
    deltaV: round(deltaV),
    gForce: round(gForce, 1),
  };
}

/** Plain-language injury banding for a g-force value. */
export function gForceBand(g) {
  if (g <= 5) return { label: 'No injury', tone: 'success' };
  if (g <= 10) return { label: 'Possible bruising or strains', tone: 'warning' };
  if (g <= 30) return { label: 'Serious injuries possible', tone: 'warning' };
  if (g <= 50) return { label: 'High risk of severe injury', tone: 'danger' };
  return { label: 'Life-threatening', tone: 'danger' };
}

/** Hand Fan force estimate: F = k * theta, theta in radians. */
export function fanForce({ stiffness, bendDegrees }) {
  const k = Number(stiffness) || 0;
  const theta = ((Number(bendDegrees) || 0) * Math.PI) / 180;
  return { thetaRad: round(theta, 3), force: round(k * theta, 3) };
}

export const STIFFNESS = [
  { name: 'Thin printer paper', k: 0.05 },
  { name: 'Standard card stock', k: 0.2 },
  { name: 'Thin cardboard', k: 0.5 },
  { name: 'Corrugated cardboard', k: 2.5 },
];

/** Plain-language banding for a measured sound level (approx dB). */
export function soundBand(db) {
  if (db < 30) return { label: 'No risk to hearing', tone: 'success' };
  if (db < 60) return { label: 'Safe for long periods', tone: 'success' };
  if (db < 85) return { label: 'Generally safe', tone: 'warning' };
  if (db < 100) return { label: 'Hearing damage possible', tone: 'danger' };
  if (db < 120) return { label: 'Serious damage in minutes', tone: 'danger' };
  return { label: 'Immediate damage risk', tone: 'danger' };
}

/** Average of a numeric array. */
export const average = (arr) => {
  const nums = (arr || []).map(Number).filter((n) => isFinite(n));
  if (!nums.length) return 0;
  return round(nums.reduce((a, b) => a + b, 0) / nums.length);
};

/**
 * Accelerometer magnitude deviation from rest (1g), used as a "movement index".
 * Returns m/s^2 of shake. Sensor data x/y/z is in units of g.
 */
export function shakeMagnitude({ x, y, z }) {
  const mag = Math.sqrt(x * x + y * y + z * z); // in g
  return round(Math.abs(mag - 1) * G, 3); // deviation converted to m/s^2
}

export { round };
