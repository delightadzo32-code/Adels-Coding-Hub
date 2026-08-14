import mongoose, { Schema, models } from "mongoose";

const PaymentSchema = new Schema({
  subscriptionId: { type: Schema.Types.ObjectId, ref: "Subscription", required: true },
  parentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true, min: 1 },
  paymentMethod: { type: String, enum: ["Mobile Money", "Bank Transfer", "Cash"], required: true },
  transactionReference: { type: String, required: true, trim: true },
  billingMonth: { type: String, required: true },
  status: { type: String, enum: ["Submitted", "Approved", "Rejected"], default: "Submitted" },
  verifiedBy: { type: Schema.Types.ObjectId, ref: "User" },
  verifiedAt: Date,
}, { timestamps: true });

export const Payment = models.Payment || mongoose.model("Payment", PaymentSchema);
