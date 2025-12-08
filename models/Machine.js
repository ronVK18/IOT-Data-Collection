const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const machineSchema = new Schema(
  {
    machineId: { type: String },
    machineName: { type: String },
    // e.g., "LATHE_01", "CNC_02"
    description: { type: String },
    modelUrl: { type: String },
    name: { type: String },
    // User-friendly name: "Lathe Machine  1"

    type: { type: String },
    // e.g. "Lathe", "CNC", "Milling", "Welding"

    labId: { type: String },
    // e.g. "LAB_01"

    instituteId: { type: String },
    // e.g. "ITI_DELHI"
    // 🌍 Location (GPS coordinates)
    location: {
      lat: { type: Number }, // latitude
      long: { type: Number }, // longitude
    },
    // 🔥 Remaining Useful Life (predicted by AI later)
    // in HOURS or DAYS (define how you want)
    remainingUsefulLife: { type: Number },
    manufacturer: { type: String },
    modelNumber: { type: String },

    installDate: { type: Date },

    ratedPowerKw: { type: Number },
    // for energy analytics

    maintenanceIntervalDays: { type: Number, default: 30 },
    // e.g. preventive maintenance every 30 days

    lastMaintenanceDate: { type: Date },
    nextMaintenanceDate: { type: Date },

    criticality: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM",
    },

    // Optional: keep a reference to last known reading
    lastStatus: { type: String },
    lastHealthScore: { type: Number },
    lastUpdatedAt: { type: Date },
    webViewUrl: { type: String },
    // URL to view machine dashboard in web app
  },
  { timestamps: true }
);

module.exports = model("Machine", machineSchema);
