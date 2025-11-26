import { notFound } from "next/navigation";
import connectDB from "@/lib/mongodb";
import Prescription from "@/models/prescription";
import "@/models/doctorProfile";
import "@/models/appointment";
import "@/models/user";

async function fetchPrescription(id: string) {
  await connectDB();
  const record = await Prescription.findById(id)
    .populate({
      path: "doctorId",
      select: "name specialization hospitalOrClinic location",
    })
    .populate({
      path: "patientId",
      select: "name email",
    })
    .populate({
      path: "appointmentId",
      select: "scheduledFor status",
    })
    .lean<any>();

  if (!record) {
    return null;
  }

  return {
    id: String(record._id),
    instructions: record.instructions,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    doctor: record.doctorId
      ? {
          name: (record.doctorId as any).name,
          specialization: (record.doctorId as any).specialization,
          hospitalOrClinic: (record.doctorId as any).hospitalOrClinic,
          location: (record.doctorId as any).location,
        }
      : null,
    patient: record.patientId
      ? {
          name: (record.patientId as any).name,
          email: (record.patientId as any).email,
        }
      : null,
    appointment: record.appointmentId
      ? {
          scheduledFor: (record.appointmentId as any).scheduledFor,
          status: (record.appointmentId as any).status,
        }
      : null,
  };
}

export default async function PrescriptionSharePage({
  params,
}: {
  params?: Promise<{ id: string }>;
}) {
  const resolvedParams = params ? await params : { id: "" };
  const id = resolvedParams?.id ?? "";
  if (!id) {
    notFound();
  }

  const details = await fetchPrescription(id);

  if (!details) {
    notFound();
  }

  const appointmentDate = details.appointment?.scheduledFor
    ? new Date(details.appointment.scheduledFor).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;

  return (
    <main className="min-h-screen bg-gray-100 py-16 px-4">
      <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl border border-gray-200">
        <header className="px-8 py-6 border-b border-gray-100">
          <p className="text-sm uppercase tracking-wide text-teal-500 font-semibold">
            Health Portal Prescription
          </p>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">
            Medication &amp; Care Instructions
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Issued on{" "}
            {new Date(details.createdAt).toLocaleDateString(undefined, {
              dateStyle: "medium",
            })}
            {details.updatedAt && details.updatedAt !== details.createdAt && (
              <>
                {" "}• Updated{" "}
                {new Date(details.updatedAt).toLocaleDateString(undefined, {
                  dateStyle: "medium",
                })}
              </>
            )}
          </p>
        </header>

        <div className="px-8 py-6 space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                Patient
              </h2>
              <p className="mt-1 text-lg font-medium text-gray-900">
                {details.patient?.name ?? "Patient"}
              </p>
              {details.patient?.email && (
                <p className="text-sm text-gray-500">{details.patient.email}</p>
              )}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                Prescribing Doctor
              </h2>
              <p className="mt-1 text-lg font-medium text-gray-900">
                {details.doctor?.name ?? "Treating Physician"}
              </p>
              <p className="text-sm text-gray-500">
                {details.doctor?.specialization ?? "Medical Practitioner"}
              </p>
              {(details.doctor?.hospitalOrClinic || details.doctor?.location) && (
                <p className="text-sm text-gray-500">
                  {details.doctor?.hospitalOrClinic}
                  {details.doctor?.location ? ` • ${details.doctor.location}` : ""}
                </p>
              )}
            </div>
          </section>

          {appointmentDate && (
            <section>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                Appointment
              </h2>
              <p className="mt-1 text-gray-700">{appointmentDate}</p>
              {details.appointment?.status && (
                <p className="text-sm text-gray-500">
                  Status: {details.appointment.status}
                </p>
              )}
            </section>
          )}

          <section>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
              Instructions
            </h2>
            <div className="mt-3 whitespace-pre-line text-gray-800 bg-teal-50 border border-teal-100 rounded-xl px-6 py-4 leading-relaxed">
              {details.instructions}
            </div>
          </section>
        </div>

        <footer className="px-8 py-6 border-t border-gray-100 bg-gray-50 text-sm text-gray-500">
          This prescription is valid for pharmacy fulfillment. Verify the patient and follow the
          instructions as provided by the prescribing doctor.
        </footer>
      </div>
    </main>
  );
}

