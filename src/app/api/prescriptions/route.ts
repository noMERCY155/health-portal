import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Prescription from "@/models/prescription";
import DoctorProfile from "@/models/doctorProfile";
import "@/models/appointment";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = request.nextUrl;
    const query: Record<string, unknown> = {};

    if (session.user.role === "patient") {
      if (!mongoose.Types.ObjectId.isValid(session.user.id)) {
        return NextResponse.json([]);
      }
      query.patientId = new mongoose.Types.ObjectId(session.user.id);
    } else if (session.user.role === "doctor") {
      const doctorProfile = await DoctorProfile.findOne({ userId: session.user.id }).select("_id");
      if (!doctorProfile) {
        return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });
      }
      query.doctorId = doctorProfile._id;
    } else if (session.user.role === "admin") {
      const patientId = searchParams.get("patientId");
      const doctorId = searchParams.get("doctorId");

      if (patientId) {
        if (!mongoose.Types.ObjectId.isValid(patientId)) {
          return NextResponse.json({ error: "Invalid patientId filter" }, { status: 400 });
        }
        query.patientId = new mongoose.Types.ObjectId(patientId);
      }
      if (doctorId) {
        if (!mongoose.Types.ObjectId.isValid(doctorId)) {
          return NextResponse.json({ error: "Invalid doctorId filter" }, { status: 400 });
        }
        query.doctorId = new mongoose.Types.ObjectId(doctorId);
      }
    }

    const prescriptions = await Prescription.find(query)
      .sort({ createdAt: -1 })
      .populate("doctorId", "name specialization")
      .populate("patientId", "name email")
      .populate("appointmentId", "scheduledFor status")
      .lean();

    return NextResponse.json(
      prescriptions.map((prescription) => ({
        id: String(prescription._id),
        instructions: prescription.instructions,
        appointment: prescription.appointmentId
          ? {
              id: String((prescription.appointmentId as any)._id),
              scheduledFor: (prescription.appointmentId as any).scheduledFor,
              status: (prescription.appointmentId as any).status,
            }
          : null,
        doctor: prescription.doctorId
          ? {
              id: String((prescription.doctorId as any)._id),
              name: (prescription.doctorId as any).name,
              specialization: (prescription.doctorId as any).specialization,
            }
          : null,
        patient: prescription.patientId
          ? {
              id: String((prescription.patientId as any)._id),
              name: (prescription.patientId as any).name,
              email: (prescription.patientId as any).email,
            }
          : null,
        createdAt: prescription.createdAt,
        updatedAt: prescription.updatedAt,
      }))
    );
  } catch (error) {
    console.error("GET /api/prescriptions error", error);
    return NextResponse.json({ error: "Failed to fetch prescriptions" }, { status: 500 });
  }
}

