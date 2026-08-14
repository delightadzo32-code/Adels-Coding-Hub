import mongoose, { Schema, models } from "mongoose";

const LearnerSchema = new Schema({
  parentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  fullName: { type: String, required: true, trim: true },
  dateOfBirth: { type: Date, required: true },
  school: { type: String, trim: true },
  experienceLevel: { type: String, enum: ["New to coding", "Some experience", "Confident coder"], default: "New to coding" },
}, { timestamps: true });

export const Learner = models.Learner || mongoose.model("Learner", LearnerSchema);
