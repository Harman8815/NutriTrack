"use client";

import { useEffect, useState } from "react";
import PageContainer from "@/components/layout/PageContainer";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getCurrentUserApi,
  getGoalsApi,
  getProfileApi,
  updateCurrentUserApi,
  updateGoalsApi,
  updateProfileApi,
} from "@/lib/api";
import { Alert } from "@/components/ui/alert";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [units, setUnits] = useState<"metric" | "imperial">("metric");
  const [calorieTarget, setCalorieTarget] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [age, setAge] = useState("");

  const [saved, setSaved] = useState(false);

  const loadData = async () => {
    try {
      const [user, profile, goals] = await Promise.all([
        getCurrentUserApi(),
        getProfileApi(),
        getGoalsApi(),
      ]);
      setName(user.name);
      setEmail(user.email);
      if (profile.height != null) setHeightCm(String(profile.height));
      if (profile.weight != null) setWeightKg(String(profile.weight));
      if (profile.age != null) setAge(String(profile.age));
      if (goals.calories != null)
        setCalorieTarget(String(goals.calories));
    } catch (err: any) {
      setError(err.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <PageContainer>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-sm text-[#636B66]">Loading profile…</p>
        </div>
      </PageContainer>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setError("");
    try {
      const [firstName, ...rest] = name.trim().split(/\s+/);
      await Promise.all([
        updateCurrentUserApi({
          first_name: firstName ?? "",
          last_name: rest.join(" ") ?? "",
          email,
        }),
        updateProfileApi({
          height: heightCm ? parseFloat(heightCm) : undefined,
          weight: weightKg ? parseFloat(weightKg) : undefined,
          age: age ? parseInt(age, 10) : undefined,
        }),
        updateGoalsApi({
          calories: calorieTarget ? parseFloat(calorieTarget) : undefined,
        }),
      ]);
      await loadData();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      setError(err.message || "Failed to save changes. Please try again.");
    }
  };

  return (
    <PageContainer>
      {error && <Alert variant="destructive">{error}</Alert>}
      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Your personal account details and preferences
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-medium text-[#636B66]"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-medium text-[#636B66]"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#636B66]">
                Measurement Units
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-3">
                {(["metric", "imperial"] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setUnits(unit)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                      units === unit
                        ? "border-[#1B4332] bg-[#E8F0EB] text-[#1B4332]"
                        : "border-[#E5E1D8] bg-white text-[#636B66] hover:bg-[#FAF8F5]"
                    }`}
                  >
                    {unit === "metric"
                      ? "Metric (kg, cm, ml)"
                      : "Imperial (lb, in, oz)"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4">
              <div>
                <label className="block text-xs font-medium text-[#636B66]">
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  step="0.1"
                  className="mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#636B66]">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  step="0.1"
                  className="mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#636B66]">
                  Age
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Daily Nutrition Target</CardTitle>
              <CardDescription>
                Baseline calorie budget used across your dashboard
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label
                htmlFor="calorie-target"
                className="block text-xs font-medium text-[#636B66]"
              >
                Daily Calories (kcal)
              </label>
              <input
                id="calorie-target"
                type="number"
                min={1000}
                max={6000}
                value={calorieTarget}
                onChange={(e) => setCalorieTarget(e.target.value)}
                className="tabular-nums mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              {saved ? (
                <span className="text-xs font-medium text-[#1B4332]">
                  Preferences saved
                </span>
              ) : (
                <span className="text-xs text-[#8C948E]">
                  Changes apply immediately
                </span>
              )}
              {error ? null : (
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#143326]"
                >
                  Save Changes
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      </form>
    </PageContainer>
  );
}
