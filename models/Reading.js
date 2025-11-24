const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// Sensor reading schema. Set `strict: false` so unknown/new fields are stored automatically.
const readingSchema = new Schema(
  {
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
  },
  {
    strict: false, // allow storing additional fields not declared above
    timestamps: true,
  }
);

// Export the model
module.exports = model('Reading', readingSchema);
