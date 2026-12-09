
"use client";

import { useState } from "react";
import PageContainer from "@/components/layout/PageContainer";
import { UserProfile } from "@/types/index";
import { Button } from "@/components/ui/button";
import { HeartPulse, Scale, Ruler, Activity } from "lucide-react";

const MOCK_PROFILE: UserProfile = {
  id: "u1",
  name: "Alex Rivera",
  email: "alex.rivera@example.com",
  height: 178,
  weight: 80,
  age: 29,
  activityLevel: "moderate",
};

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: "Sedentary",
  light: "Lightly active",
  moderate: "Moderately active",
  active: "Active",
  very_active: "Very active",
};

function calculateBMI(weight: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weight / (heightM * heightM);
}

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal weight";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

export default function Health() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(MOCK_PROFILE);

  const bmi = calculateBMI(profile.weight, profile.height);
  const category = bmiCategory(bmi);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setEditing(false);
  };

  return (
    <PageContainer
      title="Health Profile"
      description="Monitor your body measurements and health indicators."
    >
      <div className="space-y-8">
        {/* Profile info */}
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold">Profile Information</h2>
              <p className="mt-1 text-sm text-gray-400">
                Your saved profile and body measurements.
              </p>
            </div>
            <Button
              onClick={() => setEditing(!editing)}
              variant={editing ? "destructive" : "default"}
              size="sm"
            >
              {editing ? "Cancel" : "Edit Profile"}
            </Button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400 uppercase">
                  Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  disabled={!editing}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400 uppercase">
                  Email
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  disabled={!editing}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400 uppercase">
                  Age
                </label>
                <input
                  type="number"
                  value={String(profile.age)}
                  onChange={(e) =>
                    setProfile({ ...profile, age: parseInt(e.target.value) })
                  }
                  disabled={!editing}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:bg-gray-50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400 uppercase">
                  Activity Level
                </label>
                <select
                  value={profile.activityLevel}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      activityLevel: e.target.value as UserProfile["activityLevel"],
                    })
                  }
                  disabled={!editing}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:bg-gray-50"
                >
                  {Object.entries(ACTIVITY_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              {editing ? (
                <Button type="submit">Save Changes</Button>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-gray-500">
                    Email: {profile.email}
                  </p>
                  <p className="text-sm text-gray-500">
                    Age: {profile.age}
                  </p>
                  <p className="text-sm text-gray-500">
                    Activity: {ACTIVITY_LABELS[profile.activityLevel]}
                  </p>
                </div>
              )}
            </div>
          </form>
        </section>

        {/* Body measurements & BMI */}
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold">Body Measurements</h2>
              <p className="mt-1 text-sm text-gray-400">
                Your height, weight, and BMI.
              </p>
            </div>
            <Button
              onClick={() => setEditing(!editing)}
              variant={editing ? "destructive" : "default"}
              size="sm"
            >
              {editing ? "Cancel" : "Edit Measurements"}
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 text-center">
              <Scale size={24} className="mx-auto mb-2 text-emerald-600" />
              <p className="text-sm font-semibold text-gray-900">
                {profile.weight} kg
              </p>
              <p className="text-xs text-gray-500">Weight</p>
              <label className="text-xs font-medium text-gray-400 uppercase block mt-3">
                Weight (kg)
              </label>
              <input
                type="number"
                value={String(profile.weight)}
                onChange={(e) =>
                  setProfile({ ...profile, weight: parseFloat(e.target.value) })
                }
                disabled={!editing}
                step="0.1"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:bg-gray-50"
              />
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 text-center">
              <Ruler size={24} className="mx-auto mb-2 text-emerald-600" />
              <p className="text-sm font-semibold text-gray-900">
                {profile.height} cm
              </p>
              <p className="text-xs text-gray-500">Height</p>
              <label className="text-xs font-medium text-gray-400 uppercase block mt-3">
                Height (cm)
              </label>
              <input
                type="number"
                value={String(profile.height)}
                onChange={(e) =>
                  setProfile({ ...profile, height: parseFloat(e.target.value) })
                }
                disabled={!editing}
                step="0.1"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:bg-gray-50"
              />
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 text-center">
              <HeartPulse size={24} className="mx-auto mb-2 text-emerald-600" />
              <p className="text-2xl font-bold text-gray-900">
                {bmi.toFixed(1)}
              </p>
              <p className="text-xs text-gray-500">BMI</p>
              <p className="mt-1 text-xs font-medium">
                {category === "Normal weight"
                  ? "text-emerald-600"
                  : "text-gray-600"}
              </p>
              <p className="text-xs font-medium">
                {bmiCategory(bmi)}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-gray-100 bg-white p-4">
            <div className="flex items-center gap-3">
              <Activity size={16} className="text-gray-400" />
              <span className="text-sm text-gray-600">
                BMI is calculated as weight (kg) divided by height (m) squared.
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {category === "Normal weight"
                ? "Your BMI is within the normal range."
                : category === "Underweight"
                  ? "Consider speaking with a healthcare provider about healthy weight gain."
                  : "Your BMI is above the normal range. Consider speaking with a healthcare provider."}
            </p>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
