"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type UserSummary = {
  name: string;
  email: string;
  role: string;
};

type ProfileFields = {
  phone: string;
  dateOfBirth: string;
  address: string;
  emergencyContact: string;
  bloodGroup: string;
  specialConditions: string;
};

type ProfileState = UserSummary & {
  profile: ProfileFields;
};

const emptyProfile: ProfileState = {
  name: "",
  email: "",
  role: "",
  profile: {
    phone: "",
    dateOfBirth: "",
    address: "",
    emergencyContact: "",
    bloodGroup: "",
    specialConditions: "",
  },
};

const bloodGroups = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [formState, setFormState] = useState<ProfileState>(emptyProfile);
  const [initialState, setInitialState] = useState<ProfileState>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/auth/signin");
      return;
    }
    void fetchProfile();
  }, [session, status, router]);

  const profileChanged = useMemo(() => {
    return JSON.stringify(formState) !== JSON.stringify(initialState);
  }, [formState, initialState]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/profile");
      if (!response.ok) {
        throw new Error("Failed to load profile");
      }

      const data = await response.json();
      const profile = data.profile ?? {};

      const nextState: ProfileState = {
        name: data.user?.name ?? "",
        email: data.user?.email ?? "",
        role: data.user?.role ?? "",
        profile: {
          phone: profile.phone ?? "",
          dateOfBirth: profile.dateOfBirth
            ? new Date(profile.dateOfBirth).toISOString().slice(0, 10)
            : "",
          address: profile.address ?? "",
          emergencyContact: profile.emergencyContact ?? "",
          bloodGroup: profile.bloodGroup ?? "",
          specialConditions: profile.specialConditions ?? "",
        },
      };

      setFormState(nextState);
      setInitialState(nextState);
    } catch (err) {
      console.error("Error loading profile:", err);
      setError("Could not load your profile. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (
    field: keyof ProfileFields,
    value: string
  ) => {
    setFormState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: value,
      },
    }));
  };

  const handleNameChange = (value: string) => {
    setFormState((prev) => ({
      ...prev,
      name: value,
    }));
  };

  const handleSave = async () => {
    if (saving) return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formState.name,
          profile: {
            phone: formState.profile.phone || undefined,
            dateOfBirth: formState.profile.dateOfBirth || undefined,
            address: formState.profile.address || undefined,
            emergencyContact: formState.profile.emergencyContact || undefined,
            bloodGroup: formState.profile.bloodGroup || undefined,
            specialConditions: formState.profile.specialConditions || undefined,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save profile");
      }

      setSuccess("Profile updated successfully.");
      await fetchProfile();
    } catch (err) {
      console.error("Error saving profile:", err);
      setError("Could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-6 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Personal details
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update your personal information and contact details.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !profileChanged}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>

      {error && (
        <div className="px-6 py-4 bg-red-50 text-red-700 text-sm border-b border-red-100">
          {error}
        </div>
      )}

      {success && (
        <div className="px-6 py-4 bg-green-50 text-green-700 text-sm border-b border-green-100">
          {success}
        </div>
      )}

      <div className="px-6 py-6 space-y-8">
        <section>
          <h2 className="text-lg font-medium text-gray-900">
            Account details
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700"
              >
                Name
              </label>
              <input
                id="name"
                type="text"
                value={formState.name}
                onChange={(event) => handleNameChange(event.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={formState.email}
                readOnly
                className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 px-3 py-2 text-gray-500 shadow-sm sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Role
              </label>
              <input
                type="text"
                value={formState.role}
                readOnly
                className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 px-3 py-2 text-gray-500 shadow-sm sm:text-sm capitalize"
              />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-medium text-gray-900">
            Contact & medical details
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700"
              >
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                value={formState.profile.phone}
                onChange={(event) =>
                  handleFieldChange("phone", event.target.value)
                }
                className="mt-1 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="dateOfBirth"
                className="block text-sm font-medium text-gray-700"
              >
                Date of birth
              </label>
              <input
                id="dateOfBirth"
                type="date"
                value={formState.profile.dateOfBirth}
                onChange={(event) =>
                  handleFieldChange("dateOfBirth", event.target.value)
                }
                className="mt-1 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="address"
                className="block text-sm font-medium text-gray-700"
              >
                Address
              </label>
              <textarea
                id="address"
                rows={3}
                value={formState.profile.address}
                onChange={(event) =>
                  handleFieldChange("address", event.target.value)
                }
                className="mt-1 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="bloodGroup"
                className="block text-sm font-medium text-gray-700"
              >
                Blood group
              </label>
              <select
                id="bloodGroup"
                value={formState.profile.bloodGroup}
                onChange={(event) =>
                  handleFieldChange("bloodGroup", event.target.value)
                }
                className="mt-1 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
              >
                {bloodGroups.map((group) => (
                  <option key={group} value={group}>
                    {group === "" ? "Select blood group" : group}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="emergencyContact"
                className="block text-sm font-medium text-gray-700"
              >
                Emergency contact
              </label>
              <input
                id="emergencyContact"
                type="text"
                placeholder="Name and phone number"
                value={formState.profile.emergencyContact}
                onChange={(event) =>
                  handleFieldChange("emergencyContact", event.target.value)
                }
                className="mt-1 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="specialConditions"
                className="block text-sm font-medium text-gray-700"
              >
                Special conditions or notes
              </label>
              <textarea
                id="specialConditions"
                rows={3}
                value={formState.profile.specialConditions}
                onChange={(event) =>
                  handleFieldChange(
                    "specialConditions",
                    event.target.value
                  )
                }
                className="mt-1 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

