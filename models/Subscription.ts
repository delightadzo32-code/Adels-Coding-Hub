import mongoose, { Schema, models } from "mongoose";

const SubscriptionSchema = new Schema({
  parentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  learnerId: { type: Schema.Types.ObjectId, ref: "Learner", required: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  offeringId: { type: Schema.Types.ObjectId, required: true },
  deliveryMode: { type: String, enum: ["online", "in-person"], required: true },
  agreedMonthlyPrice: { type: Number, required: true },
  status: { type: String, enum: ["Pending Payment", "Payment Submitted", "Active", "Completed", "Cancelled", "Expired"], default: "Pending Payment" },
}, { timestamps: true });

SubscriptionSchema.index({ learnerId: 1, courseId: 1, status: 1 });
export const Subscription = models.Subscription || mongoose.model("Subscription", SubscriptionSchema);
