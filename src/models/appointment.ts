import mongoose, { Document, Schema } from "mongoose";

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface IAppointment extends Document {
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  scheduledFor: Date;
  date: string;
  timeSlot: string;
  reason?: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "DoctorProfile", required: true, index: true },
    scheduledFor: { type: Date, required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    reason: { type: String },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
      index: true,
    },
    notes: { type: String },
  },
  { timestamps: true }
);

AppointmentSchema.index({ doctorId: 1, scheduledFor: 1 });
AppointmentSchema.index({ patientId: 1, scheduledFor: 1 });
AppointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 }, { unique: true });

export default mongoose.models.Appointment ||
  mongoose.model<IAppointment>("Appointment", AppointmentSchema);

