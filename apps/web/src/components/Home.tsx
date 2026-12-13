
import Link from "next/link";

const features = [
  {
    title: "Health Tracking",
    description: "Monitor your body measurements, weight, and health indicators.",
    icon: "01",
  },
  {
    title: "Nutrition",
    description: "Track daily calories, macros, meals, and nutritional intake.",
    icon: "02",
  },
  {
    title: "Fitness",
    description: "Record workouts, monitor progress, and build consistency.",
    icon: "03",
  },
  {
    title: "Analytics",
    description: "Understand your progress through meaningful health insights.",
    icon: "04",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 md:grid-cols-2 md:py-32">
        <div>
          <span className="mb-6 inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
            Your health, in one place
          </span>

          <h1 className="max-w-xl text-5xl font-bold leading-tight tracking-tight md:text-6xl">
            Take control of your{" "}
            <span className="text-emerald-600">health journey.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-gray-500">
            A centralized platform to track your nutrition, fitness,
            body metrics, and overall health progress.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="rounded-xl bg-emerald-600 px-6 py-3 font-medium text-white transition hover:bg-emerald-700"
            >
              Get started
            </Link>

            <Link
              href="/dashboard"
              className="rounded-xl border border-gray-200 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Explore dashboard
            </Link>
          </div>

          <p className="mt-8 text-sm text-gray-400">
            Track consistently. Understand deeply. Improve gradually.
          </p>
        </div>

        {/* Dashboard Preview */}
        <div className="rounded-3xl border border-gray-200 bg-gray-50 p-5 shadow-sm md:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Overview</p>
              <h2 className="mt-1 text-xl font-semibold">Health dashboard</h2>
            </div>
            <span className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-medium text-emerald-700">
              Today
            </span>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4">
            {[
              { label: "Body weight", value: "80 kg", change: "Body metrics" },
              { label: "Daily calories", value: "2,450", change: "Nutrition" },
              { label: "Water intake", value: "2.1 L", change: "Hydration" },
              { label: "Activity", value: "65 min", change: "Movement" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-gray-200 bg-white p-5"
              >
                <p className="text-sm text-gray-500">{item.label}</p>
                <p className="mt-3 text-2xl font-bold tracking-tight">
                  {item.value}
                </p>
                <p className="mt-2 text-xs text-gray-400">{item.change}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="font-medium">Daily consistency</p>
              <span className="text-sm text-emerald-600">Weekly view</span>
            </div>

            <div className="mt-6 flex h-24 items-end justify-between gap-3">
              {[45, 70, 55, 90, 65, 80, 60].map((height, index) => (
                <div
                  key={index}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <div
                    className="w-full rounded-t-md bg-emerald-500/80"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-xs text-gray-400">
                    {["M", "T", "W", "T", "F", "S", "S"][index]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-gray-400">
            Illustrative dashboard preview · Not actual health data
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-gray-100 bg-gray-50/70">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-600">
              Everything connected
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
              One platform. A complete picture of your health.
            </h2>
            <p className="mt-4 leading-7 text-gray-500">
              Bring different aspects of your health into one organized
              system and make informed decisions based on your progress.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-sm font-semibold text-emerald-600">
                  {feature.icon}
                </span>
                <h3 className="mt-8 text-lg font-semibold">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-gray-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="rounded-3xl bg-gray-950 px-8 py-16 text-center text-white md:px-16">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Build a healthier relationship with yourself.
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-gray-400">
            Start tracking your habits, understanding your body,
            and making progress one day at a time.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-flex rounded-xl bg-emerald-500 px-7 py-3 font-semibold text-white transition hover:bg-emerald-600"
          >
            Get started
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 text-sm text-gray-500 md:flex-row">
          <p>© {new Date().getFullYear()} HealthTrack. All rights reserved.</p>
          <p>Designed for better health, every day.</p>
        </div>
      </footer>
    </main>
  );
}
