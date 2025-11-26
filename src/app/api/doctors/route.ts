import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/user";
import DoctorProfile from "@/models/doctorProfile";
import bcrypt from "bcryptjs";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const includeInactive = request.nextUrl.searchParams.get("includeInactive") === "true";

    const doctorQuery = includeInactive ? {} : { isActive: true };
    const doctors = await DoctorProfile.find(doctorQuery)
      .sort({ name: 1 })
      .lean();

    const userIds = doctors.map((doctor) => doctor.userId);
    const users = await User.find({ _id: { $in: userIds } }, "email isActive").lean();
    const usersById = new Map(users.map((user) => [String(user._id), user]));

    return NextResponse.json(
      doctors.map((doctor) => ({
        id: String(doctor._id),
        userId: String(doctor.userId),
        name: doctor.name,
        specialization: doctor.specialization,
        qualifications: doctor.qualifications,
        yearsOfExperience: doctor.yearsOfExperience,
        licenseNumber: doctor.licenseNumber,
        hospitalOrClinic: doctor.hospitalOrClinic,
        location: doctor.location,
        bio: doctor.bio,
        consultationFee: doctor.consultationFee,
        isVerified: doctor.isVerified,
        isActive: doctor.isActive,
        email: usersById.get(String(doctor.userId))?.email ?? null,
        userIsActive: usersById.get(String(doctor.userId))?.isActive ?? null,
        createdAt: doctor.createdAt,
        updatedAt: doctor.updatedAt,
      }))
    );
  } catch (error) {
    console.error("GET /api/doctors error", error);
    return NextResponse.json({ error: "Failed to fetch doctors" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      email,
      password,
      specialization,
      qualifications,
      yearsOfExperience,
      licenseNumber,
      hospitalOrClinic,
      location,
      bio,
      consultationFee,
      availability = [],
      timezone = "UTC",
    } = body;

    if (
      !name ||
      !email ||
      !password ||
      !specialization ||
      !qualifications ||
      typeof yearsOfExperience !== "number" ||
      !licenseNumber ||
      !hospitalOrClinic ||
      !location ||
      !bio ||
      typeof consultationFee !== "number"
    ) {
      return NextResponse.json({ error: "Missing required doctor fields" }, { status: 400 });
    }

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "doctor",
      isActive: true,
    });

    const doctorProfile = await DoctorProfile.create({
      userId: user._id,
      name,
      specialization,
      qualifications,
      yearsOfExperience,
      licenseNumber,
      hospitalOrClinic,
      location,
      bio,
      consultationFee,
      availability,
      timezone,
      isVerified: false,
      isActive: true,
    });

    return NextResponse.json(
      {
        id: String(doctorProfile._id),
        userId: String(user._id),
        name,
        email,
        specialization,
        qualifications,
        yearsOfExperience,
        licenseNumber,
        hospitalOrClinic,
        location,
        bio,
        consultationFee,
        availability,
        timezone,
        isVerified: doctorProfile.isVerified,
        isActive: doctorProfile.isActive,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/doctors error", error);
    return NextResponse.json({ error: "Failed to create doctor" }, { status: 500 });
  }
}

export async function PUT() {
  return NextResponse.json(
    { error: "Use PATCH /api/doctors/[id] for updates" },
    { status: 405 }
  );
}


