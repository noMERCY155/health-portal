"use client";

import { FormEvent, useEffect, useState } from "react";

type Doctor = {
  id: string;
  name: string;
  email?: string | null;
  specialization: string;
  qualifications: string;
  yearsOfExperience: number;
  consultationFee: number;
  hospitalOrClinic: string;
  location: string;
  isActive: boolean;
};

type DoctorFormState = {
  name: string;
  email: string;
  password: string;
  specialization: string;
  qualifications: string;
  yearsOfExperience: string;
  licenseNumber: string;
  hospitalOrClinic: string;
  location: string;
  bio: string;
  consultationFee: string;
};

const initialDoctorForm: DoctorFormState = {
  name: "",
  email: "",
  password: "",
  specialization: "",
  qualifications: "",
  yearsOfExperience: "",
  licenseNumber: "",
  hospitalOrClinic: "",
  location: "",
  bio: "",
  consultationFee: "",
};

export default function DoctorsClient() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorError, setDoctorError] = useState<string | null>(null);
  const [doctorForm, setDoctorForm] = useState<DoctorFormState>(initialDoctorForm);
  const [doctorFormError, setDoctorFormError] = useState<string | null>(null);
  const [doctorFormSuccess, setDoctorFormSuccess] = useState<string | null>(null);
  const [savingDoctor, setSavingDoctor] = useState(false);

  useEffect(() => {
    void loadDoctors();
  }, []);

  const loadDoctors = async () => {
    try {
      setDoctorError(null);
      setLoadingDoctors(true);
      const response = await fetch("/api/doctors?includeInactive=true");
      if (!response.ok) {
        throw new Error("Failed to fetch doctors");
      }
      const data = await response.json();
      setDoctors(
        data.map((doc: any) => ({
          id: doc.id,
          name: doc.name,
          email: doc.email ?? null,
          specialization: doc.specialization,
          qualifications: doc.qualifications,
          yearsOfExperience: doc.yearsOfExperience,
          consultationFee: doc.consultationFee,
          hospitalOrClinic: doc.hospitalOrClinic ?? "",
          location: doc.location ?? "",
          isActive: doc.isActive,
        }))
      );
    } catch (err) {
      console.error(err);
      setDoctorError("Unable to load doctors right now.");
    } finally {
      setLoadingDoctors(false);
    }
  };

  const updateDoctorForm = (field: keyof DoctorFormState, value: string) => {
    setDoctorForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleDoctorSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDoctorFormError(null);
    setDoctorFormSuccess(null);

    if (!doctorForm.name || !doctorForm.email || !doctorForm.password) {
      setDoctorFormError("Name, email, and password are required.");
      return;
    }
    if (!doctorForm.specialization || !doctorForm.qualifications) {
      setDoctorFormError("Specialization and qualifications are required.");
      return;
    }
    if (!doctorForm.hospitalOrClinic || !doctorForm.location) {
      setDoctorFormError("Hospital/clinic name and location are required.");
      return;
    }
    if (!doctorForm.yearsOfExperience || Number.isNaN(Number(doctorForm.yearsOfExperience))) {
      setDoctorFormError("Years of experience must be a number.");
      return;
    }
    if (!doctorForm.consultationFee || Number.isNaN(Number(doctorForm.consultationFee))) {
      setDoctorFormError("Consultation fee must be a number.");
      return;
    }

    setSavingDoctor(true);
    try {
      const response = await fetch("/api/doctors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: doctorForm.name,
          email: doctorForm.email,
          password: doctorForm.password,
          specialization: doctorForm.specialization,
          qualifications: doctorForm.qualifications,
          yearsOfExperience: Number(doctorForm.yearsOfExperience),
          licenseNumber: doctorForm.licenseNumber,
          hospitalOrClinic: doctorForm.hospitalOrClinic,
          location: doctorForm.location,
          bio: doctorForm.bio,
          consultationFee: Number(doctorForm.consultationFee),
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Failed to add doctor");
      }

      setDoctorFormSuccess("Doctor created successfully.");
      setDoctorForm(initialDoctorForm);
      await loadDoctors();
    } catch (err) {
      console.error(err);
      setDoctorFormError(err instanceof Error ? err.message : "Failed to add doctor.");
    } finally {
      setSavingDoctor(false);
    }
  };

  const toggleDoctorActive = async (doctor: Doctor, nextActiveState: boolean) => {
    try {
      setDoctorError(null);
      const method = nextActiveState ? "PATCH" : "DELETE";
      const payload =
        method === "PATCH"
          ? {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ isActive: true }),
            }
          : { method: "DELETE" };

      const response = await fetch(`/api/doctors/${doctor.id}`, payload);
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Failed to update doctor status");
      }
      await loadDoctors();
    } catch (err) {
      console.error(err);
      setDoctorError("Unable to update doctor status right now.");
    }
  };

  return (
    <section className="bg-white border border-gray-200 rounded-2xl shadow-sm">
      <div className="px-6 py-5 border-b border-gray-100">
        <h2 className="text-xl font-semibold text-gray-900">Doctor Directory</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add new physicians or manage active doctors available to patients.
        </p>
      </div>
      <div className="px-6 py-6 grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2">
          {loadingDoctors ? (
            <div className="py-8 flex justify-center">
              <div className="h-10 w-10 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
            </div>
          ) : doctorError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {doctorError}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name / Specialization
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Experience
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fee
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {doctors.map((doctor) => (
                    <tr key={doctor.id}>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{doctor.name}</div>
                        <div className="text-sm text-gray-500">{doctor.specialization}</div>
                        <div className="text-xs text-gray-400">
                          {doctor.hospitalOrClinic}
                          {doctor.location ? ` • ${doctor.location}` : ""}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                        {doctor.yearsOfExperience} yrs
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                            <p className="text-sm text-gray-500 mt-1">
                                &nbsp;
                                <span className="font-semibold text-teal-700">
                                    ৳{doctor.consultationFee.toFixed(2)}
                                </span>
                            </p>
                        </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                            doctor.isActive ? "bg-teal-100 text-teal-700" : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {doctor.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        {doctor.isActive ? (
                          <button
                            onClick={() => toggleDoctorActive(doctor, false)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={() => toggleDoctorActive(doctor, true)}
                            className="text-teal-600 hover:text-teal-800"
                          >
                            Activate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
          <h3 className="text-lg font-semibold text-gray-900">Add new doctor</h3>
          <p className="text-sm text-gray-500 mt-1">
            All fields marked with * are required. Credentials will allow doctors to sign in.
          </p>
          <form className="mt-4 space-y-4" onSubmit={handleDoctorSubmit}>
            <div className="grid grid-cols-1 gap-4">
              <input
                type="text"
                placeholder="Full name *"
                value={doctorForm.name}
                onChange={(event) => updateDoctorForm("name", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                required
              />
              <input
                type="email"
                placeholder="Email *"
                value={doctorForm.email}
                onChange={(event) => updateDoctorForm("email", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                required
              />
              <input
                type="password"
                placeholder="Temporary password *"
                value={doctorForm.password}
                onChange={(event) => updateDoctorForm("password", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Specialization *"
                value={doctorForm.specialization}
                onChange={(event) => updateDoctorForm("specialization", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Qualifications *"
                value={doctorForm.qualifications}
                onChange={(event) => updateDoctorForm("qualifications", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                required
              />
              <input
                type="number"
                placeholder="Years of experience *"
                value={doctorForm.yearsOfExperience}
                onChange={(event) => updateDoctorForm("yearsOfExperience", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                min={0}
                required
              />
              <input
                type="text"
                placeholder="License number *"
                value={doctorForm.licenseNumber}
                onChange={(event) => updateDoctorForm("licenseNumber", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Hospital or clinic *"
                value={doctorForm.hospitalOrClinic}
                onChange={(event) => updateDoctorForm("hospitalOrClinic", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Location *"
                value={doctorForm.location}
                onChange={(event) => updateDoctorForm("location", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                required
              />
              <textarea
                placeholder="Short bio *"
                value={doctorForm.bio}
                onChange={(event) => updateDoctorForm("bio", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                rows={3}
                required
              />
              <input
                type="number"
                placeholder="Consultation fee (BDT) *"
                value={doctorForm.consultationFee}
                onChange={(event) => updateDoctorForm("consultationFee", event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                min={0}
                step="0.01"
                required
              />
            </div>
            {doctorFormError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                {doctorFormError}
              </div>
            )}
            {doctorFormSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm">
                {doctorFormSuccess}
              </div>
            )}
            <button
              type="submit"
              className="w-full py-2 px-4 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={savingDoctor}
            >
              {savingDoctor ? "Saving..." : "Create doctor"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

