const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const readingSchema = new Schema(
  {
    // Machine identifiers
    machineId: { type: String },
    labId: { type: String },
    instituteId: { type: String },

    // Raw sensor data
    temperature: { type: Number },
    current: { type: Number },
    power: { type: Number },

    accelerometer: {
      x: { type: Number },
      y: { type: Number },
      z: { type: Number },
    },

    gyro: {
      x: { type: Number },
      y: { type: Number },
      z: { type: Number },
    },

    rpm: { type: Number },

    // Auto-generated fields
    vibration: { type: Number },
    status: { type: String, enum: ['OFF', 'IDLE', 'RUNNING', 'FAULT'] },
    healthScore: { type: Number }
  },
  {
    strict: false,
    timestamps: true,
  }
);


//
// 🔥 PREPROCESSING HOOK – AUTO-CALCULATE vibration, status, healthScore
//
readingSchema.pre('save', function () {
  const reading = this;

  // 1️⃣ Calculate vibration (accelerometer magnitude - gravity)
  if (reading.accelerometer) {
    const ax = reading.accelerometer.x || 0;
    const ay = reading.accelerometer.y || 0;
    const az = reading.accelerometer.z || 0;

    const magnitude = Math.sqrt(ax * ax + ay * ay + az * az);
    reading.vibration = Math.abs(magnitude - 1); // assuming 1g gravity
  } else {
    reading.vibration = 0;
  }

  // 2️⃣ Calculate status (RUNNING / IDLE / OFF)
  const rpm = reading.rpm || 0;
  const current = reading.current || 0;

  if (rpm > 200 && current > 0.3) {
    reading.status = "RUNNING";
  } else if (current > 0.3 && rpm <= 200) {
    reading.status = "IDLE";
  } else if (rpm <= 20 && current <= 0.2) {
    reading.status = "OFF";
  } else {
    reading.status = "FAULT";
  }

  // 3️⃣ Calculate health score
  const temp = reading.temperature || 0;
  const vib = reading.vibration || 0;
  const cur = reading.current || 0;

  let score = 100;

  // Temperature penalty
  if (temp > 70) score -= (temp - 70) * 1.5;

  // Vibration penalty
  if (vib > 0.5) score -= (vib - 0.5) * 20;

  // Current overload penalty
  if (cur > 7) score -= (cur - 7) * 2;

  if (score < 0) score = 0;
  if (score > 100) score = 100;

  reading.healthScore = Math.round(score);

  // next();
});

module.exports = model('Reading', readingSchema);
