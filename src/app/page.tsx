import Image from "next/image";
import Link from "next/link";
import heroImg from "@/assets/img/heroImg.jpg";
import connectDB from "@/lib/mongodb";
import DoctorProfile from "@/models/doctorProfile";
import Appointment from "@/models/appointment";
import Prescription from "@/models/prescription";

async function fetchDashboardStats() {
  await connectDB();
  const [doctorCount, activeAppointments, prescriptionCount, featuredDoctors] = await Promise.all([
    DoctorProfile.countDocuments({ isActive: true }),
    Appointment.countDocuments({ status: { $in: ["pending", "confirmed"] } }),
    Prescription.countDocuments(),
    DoctorProfile.find({ isActive: true })
      .sort({ isVerified: -1, yearsOfExperience: -1 })
      .limit(3)
      .select("name specialization yearsOfExperience consultationFee bio hospitalOrClinic location")
      .lean(),
  ]);

  return {
    doctorCount,
    activeAppointments,
    prescriptionCount,
    featuredDoctors: featuredDoctors.map((doctor) => ({
      id: String((doctor as any)._id),
      name: doctor.name,
      specialization: doctor.specialization,
      yearsOfExperience: doctor.yearsOfExperience,
      consultationFee: doctor.consultationFee,
      bio: doctor.bio,
      hospitalOrClinic: doctor.hospitalOrClinic ?? "",
      location: doctor.location ?? "",
    })),
  };
}

const workflowSteps = [
  {
    title: "Discover Care",
    text: "Browse available specialists and compare their expertise, experience, and consultation fees.",
  },
  {
    title: "Book & Confirm",
    text: "Secure an appointment in minutes, receive confirmation, and track upcoming visits.",
  },
  {
    title: "Follow Through",
    text: "Complete visits, receive digital prescriptions, and access follow-up instructions anytime.",
  },
];

const testimonials = [
  {
    quote:
      "Scheduling a cardiology visit used to take weeks of phone calls. Health Portal let me book in five minutes and reminded me every step of the way.",
    name: "Rachel S.",
    role: "Patient, Cardiology Clinic",
  },
  {
    quote:
      "We onboarded ten new specialists in less than a day. The dashboard gives us real-time visibility into appointments and outcomes.",
    name: "Dr. Kevin Moore",
    role: "Medical Director",
  },
  {
    quote:
      "Pharmacy fulfillment is smoother than ever. QR prescriptions mean accurate dosages and zero manual paperwork.",
    name: "Sofia L.",
    role: "Lead Pharmacist",
  },
];

const supportPartners = [
  "MetroCare Insurance",
  "WellnessPlus Plans",
  "Global Health Alliance",
  "Trusted Pharmacies Network",
];

export default async function Home() {
  const stats = await fetchDashboardStats();

  return (
    <main className="min-h-screen bg-white text-gray-800">
      {/* Hero Section */}
      <section className="flex flex-col-reverse md:flex-row items-center justify-between gap-10 px-6 md:px-20 py-16 bg-gradient-to-br from-teal-50 to-white">
        <div className="flex-1 text-center md:text-left">
          <span className="inline-flex items-center rounded-full bg-teal-100 px-3 py-1 text-sm font-medium text-teal-700">
            Complete hospital care, seamlessly connected
          </span>
          <h1 className="mt-4 text-4xl md:text-5xl font-bold leading-tight text-teal-900">
            Empower Your Health Journey
            <br />
            with <span className="text-teal-600">Health Portal</span>
          </h1>
          <p className="mt-6 text-lg text-gray-600 md:max-w-xl">
            Coordinate appointments, manage prescriptions, and reach emergency services without the
            friction. Health Portal brings doctors from hospitals nationwide into one connected
            platform built for patients, trusted by clinicians, and orchestrated for hospital teams.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <Link
              href="/doctors"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-teal-600 text-white font-semibold shadow hover:bg-teal-700 transition"
            >
              Find a Specialist
            </Link>
            <Link
              href="/profile"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-teal-200 text-teal-700 font-semibold hover:bg-teal-50 transition"
            >
              Manage Profile
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <div className="bg-white/80 border border-teal-100 rounded-xl p-5 shadow-sm">
              <p className="text-sm text-gray-500">Active Doctors</p>
              <p className="mt-2 text-3xl font-semibold text-teal-700">
                {stats.doctorCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">Hospitals and clinics represented nationwide</p>
            </div>
            <div className="bg-white/80 border border-teal-100 rounded-xl p-5 shadow-sm">
              <p className="text-sm text-gray-500">Upcoming Appointments</p>
              <p className="mt-2 text-3xl font-semibold text-teal-700">
                {stats.activeAppointments}
              </p>
              <p className="mt-1 text-xs text-gray-500">Coordinated visits currently scheduled</p>
            </div>
            <div className="bg-white/80 border border-teal-100 rounded-xl p-5 shadow-sm">
              <p className="text-sm text-gray-500">Prescriptions Issued</p>
              <p className="mt-2 text-3xl font-semibold text-teal-700">
                {stats.prescriptionCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">Digital instructions ready for pharmacy pickup</p>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full">
          <Image
            src={heroImg}
            alt="Patients receiving coordinated care"
            className="rounded-2xl shadow-lg object-cover"
            priority
          />
        </div>
      </section>

      {/* Services */}
      <section className="px-6 md:px-20 py-14 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-semibold text-teal-900">Everything your hospital needs</h2>
          <p className="mt-4 text-gray-600">
            Health Portal unifies emergency response, outpatient scheduling, and administrator
            oversight into a single digital command center.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-teal-100 bg-teal-50/50 hover:bg-teal-50 transition shadow-sm">
            <h3 className="text-xl font-semibold text-teal-700">Nationwide Specialists</h3>
            <p className="mt-3 text-sm text-gray-600">
              Discover verified doctors across Bangladesh, complete with location and hospital
              details.
            </p>
          </div>
          <div className="p-6 rounded-2xl border border-teal-100 bg-teal-50/50 hover:bg-teal-50 transition shadow-sm">
            <h3 className="text-xl font-semibold text-teal-700">Tabbed Patient Profile</h3>
            <p className="mt-3 text-sm text-gray-600">
              Access personal details and prescription history via separate tabs, mirroring the admin
              dashboard experience.
            </p>
          </div>
          <div className="p-6 rounded-2xl border border-teal-100 bg-teal-50/50 hover:bg-teal-50 transition shadow-sm">
            <h3 className="text-xl font-semibold text-teal-700">Quick Demo Sign-In</h3>
            <p className="mt-3 text-sm text-gray-600">
              Pre-configured buttons let stakeholders log in instantly as patient or admin during
              demos.
            </p>
          </div>
          <div className="p-6 rounded-2xl border border-teal-100 bg-teal-50/50 hover:bg-teal-50 transition shadow-sm">
            <h3 className="text-xl font-semibold text-teal-700">Doctor Management</h3>
            <p className="mt-3 text-sm text-gray-600">
              Admins capture hospital names, locations, and status for every doctor in the directory.
            </p>
          </div>
          <div className="p-6 rounded-2xl border border-teal-100 bg-teal-50/50 hover:bg-teal-50 transition shadow-sm">
            <h3 className="text-xl font-semibold text-teal-700">Role-Aware Prescriptions</h3>
            <p className="mt-3 text-sm text-gray-600">
              Patients receive QR-coded prescriptions, while admins assign them automatically upon
              completion.
            </p>
          </div>
          <div className="p-6 rounded-2xl border border-teal-100 bg-teal-50/50 hover:bg-teal-50 transition shadow-sm">
            <h3 className="text-xl font-semibold text-teal-700">Appointment Filters</h3>
            <p className="mt-3 text-sm text-gray-600">
              Admins filter appointments by doctor, cancel visits, and issue prescriptions in a single
              view.
            </p>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="px-6 md:px-20 py-14 bg-teal-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-semibold">How Health Portal Works</h2>
          <p className="mt-3 text-teal-100">
            From first contact to ongoing care, we streamline touchpoints for patients, providers,
            and pharmacies.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {workflowSteps.map((step, index) => (
            <div key={step.title} className="p-6 rounded-2xl bg-white/10 border border-white/10">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-lg font-semibold">
                {index + 1}
              </div>
              <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
              <p className="mt-3 text-sm text-teal-100">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="px-6 md:px-20 py-14 bg-white">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <h2 className="text-3xl font-semibold text-teal-900">Meet our specialists</h2>
            <p className="mt-3 text-gray-600 md:max-w-2xl">
              Verified physicians across disciplines are available for in-person and telehealth
              consultations. Every doctor profile includes experience, expertise, and consultation
              fees upfront.
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center justify-center px-5 py-2 rounded-xl border border-teal-200 text-teal-700 font-semibold hover:bg-teal-50 transition"
          >
            View all doctors
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.featuredDoctors.map((doctor) => (
            <article
              key={doctor.id}
              className="rounded-2xl border border-teal-100 bg-white shadow-sm p-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-sm uppercase tracking-wide text-teal-500">
                  {doctor.specialization}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-teal-800">{doctor.name}</h3>
                <p className="mt-3 text-sm text-gray-600 line-clamp-4">{doctor.bio}</p>
                <p className="mt-3 text-xs uppercase tracking-wide text-teal-500">
                  {doctor.hospitalOrClinic}
                  {doctor.location ? ` • ${doctor.location}` : ""}
                </p>
              </div>
              <div className="mt-6">
                <p className="text-sm text-gray-500">
                  Experience:{" "}
                  <span className="font-semibold text-teal-700">
                    {doctor.yearsOfExperience}+ years
                  </span>
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Consultation Fee:{" "}
                  <span className="font-semibold text-teal-700">
                    {doctor.consultationFee.toFixed(2)} BDT
                  </span>
                </p>
              </div>
              <Link
                href="/doctors"
                className="mt-6 inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition"
              >
                Book this doctor
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-6 md:px-20 py-14 bg-slate-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-semibold text-teal-900">Patients & partners trust us</h2>
          <p className="mt-3 text-gray-600">
            Health Portal supports collaborative care across hospitals, pharmacies, and support
            teams.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <blockquote
              key={item.name}
              className="h-full rounded-2xl border border-teal-100 bg-white p-6 shadow-sm flex flex-col"
            >
              <p className="text-sm text-gray-700 flex-1 leading-relaxed">“{item.quote}”</p>
              <div className="mt-6">
                <p className="text-sm font-semibold text-teal-700">{item.name}</p>
                <p className="text-xs text-gray-500">{item.role}</p>
              </div>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Support & Partners */}
      <section className="px-6 md:px-20 py-14 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-semibold text-teal-900">Insurance & pharmacy partners</h2>
          <p className="mt-3 text-gray-600">
            Seamless integration with leading insurers and pharmacy networks ensures continuity of
            care from physician orders to medication pickup.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-sm font-semibold text-teal-700">
          {supportPartners.map((partner) => (
            <div
              key={partner}
              className="rounded-xl border border-teal-100 bg-teal-50/60 py-4 px-3 shadow-sm"
            >
              {partner}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 md:px-20 py-16 bg-gradient-to-r from-teal-600 to-teal-500 text-white">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-semibold">
            Ready to modernize your hospital experience?
          </h2>
          <p className="text-lg text-teal-50">
            Sign up, invite your clinical teams, and give patients the tools to coordinate their care
            with confidence.
          </p>
          <div className="flex flex-col sm:flex-row sm:justify-center gap-4">
            <Link
              href="/auth/signup"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white text-teal-700 font-semibold shadow hover:bg-teal-50 transition"
            >
              Create an account
            </Link>
            <Link
              href="/auth/signin"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-white/70 text-white font-semibold hover:bg-white/10 transition"
            >
              Use quick sign-in
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
