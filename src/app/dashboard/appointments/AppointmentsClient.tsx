"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Appointment = {
  id: string;
  patientName: string | null;
  patientEmail: string | null;
  doctorName: string | null;
  doctorId: string | null;
  scheduledFor: string;
  status: string;
  reason: string | null;
  notes: string | null;
};

export default function AppointmentsClient() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [appointmentError, setAppointmentError] = useState<string | null>(null);
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState<string | null>(null);
  const [prescriptionModal, setPrescriptionModal] = useState<{
    appointmentId: string;
    doctorName: string | null;
  } | null>(null);
  const [prescriptionText, setPrescriptionText] = useState("");
  const [prescriptionError, setPrescriptionError] = useState<string | null>(null);
  const [prescriptionSaving, setPrescriptionSaving] = useState(false);
  const [doctorFilter, setDoctorFilter] = useState("all");

  useEffect(() => {
    void loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      setAppointmentError(null);
      setLoadingAppointments(true);
      const response = await fetch("/api/appointments");
      if (!response.ok) {
        throw new Error("Failed to fetch appointments");
      }
      const data = await response.json();
      setAppointments(
        data.map((appt: any) => ({
          id: appt.id,
          patientName: appt.patient?.name ?? null,
          patientEmail: appt.patient?.email ?? null,
          doctorName: appt.doctor?.name ?? null,
          doctorId: appt.doctor?.id ?? null,
          scheduledFor: appt.scheduledFor,
          status: appt.status,
          reason: appt.reason ?? null,
          notes: appt.notes ?? null,
        }))
      );
      setDoctorFilter("all");
    } catch (err) {
      console.error(err);
      setAppointmentError("Unable to load appointments right now.");
    } finally {
      setLoadingAppointments(false);
    }
  };

  const doctorOptions = useMemo(() => {
    const map = new Map<string, string>();
    appointments.forEach((appointment) => {
      if (appointment.doctorId && appointment.doctorName) {
        map.set(appointment.doctorId, appointment.doctorName);
      }
    });
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    if (doctorFilter === "all") {
      return appointments;
    }
    return appointments.filter((appointment) => appointment.doctorId === doctorFilter);
  }, [appointments, doctorFilter]);

  const updateAppointmentStatus = async (appointmentId: string, status: string) => {
    setUpdatingAppointmentId(appointmentId);
    try {
      setAppointmentError(null);
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Failed to update appointment");
      }
      await loadAppointments();
    } catch (err) {
      console.error(err);
      setAppointmentError(err instanceof Error ? err.message : "Failed to update appointment.");
    } finally {
      setUpdatingAppointmentId(null);
    }
  };

  const openPrescriptionModal = (appointmentId: string, doctorName: string | null) => {
    setPrescriptionText("");
    setPrescriptionError(null);
    setPrescriptionModal({ appointmentId, doctorName });
  };

  const closePrescriptionModal = () => {
    setPrescriptionModal(null);
    setPrescriptionText("");
    setPrescriptionError(null);
  };

  const savePrescription = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!prescriptionModal) return;
    const trimmed = prescriptionText.trim();
    if (!trimmed) {
      setPrescriptionError("Prescription instructions cannot be empty.");
      return;
    }

    setPrescriptionSaving(true);
    setPrescriptionError(null);

    try {
      const response = await fetch(`/api/appointments/${prescriptionModal.appointmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prescription: {
            instructions: prescriptionText.replace(/\r\n/g, "\n"),
          },
        }),
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Failed to assign prescription");
      }
      closePrescriptionModal();
      await loadAppointments();
    } catch (err) {
      console.error(err);
      setPrescriptionError(
        err instanceof Error ? err.message : "Failed to assign prescription."
      );
    } finally {
      setPrescriptionSaving(false);
    }
  };

  return (
    <>
      <section className="bg-white border border-gray-200 rounded-2xl shadow-sm">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">Appointments</h2>
          <p className="mt-1 text-sm text-gray-500">
            Review scheduled visits, update statuses, and assign prescriptions post consultation.
          </p>
        </div>
        <div className="px-6 py-6">
          {loadingAppointments ? (
            <div className="py-8 flex justify-center">
              <div className="h-10 w-10 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
            </div>
          ) : appointmentError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {appointmentError}
            </div>
          ) : appointments.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 text-gray-600 px-4 py-6 rounded-lg text-center">
              No appointments to display right now.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-gray-700">
                    Appointments overview
                  </p>
                  <p className="text-xs text-gray-500">
                    Showing{" "}
                    <span className="font-semibold text-teal-700">
                      {filteredAppointments.length}
                    </span>{" "}
                    {filteredAppointments.length === 1 ? "record" : "records"} matching your filters.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Doctor
                  </label>
                  <select
                    value={doctorFilter}
                    onChange={(event) => setDoctorFilter(event.target.value)}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:ring-teal-500"
                  >
                    <option value="all">All doctors</option>
                    {doctorOptions.map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className="bg-teal-50 border border-teal-100 text-teal-700 px-4 py-6 rounded-lg text-center">
                  No appointments match the selected doctor. Try a different filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Patient
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Doctor
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          When
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredAppointments.map((appointment) => (
                        <tr key={appointment.id}>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-gray-900">
                              {appointment.patientName ?? "Unknown patient"}
                            </div>
                            <div className="text-sm text-gray-500">{appointment.patientEmail}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                            {appointment.doctorName ?? "—"}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(appointment.scheduledFor).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                appointment.status === "completed"
                                  ? "bg-green-100 text-green-700"
                                  : appointment.status === "cancelled"
                                  ? "bg-gray-100 text-gray-500"
                                  : "bg-teal-100 text-teal-700"
                              }`}
                            >
                              {appointment.status}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 space-x-3">
                            {(() => {
                              const isCompleted = appointment.status === "completed";
                              const isCancelled = appointment.status === "cancelled";
                              const isUpdating = updatingAppointmentId === appointment.id;
                              const canModify = !(isCompleted || isCancelled);
                              return (
                                <>
                                  <button
                                    onClick={() =>
                                      openPrescriptionModal(appointment.id, appointment.doctorName)
                                    }
                                    className="text-teal-600 hover:text-teal-800 disabled:opacity-40 disabled:cursor-not-allowed"
                                    disabled={!canModify || isUpdating}
                                  >
                                    Assign prescription
                                  </button>
                                  <button
                                    onClick={() => updateAppointmentStatus(appointment.id, "cancelled")}
                                    className="text-red-600 hover:text-red-800 disabled:opacity-40 disabled:cursor-not-allowed"
                                    disabled={isCancelled || isCompleted || isUpdating}
                                  >
                                    Cancel
                                  </button>
                                </>
                              );
                            })()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {prescriptionModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 relative">
            <button
              onClick={closePrescriptionModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              aria-label="Close"
            >
              ×
            </button>
            <h3 className="text-xl font-semibold text-gray-900">
              Assign prescription
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Doctor: {prescriptionModal.doctorName ?? "N/A"}
            </p>
            <form className="mt-4 space-y-4" onSubmit={savePrescription}>
              <textarea
                rows={4}
                value={prescriptionText}
                onChange={(event) => setPrescriptionText(event.target.value)}
                placeholder="Add dosage, medication, and care instructions for the patient."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-teal-500 focus:ring-teal-500 text-sm"
                required
              />
              {prescriptionError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
                  {prescriptionError}
                </div>
              )}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={closePrescriptionModal}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={prescriptionSaving}
                >
                  {prescriptionSaving ? "Assigning..." : "Assign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

