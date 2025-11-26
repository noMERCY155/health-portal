import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/appointment";
import DoctorProfile from "@/models/doctorProfile";

const statusValues = new Set(["pending", "confirmed", "completed", "cancelled"]);

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const query: Record<string, unknown> = {};
    const { searchParams } = request.nextUrl;
    const status = searchParams.get("status");

    if (status) {
      if (!statusValues.has(status)) {
        return NextResponse.json({ error: "Invalid status filter" }, { status: 400 });
      }
      query.status = status;
    }

    if (session.user.role === "patient") {
      query.patientId = session.user.id;
    } else if (session.user.role === "doctor") {
      const profile = await DoctorProfile.findOne({ userId: session.user.id }).select("_id");
      if (!profile) {
        return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });
      }
      query.doctorId = profile._id;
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

    const appointments = await Appointment.find(query)
      .sort({ scheduledFor: 1 })
      .populate("doctorId", "name specialization userId")
      .populate("patientId", "name email")
      .lean();

    return NextResponse.json(
      appointments.map((appointment) => ({
        id: String(appointment._id),
        patient: appointment.patientId
          ? {
              id: String((appointment.patientId as any)._id),
              name: (appointment.patientId as any).name,
              email: (appointment.patientId as any).email,
            }
          : null,
        doctor: appointment.doctorId
          ? {
              id: String((appointment.doctorId as any)._id),
              name: (appointment.doctorId as any).name,
              specialization: (appointment.doctorId as any).specialization,
              userId: String((appointment.doctorId as any).userId),
            }
          : null,
        scheduledFor: appointment.scheduledFor,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
        reason: appointment.reason ?? "",
        status: appointment.status,
        notes: appointment.notes ?? "",
        createdAt: appointment.createdAt,
        updatedAt: appointment.updatedAt,
      }))
    );
  } catch (error) {
    console.error("GET /api/appointments error", error);
    return NextResponse.json({ error: "Failed to fetch appointments" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { doctorId, scheduledFor, reason } = body;

    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return NextResponse.json({ error: "Valid doctorId is required" }, { status: 400 });
    }

    if (!scheduledFor) {
      return NextResponse.json({ error: "scheduledFor is required" }, { status: 400 });
    }

    const scheduledDate = new Date(scheduledFor);
    if (Number.isNaN(scheduledDate.getTime())) {
      return NextResponse.json({ error: "Invalid scheduledFor date" }, { status: 400 });
    }

  const dateOnly = scheduledDate.toISOString().slice(0, 10);
  const timeOnly = scheduledDate.toISOString().slice(11, 16);

    await connectDB();
  await Appointment.updateMany(
    { date: { $exists: false }, scheduledFor: { $type: "date" } },
    [
      {
        $set: {
          date: {
            $dateToString: { format: "%Y-%m-%d", date: "$scheduledFor", timezone: "UTC" },
          },
          timeSlot: {
            $dateToString: { format: "%H:%M", date: "$scheduledFor", timezone: "UTC" },
          },
        },
      },
    ]
  ).catch(() => undefined);
    const doctorProfile = await DoctorProfile.findById(doctorId);

    if (!doctorProfile || !doctorProfile.isActive) {
      return NextResponse.json({ error: "Doctor not available" }, { status: 404 });
    }

    let patientId = session.user.id;
    if (session.user.role === "admin" && body.patientId) {
      if (!mongoose.Types.ObjectId.isValid(body.patientId)) {
        return NextResponse.json({ error: "Invalid patientId" }, { status: 400 });
      }
      patientId = body.patientId;
    } else if (session.user.role !== "patient") {
      return NextResponse.json(
        { error: "Only patients (or admins on behalf of patients) can book appointments" },
        { status: 403 }
      );
    }

    const appointment = await Appointment.create({
      patientId,
      doctorId,
      scheduledFor: scheduledDate,
    date: dateOnly,
    timeSlot: timeOnly,
      reason,
      status: "pending",
    });

    return NextResponse.json(
      {
        id: String(appointment._id),
        patientId: String(appointment.patientId),
        doctorId: String(appointment.doctorId),
        scheduledFor: appointment.scheduledFor,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
        reason: appointment.reason ?? "",
        status: appointment.status,
        notes: appointment.notes ?? "",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/appointments error", error);
    return NextResponse.json({ error: "Failed to create appointment" }, { status: 500 });
  }
}

