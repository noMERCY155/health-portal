import mongoose, { Schema, Document } from "mongoose";

export interface ITimeSlot {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  isAvailable: boolean;
}

export interface IDoctorProfile extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  specialization: string;
  qualifications: string;
  yearsOfExperience: number;
  licenseNumber: string;
  hospitalOrClinic: string;
  location: string;
  bio: string;
  profilePhoto?: string;
  availability: ITimeSlot[];
  timezone: string;
  consultationFee: number;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TimeSlotSchema = new Schema<ITimeSlot>({
  dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  isAvailable: { type: Boolean, default: true }
});

const DoctorProfileSchema = new Schema<IDoctorProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", unique: true, required: true },
    name: { type: String, required: true },
    specialization: { type: String, required: true },
    qualifications: { type: String, required: true },
    yearsOfExperience: { type: Number, required: true, min: 0 },
    licenseNumber: { type: String, required: true },
    hospitalOrClinic: { type: String, required: true },
    location: { type: String, required: true },
    bio: { type: String, required: true },
    profilePhoto: { type: String },
    availability: [TimeSlotSchema],
    timezone: { type: String, default: "UTC" },
    consultationFee: { type: Number, required: true, min: 0 },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

DoctorProfileSchema.index({ userId: 1 }, { unique: true });
DoctorProfileSchema.index({ specialization: 1 });
DoctorProfileSchema.index({ "availability.dayOfWeek": 1 });
DoctorProfileSchema.index({ isVerified: 1 });

export default mongoose.models.DoctorProfile || mongoose.model<IDoctorProfile>("DoctorProfile", DoctorProfileSchema);
