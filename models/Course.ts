import mongoose, { Schema, models } from "mongoose";

const OfferingSchema = new Schema({
  mode: { type: String, enum: ["online", "in-person"], required: true },
  monthlyPrice: { type: Number, required: true, min: 1 },
  durationMonths: { type: Number, default: 3, min: 1 },
  sessionsPerWeek: { type: Number, default: 2, min: 1 },
  hoursPerSession: { type: Number, default: 2, min: 1 },
  schedule: { type: String, required: true },
  capacity: { type: Number, default: 20, min: 1 },
  location: { type: String, default: "Shared after enrolment" },
  isActive: { type: Boolean, default: true },
});

const CourseSchema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  shortDescription: { type: String, required: true },
  description: { type: String, required: true },
  imageUrl: { type: String, required: true },
  minAge: { type: Number, required: true },
  maxAge: { type: Number, required: true },
  level: { type: String, enum: ["Beginner", "Intermediate"], default: "Beginner" },
  learningOutcomes: [{ type: String }],
  color: { type: String, default: "#18a999" },
  published: { type: Boolean, default: true },
  offerings: [OfferingSchema],
}, { timestamps: true });

export const Course = models.Course || mongoose.model("Course", CourseSchema);
