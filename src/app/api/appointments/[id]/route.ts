import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Appointment, { AppointmentStatus } from "@/models/appointment";
import Prescription from "@/models/prescription";

const validStatuses: AppointmentStatus[] = ["pending", "confirmed", "completed", "cancelled"];

export async function PATCH(request: NextRequest, context: any) {
  try {
    const { params } = context as { params: { id: string } };
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const appointmentId = params.id;
    if (!mongoose.Types.ObjectId.isValid(appointmentId)) {
      return NextResponse.json({ error: "Invalid appointment id" }, { status: 400 });
    }

    const body = await request.json();
    const { status, notes, prescription } = body as {
      status?: AppointmentStatus;
      notes?: string;
      prescription?: { instructions: string };
    };

    if (!status && !notes && !prescription) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status supplied" }, { status: 400 });
    }

    await connectDB();
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    if (status) {
      appointment.status = status;
    }

    if (typeof notes === "string") {
      appointment.notes = notes;
    }

    await appointment.save();

    let savedPrescription: (typeof Prescription)["prototype"] | null = null;
    if (prescription?.instructions) {
      savedPrescription = await Prescription.findOneAndUpdate(
        { appointmentId },
        {
          appointmentId,
          patientId: appointment.patientId,
          doctorId: appointment.doctorId,
          instructions: prescription.instructions,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      if (!status) {
        appointment.status = "completed";
        await appointment.save();
      }
    }

    return NextResponse.json({
      id: String(appointment._id),
      patientId: String(appointment.patientId),
      doctorId: String(appointment.doctorId),
      scheduledFor: appointment.scheduledFor,
      reason: appointment.reason ?? "",
      status: appointment.status,
      notes: appointment.notes ?? "",
      prescription: savedPrescription
        ? {
            id: String(savedPrescription._id),
            instructions: savedPrescription.instructions,
            createdAt: savedPrescription.createdAt,
            updatedAt: savedPrescription.updatedAt,
          }
        : null,
    });
  } catch (error) {
    console.error("PATCH /api/appointments/[id] error", error);
    return NextResponse.json({ error: "Failed to update appointment" }, { status: 500 });
  }
}

