import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import DoctorProfile from "@/models/doctorProfile";
import User from "@/models/user";

const allowedFields = new Set([
  "name",
  "specialization",
  "qualifications",
  "yearsOfExperience",
  "licenseNumber",
  "hospitalOrClinic",
  "location",
  "bio",
  "consultationFee",
  "availability",
  "timezone",
  "isVerified",
  "isActive",
]);

export async function PATCH(request: NextRequest, context: any) {
  try {
    const { params } = context as { params: { id: string } };
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid doctor id" }, { status: 400 });
    }

    const body = await request.json();
    const updatePayload: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(body)) {
      if (allowedFields.has(key)) {
        updatePayload[key] = value;
      }
    }

    if (Object.keys(updatePayload).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    await connectDB();

    const doctorProfile = await DoctorProfile.findById(id);
    if (!doctorProfile) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    if (typeof updatePayload.name === "string") {
      await User.findByIdAndUpdate(doctorProfile.userId, { name: updatePayload.name });
    }

    if (typeof updatePayload.isActive === "boolean") {
      await User.findByIdAndUpdate(doctorProfile.userId, { isActive: updatePayload.isActive });
    }

    Object.assign(doctorProfile, updatePayload);
    await doctorProfile.save();

    return NextResponse.json({
      id: String(doctorProfile._id),
      userId: String(doctorProfile.userId),
      name: doctorProfile.name,
      specialization: doctorProfile.specialization,
      qualifications: doctorProfile.qualifications,
      yearsOfExperience: doctorProfile.yearsOfExperience,
      licenseNumber: doctorProfile.licenseNumber,
      hospitalOrClinic: doctorProfile.hospitalOrClinic,
      location: doctorProfile.location,
      bio: doctorProfile.bio,
      consultationFee: doctorProfile.consultationFee,
      availability: doctorProfile.availability,
      timezone: doctorProfile.timezone,
      isVerified: doctorProfile.isVerified,
      isActive: doctorProfile.isActive,
      updatedAt: doctorProfile.updatedAt,
    });
  } catch (error) {
    console.error(`PATCH /api/doctors/${context.params.id} error`, error);
    return NextResponse.json({ error: "Failed to update doctor" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: any) {
  try {
    const { params } = context as { params: { id: string } };
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid doctor id" }, { status: 400 });
    }

    await connectDB();
    const doctorProfile = await DoctorProfile.findById(id);

    if (!doctorProfile) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    doctorProfile.isActive = false;
    await doctorProfile.save();
    await User.findByIdAndUpdate(doctorProfile.userId, { isActive: false });

    return NextResponse.json({ message: "Doctor deactivated" });
  } catch (error) {
    console.error(`DELETE /api/doctors/${context.params.id} error`, error);
    return NextResponse.json({ error: "Failed to deactivate doctor" }, { status: 500 });
  }
}

