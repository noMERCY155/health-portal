import mongoose, { Schema, Document } from "mongoose";

export interface IProfile extends Document {
  userId: mongoose.Types.ObjectId;
  phone?: string;
  dateOfBirth?: Date;
  address?: string;
  emergencyContact?: string;
  bloodGroup?:
    | "A+"
    | "A-"
    | "B+"
    | "B-"
    | "AB+"
    | "AB-"
    | "O+"
    | "O-";
  specialConditions?: string; // free-form notes like diabetes, asthma, etc.
  createdAt: Date;
  updatedAt: Date;
}

const ProfileSchema = new Schema<IProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", unique: true, required: true },
    phone: { type: String },
    dateOfBirth: { type: Date },
    address: { type: String },
    emergencyContact: { type: String },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    specialConditions: { type: String },
  },
  { timestamps: true }
);

ProfileSchema.index({ userId: 1 }, { unique: true });

export default mongoose.models.Profile || mongoose.model<IProfile>("Profile", ProfileSchema);
