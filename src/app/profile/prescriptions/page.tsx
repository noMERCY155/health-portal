"use client";

import QRCode from "react-qr-code";
import { useEffect, useState } from "react";

interface PrescriptionEntry {
  id: string;
  instructions: string;
  doctorName: string;
  doctorSpecialization: string;
  appointmentDate: string | null;
  createdAt: string;
}

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<PrescriptionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    const loadPrescriptions = async () => {
      try {
        setError(null);
        setLoading(true);

        const response = await fetch("/api/prescriptions", {
          credentials: "include",
        });
        if (response.status === 401) {
          setError("You need to be signed in to view prescriptions.");
          return;
        }

        if (!response.ok) {
          throw new Error(`Failed to load prescriptions (${response.status})`);
        }

        const data = await response.json();
        const parsed: PrescriptionEntry[] = (data as any[]).map((entry) => ({
          id: entry.id,
          instructions: entry.instructions,
          doctorName: entry.doctor?.name ?? "Unknown doctor",
          doctorSpecialization: entry.doctor?.specialization ?? "General",
          appointmentDate: entry.appointment?.scheduledFor ?? null,
          createdAt: entry.createdAt,
        }));

        setPrescriptions(parsed);
      } catch (err) {
        console.error("Error loading prescriptions:", err);
        setError("We could not load your prescriptions right now.");
      } finally {
        setLoading(false);
      }
    };

    void loadPrescriptions();
  }, []);

  return (
    <section className="bg-white shadow rounded-lg border border-gray-200">
      <div className="px-6 py-6 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Prescription history</h2>
          <p className="mt-1 text-sm text-gray-500">
            Review prescribed medications and instructions provided by your doctors.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="text-sm font-medium text-teal-600 hover:text-teal-700"
        >
          Refresh
        </button>
      </div>
      <div className="px-6 py-6">
        {loading ? (
          <div className="py-8 flex justify-center">
            <div className="h-8 w-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="bg-gray-50 border border-gray-200 text-gray-600 px-4 py-6 rounded-lg text-center">
            No prescriptions have been assigned to you yet.
          </div>
        ) : (
          <ul className="space-y-4">
            {prescriptions.map((prescription) => {
              const shareUrl = origin ? `${origin}/prescriptions/${prescription.id}` : "";
              return (
                <li
                  key={prescription.id}
                  className="border border-teal-100 bg-teal-50/60 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-teal-700">
                      Assigned by {prescription.doctorName}
                    </h3>
                    <span className="text-xs uppercase tracking-wide text-teal-500">
                      {prescription.doctorSpecialization}
                    </span>
                  </div>
                  <p className="mt-2 text-gray-700 whitespace-pre-line">
                    {prescription.instructions}
                  </p>
                  <div className="mt-3 text-sm text-gray-500 space-y-1">
                    <p>
                      Assigned on: {" "}
                      {new Date(prescription.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                    {prescription.appointmentDate && (
                      <p>
                        Appointment: {" "}
                        {new Date(prescription.appointmentDate).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    )}
                  </div>
                  {shareUrl && (
                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-teal-100 rounded-lg p-4">
                      <div className="flex items-center justify-center bg-white p-2 rounded">
                        <QRCode value={shareUrl} size={120} />
                      </div>
                      <div className="text-sm text-gray-600 break-all">
                        <p className="font-semibold text-gray-800">Share with Pharmacy</p>
                        <p>
                          Scan or visit:
                          <br />
                          <a
                            href={shareUrl}
                            className="text-teal-600 hover:text-teal-700"
                            target="_blank"
                            rel="noreferrer"
                          >
                            {shareUrl}
                          </a>
                        </p>
                        <p className="mt-2 text-xs text-gray-500">
                          Anyone with this link can view the prescription details.
                        </p>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
