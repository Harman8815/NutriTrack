"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  UserRound,
} from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast-provider";
import {
  getCurrentUserApi,
  getGoalsApi,
  getProfileApi,
  updateCurrentUserApi,
  updateProfileApi,
  updateGoalsApi,
  updateProfileImageApi,
  removeProfileImageApi,
} from "@/lib/api";
import { Reveal } from "@/components/ui/reveal";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const toast = useToast();
  const [avatarSaved, setAvatarSaved] = useState(false);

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

  const [avatarUrl, setAvatarUrl] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const previewUrlRef = useRef<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const revokePreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setAvatarPreview("");
  };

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
    } catch (err) {
      setError((err as Error).message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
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
      toast.success("Preferences saved.");
    } catch (err) {
      setError((err as Error).message || "Failed to save changes. Please try again.");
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
      revokePreview();
      setAvatarSaved(true);
      setTimeout(() => setAvatarSaved(false), 2500);
    } catch (err) {
      setError((err as Error).message || "Failed to update avatar. Please try again.");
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
      revokePreview();
      setAvatarSaved(true);
      setTimeout(() => setAvatarSaved(false), 2500);
    } catch (err) {
      setError((err as Error).message || "Failed to remove avatar. Please try again.");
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
    revokePreview();
    const url = URL.createObjectURL(f);
    previewUrlRef.current = url;
    setAvatarPreview(url);
  };

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {error && (
        <div className="mb-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
          {error}
        </div>
      )}

      <Reveal>
        {/* Avatar section */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-sm mb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-[11px] font-medium text-text-muted tracking-tight uppercase">
                Profile Picture
              </p>
              <h2 className="font-serif text-2xl font-semibold tracking-tight text-text-deep">
                Your Avatar
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Upload a new image or enter an image URL for your avatar.
              </p>
            </div>
            <Button
              type="submit"
              onClick={(e) => {
                e.preventDefault();
                // Handled by form
              }}
              form="avatar-form"
              disabled={uploading}
              className="rounded-lg border border-border bg-input text-text-deep hover:bg-section transition-colors disabled:opacity-50"
            >
              {uploading ? "Updating…" : "Change image"}
            </Button>
          </div>
          <form
            id="avatar-form"
            onSubmit={handleChangeImage}
            className="mt-4 grid gap-4 md:grid-cols-4 items-start"
          >
            <div className="space-y-2">
              <label className="block text-xs font-medium text-text-muted">
                Current avatar
              </label>
              <div className="mt-1.5">
                {avatarUrl || avatarPreview ? (
                  <div className="h-24 w-24">
                    <Image
                      src={avatarPreview || avatarUrl}
                      alt="Avatar"
                      fill
                      sizes="96px"
                      className="rounded-full object-cover border border-border"
                    />
                  </div>
                ) : (
                  <div className="h-24 w-24 rounded-full border border-border bg-section flex items-center justify-center text-text-light text-xl">
                    <UserRound size={20} />
                  </div>
                )}
                {avatarSaved && (
                  <p className="mt-2 text-xs text-positive">Avatar updated</p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="image-url"
                  className="block text-xs font-medium text-text-muted"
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
                  className="mt-1.5 w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-text-deep outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                />
              </div>
              <div>
                <label
                  htmlFor="image-file"
                  className="block text-xs font-medium text-text-muted"
                >
                  Or upload an image
                </label>
                <input
                  id="image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-1.5 block w-full text-sm text-text-muted file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-brand-blue-soft file:text-brand-blue-dark hover:file:bg-brand-blue/30"
                />
                {file && (
                  <p className="mt-1 text-xs text-text-muted">{file.name}</p>
                )}
              </div>
              <div className="pt-2 flex flex-wrap gap-2">
                {(avatarUrl || avatarPreview) && (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={handleRemoveImage}
                    className="rounded-xl border border-border bg-input px-3 py-2 text-sm font-medium text-text-deep transition-colors disabled:opacity-50 hover:bg-error-soft hover:text-error"
                  >
                    Remove image
                  </button>
                )}
              </div>
            </div>
          </form>
        </section>
      </Reveal>

      <Reveal delayMs={100}>
        {/* Profile Information */}
        <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex flex-col gap-1">
                <p className="text-[11px] font-medium text-text-muted tracking-tight uppercase">
                  Profile Information
                </p>
                <h2 className="font-serif text-2xl font-semibold tracking-tight text-text-deep">
                  Personal Details
                </h2>
              </div>
              <Button type="submit">Save Changes</Button>
            </div>
            <div className="grid gap-4">
              <div>
                <Field
                  label="Full Name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <Field
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="lg:col-span-2">
                <Field
                  label="Measurement Units"
                  type="text"
                  value=""
                  onChange={() => {}}
                  readOnly
                  helperText={units === "metric" ? "kg, cm, ml" : "lb, in, oz"}
                />
                <div className="mt-2 grid grid-cols-2 gap-3">
                  {(
                    ["metric", "imperial"] as ("metric" | "imperial")[]
                  ).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setUnits(unit)}
                      className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                        units === unit
                          ? "border-brand-blue bg-brand-blue-soft text-brand-blue-dark"
                          : "border-border bg-input text-text-muted hover:bg-section"
                      }`}
                    >
                      {unit === "metric"
                        ? "Metric (kg, cm, ml)"
                        : "Imperial (lb, in, oz)"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Field
                  label="Height (cm)"
                  type="number"
                  step="0.1"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                />
              </div>
              <div>
                <Field
                  label="Weight (kg)"
                  type="number"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                />
              </div>
              <div>
                <Field
                  label="Date of Birth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>
              <div>
                <Field
                  label="Age"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div>
                <Field
                  label="Target Weight (kg)"
                  type="number"
                  step="0.1"
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                />
              </div>
              <div className="lg:col-span-2">
                <Field
                  label="Location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-text-deep">
                  Short Bio
                </label>
                <textarea
                  value={bio}
                  maxLength={500}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-text-deep placeholder:text-text-light outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                />
              </div>
              <div className="lg:col-span-2">
                <Field
                  label="Dietary Preferences"
                  type="text"
                  value={dietaryPreferences}
                  onChange={(e) => setDietaryPreferences(e.target.value)}
                  placeholder="Vegetarian, high protein"
                />
              </div>
              <div className="lg:col-span-2">
                <Field
                  label="Food Allergies"
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="Peanuts, dairy"
                />
              </div>
            </div>
          </section>

          <section className="lg:col-span-1 rounded-xl border border-border bg-card p-6 shadow-sm flex flex-col">
            <div className="flex flex-col gap-1 mb-6">
              <p className="text-[11px] font-medium text-text-muted tracking-tight uppercase">
                Daily Nutrition Target
              </p>
              <h2 className="font-serif text-2xl font-semibold tracking-tight text-text-deep">
                Calorie Budget
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Baseline calorie budget used across your dashboard.
              </p>
            </div>
            <div className="space-y-4">
              <Field
                label="Daily Calories (kcal)"
                type="number"
                min={1000}
                max={6000}
                value={calorieTarget}
                onChange={(e) => setCalorieTarget(e.target.value)}
              />
              <p className="text-[11px] text-text-muted">
                Changes apply immediately.
              </p>
            </div>
          </section>
        </form>
      </Reveal>
    </PageContainer>
  );
}
