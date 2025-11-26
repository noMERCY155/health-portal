import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Prescription from "@/models/prescription";
import "@/models/doctorProfile";
import "@/models/user";

export async function GET(_request: Request, context: any) {
  const { params } = context as { params: { id: string } };
  const { id } = params;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid prescription id" }, { status: 400 });
    }

    await connectDB();

    const prescription = await Prescription.findById(id)
      .populate({
        path: "doctorId",
        select: "name specialization hospitalOrClinic location",
      })
      .populate({
        path: "patientId",
        select: "name email",
      })
      .populate({
        path: "appointmentId",
        select: "scheduledFor status",
      })
      .lean<any>();

    if (!prescription) {
      return NextResponse.json({ error: "Prescription not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: String(prescription._id),
      instructions: prescription.instructions,
      createdAt: prescription.createdAt,
      updatedAt: prescription.updatedAt,
      doctor: prescription.doctorId
        ? {
            name: (prescription.doctorId as any).name,
            specialization: (prescription.doctorId as any).specialization,
            hospitalOrClinic: (prescription.doctorId as any).hospitalOrClinic,
            location: (prescription.doctorId as any).location,
          }
        : null,
      patient: prescription.patientId
        ? {
            name: (prescription.patientId as any).name,
            email: (prescription.patientId as any).email,
          }
        : null,
      appointment: prescription.appointmentId
        ? {
            scheduledFor: (prescription.appointmentId as any).scheduledFor,
            status: (prescription.appointmentId as any).status,
          }
        : null,
    });
  } catch (error) {
    console.error(`GET /api/public/prescriptions/${id} error`, error);
    return NextResponse.json(
      { error: "Failed to load prescription" },
      { status: 500 }
    );
  }
}

