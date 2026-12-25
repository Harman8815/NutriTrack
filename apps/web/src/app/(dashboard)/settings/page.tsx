"use client";

import { useEffect, useState } from "react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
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
  updateProfileImageApi,
  removeProfileImageApi,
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
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [targetWeightKg, setTargetWeightKg] = useState("");
  const [dietaryPreferences, setDietaryPreferences] = useState("");
  const [allergies, setAllergies] = useState("");

  const [saved, setSaved] = useState(false);

  const [avatarUrl, setAvatarUrl] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [avatarSaved, setAvatarSaved] = useState(false);

  const loadData = async () => {
    try {
      const [user, profile, goals] = await Promise.all([
        getCurrentUserApi(),
        getProfileApi(),
        getGoalsApi(),
      ]);
      setName(user.name);
      setEmail(user.email);
      setAvatarUrl(profile.avatar_url ?? "");
      if (profile.height > 0) setHeightCm(String(profile.height));
      if (profile.weight > 0) setWeightKg(String(profile.weight));
      if (profile.age > 0) setAge(String(profile.age));
      setDateOfBirth(profile.dateOfBirth ?? "");
      setLocation(profile.location ?? "");
      setBio(profile.bio ?? "");
      if (profile.targetWeight && profile.targetWeight > 0) {
        setTargetWeightKg(String(profile.targetWeight));
      }
      setDietaryPreferences((profile.dietaryPreferences ?? []).join(", "));
      setAllergies((profile.allergies ?? []).join(", "));
      if (goals.calories > 0) setCalorieTarget(String(goals.calories));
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
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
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
          dateOfBirth: dateOfBirth || undefined,
          location,
          bio,
          targetWeight: targetWeightKg ? parseFloat(targetWeightKg) : undefined,
          dietaryPreferences: dietaryPreferences
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          allergies: allergies
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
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

  const handleChangeImage = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setUploading(true);
    try {
      if (file) {
        const formData = new FormData();
        formData.append("image", file);
        await updateProfileImageApi(formData);
      } else if (imageUrlInput.trim()) {
        await updateProfileImageApi({ image_url: imageUrlInput.trim() });
      } else {
        throw new Error("Select an image file or enter an image URL.");
      }
      const updated = await getProfileApi();
      setAvatarUrl(updated.avatar_url ?? "");
      setFile(null);
      setImageUrlInput("");
      setAvatarPreview("");
      URL.revokeObjectURL(avatarPreview);
      setAvatarSaved(true);
      setTimeout(() => setAvatarSaved(false), 2500);
    } catch (err: any) {
      setError(err.message || "Failed to update avatar. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = async () => {
    setError("");
    setUploading(true);
    try {
      await removeProfileImageApi();
      setAvatarUrl("");
      setFile(null);
      setImageUrlInput("");
      setAvatarPreview("");
      setAvatarSaved(true);
      setTimeout(() => setAvatarSaved(false), 2500);
    } catch (err: any) {
      setError(err.message || "Failed to remove avatar. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    setError("");
    setFile(f);
    setImageUrlInput("");
    setAvatarPreview(URL.createObjectURL(f));
  };

  return (
    <PageContainer>
      {error && <Alert variant="destructive">{error}</Alert>}
      <Card className="lg:col-span-12">
        <CardHeader>
          <div>
            <CardTitle>Profile Picture</CardTitle>
            <CardDescription>
              Upload a new image or enter an image URL for your avatar.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={handleChangeImage}
            className="grid gap-4 lg:grid-cols-4 items-start"
          >
            <div className="lg:col-span-2 space-y-2">
              <label className="block text-xs font-medium text-[#636B66]">
                Current avatar
              </label>
              <div className="mt-1.5">
                {avatarUrl || avatarPreview ? (
                  <img
                    src={avatarPreview || avatarUrl}
                    alt="Avatar"
                    className="h-24 w-24 rounded-full object-cover border border-[#E5E1D8]"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-full border border-[#E5E1D8] bg-[#F4F1EA] flex items-center justify-center text-[#999D94] text-xl">
                    👤
                  </div>
                )}
                {avatarSaved && (
                  <p className="mt-2 text-xs text-[#1B4332]">Avatar updated</p>
                )}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <div>
                <label
                  htmlFor="image-url"
                  className="block text-xs font-medium text-[#636B66]"
                >
                  Image URL
                </label>
                <input
                  id="image-url"
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => {
                    setImageUrlInput(e.target.value);
                    setFile(null);
                    setAvatarPreview("");
                  }}
                  placeholder="https://example.com/avatar.jpg"
                  className="mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="image-file"
                  className="block text-xs font-medium text-[#636B66]"
                >
                  Or upload an image
                </label>
                <input
                  id="image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-1.5 block w-full text-sm text-[#636B66] file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#E8F0EB] file:text-[#1B4332] hover:file:bg-[#E0ECEB]"
                />
                {file && (
                  <p className="mt-1 text-xs text-[#1B4332]">
                    {file.name} (will be converted to WebP)
                  </p>
                )}
              </div>
              <div className="pt-2">
                {avatarSaved ? (
                  <span className="text-xs font-medium text-[#1B4332]">
                    Avatar updated
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="submit"
                      disabled={uploading}
                      className="rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-60 hover:bg-[#143326]"
                    >
                      {uploading ? "Updating…" : "Change image"}
                    </button>
                    {(avatarUrl || avatarPreview) && (
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={handleRemoveImage}
                        className="rounded-lg border border-[#D8DED3] bg-white px-4 py-2 text-sm font-medium text-[#8A3B32] transition-colors disabled:opacity-60 hover:bg-[#FFF8F6]"
                      >
                        Remove image
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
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
                <label
                  htmlFor="date-of-birth"
                  className="block text-xs font-medium text-[#636B66]"
                >
                  Date of Birth
                </label>
                <input
                  id="date-of-birth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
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
              <div>
                <label
                  htmlFor="target-weight"
                  className="block text-xs font-medium text-[#636B66]"
                >
                  Target Weight (kg)
                </label>
                <input
                  id="target-weight"
                  type="number"
                  step="0.1"
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-location"
                  className="block text-xs font-medium text-[#636B66]"
                >
                  Location
                </label>
                <input
                  id="profile-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-bio"
                  className="block text-xs font-medium text-[#636B66]"
                >
                  Short Bio
                </label>
                <textarea
                  id="profile-bio"
                  value={bio}
                  maxLength={500}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1.5 min-h-24 w-full resize-y rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="dietary-preferences"
                  className="block text-xs font-medium text-[#636B66]"
                >
                  Dietary Preferences
                </label>
                <input
                  id="dietary-preferences"
                  type="text"
                  value={dietaryPreferences}
                  onChange={(e) => setDietaryPreferences(e.target.value)}
                  placeholder="Vegetarian, high protein"
                  className="mt-1.5 w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#1C1F1D] outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>
              <div>
                <label
                  htmlFor="allergies"
                  className="block text-xs font-medium text-[#636B66]"
                >
                  Food Allergies
                </label>
                <input
                  id="allergies"
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="Peanuts, dairy"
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
