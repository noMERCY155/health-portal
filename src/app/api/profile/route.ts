import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/user";
import Profile from "@/models/profile";
import DoctorProfile from "@/models/doctorProfile";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const user = await User.findById(session.user.id).lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const profile = await Profile.findOne({ userId: user._id }).lean();
    const doctorProfile = user.role === "doctor" ? await DoctorProfile.findOne({ userId: user._id }).lean() : null;

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
      profile: profile || null,
      doctorProfile: doctorProfile || null,
    });
  } catch (error) {
    console.error("GET /api/profile error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      profile: profileData,
      doctorProfile: doctorData,
    }: {
      name?: string;
      profile?: {
        phone?: string;
        dateOfBirth?: string;
        address?: string;
        emergencyContact?: string;
        bloodGroup?: string;
        specialConditions?: string;
      };
      doctorProfile?: {
        specialization?: string;
        qualifications?: string;
        yearsOfExperience?: number;
        licenseNumber?: string;
        hospitalOrClinic?: string;
        location?: string;
        bio?: string;
      };
    } = body;

    await connectDB();

    // Update basic user info
    if (typeof name === "string" && name.trim().length > 0) {
      await User.findByIdAndUpdate(session.user.id, { name });
    }

    // Upsert profile
    if (profileData) {
      const toUpdate: any = { ...profileData };
      if (toUpdate.dateOfBirth) {
        toUpdate.dateOfBirth = new Date(toUpdate.dateOfBirth);
      }
      await Profile.findOneAndUpdate(
        { userId: session.user.id },
        { $set: toUpdate, $setOnInsert: { userId: session.user.id } },
        { upsert: true }
      );
    }

    // Upsert doctor profile only if user is a doctor
    const user = await User.findById(session.user.id);
    if (user?.role === "doctor" && doctorData) {
      const updateSet: Record<string, any> = { ...doctorData };
      const updateSetOnInsert: Record<string, any> = { userId: session.user.id };

      // Avoid conflicting operators on the same path
      if (!Object.prototype.hasOwnProperty.call(updateSet, "specialization")) {
        updateSetOnInsert.specialization = "General";
      }

      const updateDoc: Record<string, any> = {};
      if (Object.keys(updateSet).length > 0) updateDoc.$set = updateSet;
      if (Object.keys(updateSetOnInsert).length > 0) updateDoc.$setOnInsert = updateSetOnInsert;

      await DoctorProfile.findOneAndUpdate(
        { userId: session.user.id },
        updateDoc,
        { upsert: true }
      );
    }

    return NextResponse.json({ message: "Profile updated" });
  } catch (error) {
    console.error("PUT /api/profile error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
