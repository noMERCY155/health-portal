"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type Doctor = {
  id: string;
  name: string;
  specialization: string;
  qualifications: string;
  bio: string;
  consultationFee: number;
  yearsOfExperience: number;
  hospitalOrClinic: string;
  location: string;
  isActive: boolean;
};

type AppointmentForm = {
  scheduledDate: string;
  scheduledTime: string;
  reason: string;
};

const initialForm: AppointmentForm = {
  scheduledDate: "",
  scheduledTime: "",
  reason: "",
};

export default function DoctorsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [formState, setFormState] = useState<AppointmentForm>(initialForm);
  const [bookingStatus, setBookingStatus] = useState<"idle" | "saving" | "success" | "error">(
    "idle"
  );
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [minDate, setMinDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("all");
  const [experienceFilter, setExperienceFilter] = useState("all");
  const [feeFilter, setFeeFilter] = useState("all");

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        setError(null);
        setLoading(true);
        const response = await fetch("/api/doctors");
        if (!response.ok) {
          throw new Error("Failed to load doctors");
        }
        const data = await response.json();
        const activeDoctors: Doctor[] = data
          .filter((doctor: any) => doctor.isActive)
          .map((doctor: any) => ({
            id: doctor.id,
            name: doctor.name,
            specialization: doctor.specialization,
            qualifications: doctor.qualifications,
            bio: doctor.bio,
            consultationFee: doctor.consultationFee,
            yearsOfExperience: doctor.yearsOfExperience,
            hospitalOrClinic: doctor.hospitalOrClinic ?? "",
            location: doctor.location ?? "",
            isActive: doctor.isActive,
          }));
        setDoctors(activeDoctors);
        setFilteredDoctors(activeDoctors);
      } catch (err) {
        console.error(err);
        setError("We could not load doctors at this time. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    void loadDoctors();
  }, []);

  useEffect(() => {
    setMinDate(new Date().toISOString().slice(0, 10));
  }, []);

  const isAuthenticatedPatient = useMemo(() => session?.user?.role === "patient", [session]);

  const openBookingModal = (doctor: Doctor) => {
    if (!session) {
      router.push("/auth/signin");
      return;
    }
    setSelectedDoctor(doctor);
    setFormState(initialForm);
    setBookingStatus("idle");
    setBookingError(null);
  };

  const closeModal = () => {
    setSelectedDoctor(null);
    setFormState(initialForm);
  };

  const handleFormChange = (field: keyof AppointmentForm, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDoctor) return;
    if (!formState.scheduledDate || !formState.scheduledTime) {
      setBookingError("Please choose both a date and time for your appointment.");
      return;
    }

    const combinedDate = `${formState.scheduledDate}T${formState.scheduledTime}`;
    const dateValue = new Date(combinedDate);
    if (Number.isNaN(dateValue.getTime())) {
      setBookingError("Please provide a valid date and time.");
      return;
    }

    setBookingStatus("saving");
    setBookingError(null);

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          doctorId: selectedDoctor.id,
          scheduledFor: dateValue.toISOString(),
          reason: formState.reason || undefined,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Booking failed. Please try again.");
      }

      setBookingStatus("success");
    } catch (err) {
      console.error(err);
      setBookingStatus("error");
      setBookingError(err instanceof Error ? err.message : "Booking failed. Please try again.");
    }
  };

  useEffect(() => {
    const normalized = searchTerm.trim().toLowerCase();

    const matches = doctors.filter((doctor) => {
      const matchSearch =
        normalized.length === 0 ||
        doctor.name.toLowerCase().includes(normalized) ||
        doctor.specialization.toLowerCase().includes(normalized) ||
        doctor.bio.toLowerCase().includes(normalized) ||
        doctor.hospitalOrClinic.toLowerCase().includes(normalized) ||
        doctor.location.toLowerCase().includes(normalized);

      const matchSpecialization =
        selectedSpecialization === "all" ||
        doctor.specialization.toLowerCase() === selectedSpecialization.toLowerCase();

      const matchExperience =
        experienceFilter === "all" ||
        (experienceFilter === "lt5" && doctor.yearsOfExperience < 5) ||
        (experienceFilter === "5to10" &&
          doctor.yearsOfExperience >= 5 &&
          doctor.yearsOfExperience <= 10) ||
        (experienceFilter === "gt10" && doctor.yearsOfExperience > 10);

      const matchFee =
        feeFilter === "all" ||
        (feeFilter === "lt50" && doctor.consultationFee < 50) ||
        (feeFilter === "50to100" &&
          doctor.consultationFee >= 50 &&
          doctor.consultationFee <= 100) ||
        (feeFilter === "gt100" && doctor.consultationFee > 100);

      return matchSearch && matchSpecialization && matchExperience && matchFee;
    });

    setFilteredDoctors(matches);
  }, [searchTerm, selectedSpecialization, experienceFilter, feeFilter, doctors]);

  const specializationOptions = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((doctor) => {
      if (doctor.specialization) {
        set.add(doctor.specialization);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [doctors]);

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold text-teal-700">Find Your Doctor</h1>
            <p className="mt-3 text-gray-600">
              Browse our active physicians and book an appointment that suits your schedule. Use the
              filters below to narrow the list by specialty, experience, and fee.
            </p>
          </div>
          {!session && (
            <button
              onClick={() => router.push("/auth/signin")}
              className="self-start md:self-center inline-flex items-center px-5 py-3 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition"
            >
              Sign in to Book
            </button>
          )}
        </div>

        <div className="mt-10 bg-white border border-teal-100 rounded-2xl shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-600 mb-2">Search</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by name or keywords"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-600 mb-2">Specialization</label>
              <select
                value={selectedSpecialization}
                onChange={(event) => setSelectedSpecialization(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
              >
                <option value="all">All specializations</option>
                {specializationOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-600 mb-2">Experience</label>
              <select
                value={experienceFilter}
                onChange={(event) => setExperienceFilter(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
              >
                <option value="all">All experience levels</option>
                <option value="lt5">Under 5 years</option>
                <option value="5to10">5-10 years</option>
                <option value="gt10">10+ years</option>
              </select>
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-600 mb-2">Consultation Fee</label>
              <select
                value={feeFilter}
                onChange={(event) => setFeeFilter(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
              >
                <option value="all">All price ranges</option>
                <option value="lt50">Below $50</option>
                <option value="50to100">$50 - $100</option>
                <option value="gt100">Above $100</option>
              </select>
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-teal-700">{filteredDoctors.length}</span>{" "}
            {filteredDoctors.length === 1 ? "doctor" : "doctors"} based on your filters.
          </div>
        </div>

        {loading && (
          <div className="mt-12 flex justify-center">
            <div className="h-12 w-12 rounded-full border-4 border-teal-200 border-t-teal-600 animate-spin" />
          </div>
        )}

        {error && (
          <div className="mt-8 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
            {error}
          </div>
        )}

        {!loading && !error && doctors.length === 0 && (
          <div className="mt-12 text-center text-gray-600">
            We do not have any active doctors listed right now. Please check back soon.
          </div>
        )}

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredDoctors.map((doctor) => (
            <article
              key={doctor.id}
              className="bg-white rounded-2xl shadow-md border border-teal-100 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold text-teal-700">{doctor.name}</h2>
                    <p className="text-sm uppercase tracking-wide text-teal-500 mt-1">
                      {doctor.specialization}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-teal-600 bg-teal-50 px-3 py-1 rounded-full">
                    {doctor.yearsOfExperience}+ yrs
                  </span>
                </div>
                <p className="mt-4 text-gray-600">{doctor.bio}</p>
                <div className="mt-6 text-gray-700">
                  <p>
                    <span className="font-medium text-gray-900">Qualifications:</span>{" "}
                    {doctor.qualifications}
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    {doctor.hospitalOrClinic}
                    {doctor.location ? ` • ${doctor.location}` : ""}
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-lg font-semibold text-gray-900">
                  Consultation Fee:&nbsp;
                  <span className="text-teal-600">৳{doctor.consultationFee.toFixed(2)}</span>
                </span>
                <button
                  onClick={() => openBookingModal(doctor)}
                  className="px-5 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!isAuthenticatedPatient && !!session}
                >
                  {session && !isAuthenticatedPatient ? "Patients Only" : "Book Appointment"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 relative">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              aria-label="Close"
            >
              ×
            </button>
            <h2 className="text-2xl font-semibold text-teal-700">
              Book with {selectedDoctor.name}
            </h2>
            <p className="mt-2 text-gray-600">
              Please choose a date and time that works for you. One of our coordinators will confirm
              your appointment shortly.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleBooking}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Appointment Date
                </label>
                <input
                  type="date"
                  value={formState.scheduledDate}
                  min={minDate || undefined}
                  onChange={(event) => handleFormChange("scheduledDate", event.target.value)}
                  className="w-full rounded-lg border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Appointment Time
                </label>
                <input
                  type="time"
                  value={formState.scheduledTime}
                  onChange={(event) => handleFormChange("scheduledTime", event.target.value)}
                  className="w-full rounded-lg border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for Visit (optional)
                </label>
                <textarea
                  rows={3}
                  value={formState.reason}
                  onChange={(event) => handleFormChange("reason", event.target.value)}
                  className="w-full rounded-lg border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500"
                  placeholder="Describe your symptoms or questions"
                />
              </div>

              {bookingStatus === "success" && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                  Appointment requested successfully! We will notify you once it is confirmed.
                </div>
              )}

              {bookingError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {bookingError}
                </div>
              )}

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={bookingStatus === "saving"}
                >
                  {bookingStatus === "saving" ? "Booking..." : "Confirm Appointment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

