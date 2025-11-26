const fallbackNumber = "999";

function formatTelHref(number: string) {
  const sanitized = number.replace(/[^\d+]/g, "");
  return `tel:${sanitized || fallbackNumber}`;
}

export default function AmbulancePage() {
  const ambulanceNumber = process.env.NEXT_PUBLIC_AMBULANCE_NUMBER ?? fallbackNumber;
  const telHref = formatTelHref(ambulanceNumber);

  return (
    <main className="min-h-screen bg-gradient-to-b from-red-50 via-white to-white text-gray-900">
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h1 className="text-4xl font-bold text-red-700">Emergency Ambulance Support</h1>
        <p className="mt-4 text-lg text-gray-600">
          If you or someone nearby needs immediate medical assistance, press the button below to
          dial our emergency line. Stay calm and provide clear details about your situation.
        </p>

        <a
          href={telHref}
          className="mt-12 inline-flex items-center justify-center w-full sm:w-auto px-12 py-5 text-2xl font-semibold text-white bg-red-600 hover:bg-red-700 rounded-2xl shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-red-300"
        >
          Call Ambulance ({ambulanceNumber})
        </a>

        <div className="mt-16 text-left space-y-8">
          <div className="bg-white rounded-2xl shadow-md p-6 border border-red-100">
            <h2 className="text-xl font-semibold text-red-700">When to Call</h2>
            <ul className="mt-3 list-disc list-inside text-gray-600 space-y-2">
              <li>Severe injury, trauma, or uncontrolled bleeding</li>
              <li>Serious chest pain or breathing difficulty</li>
              <li>Stroke symptoms (face drooping, speech difficulty, numbness)</li>
              <li>Loss of consciousness or seizures</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 border border-red-100">
            <h2 className="text-xl font-semibold text-red-700">What to Prepare</h2>
            <ul className="mt-3 list-disc list-inside text-gray-600 space-y-2">
              <li>Exact location or nearby landmarks</li>
              <li>Patient name, age, and condition</li>
              <li>Known allergies or ongoing medications</li>
              <li>Emergency contact person if available</li>
            </ul>
          </div>

          <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-red-700">Stay Calm &amp; Safe</h2>
            <p className="mt-3 text-gray-600">
              Keep the patient comfortable, do not give them food or drink unless instructed, and
              follow the dispatcher&apos;s directions carefully while help is on the way.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

