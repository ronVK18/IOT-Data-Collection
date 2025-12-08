// models/failureEvent.js
const mongoose = require("mongoose");

const failureEventSchema = new mongoose.Schema(
  {
    machineId: { type: String, required: true, index: true },
    ts: { type: Date, default: Date.now, index: true },

    failureType: { type: String, default: "MODEL_ANOMALY" },
    severity: { type: String, default: "HIGH" },

    anomalyScore: { type: Number },
    sensors: { type: Object }, // snapshot of sensor readings
  },
  {
    versionKey: false,
  }
);

module.exports = mongoose.model("FailureEvent", failureEventSchema);
