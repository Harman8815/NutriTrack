
import {
  Activity,
  Apple,
  Droplets,
  Weight,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  unit: string;
  note: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

export default function StatCard({
  title,
  value,
  unit,
  note,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <Icon size={19} className="text-emerald-600" />
      </div>

      <div className="mt-5 flex items-baseline gap-2">
        <span className="text-3xl font-bold">{value}</span>
        <span className="text-sm text-gray-400">{unit}</span>
      </div>

      <p className="mt-2 text-xs text-gray-400">{note}</p>
    </div>
  );
}

const stats: StatCardProps[] = [
  {
    title: "Body Weight",
    value: "80.0",
    unit: "kg",
    note: "Latest measurement",
    icon: Weight,
  },
  {
    title: "Calories",
    value: "2,450",
    unit: "kcal",
    note: "Daily consumption",
    icon: Apple,
  },
  {
    title: "Water Intake",
    value: "2.1",
    unit: "L",
    note: "Daily hydration",
    icon: Droplets,
  },
  {
    title: "Activity",
    value: "65",
    unit: "min",
    note: "Today's movement",
    icon: Activity,
  },
];

export function StatCards() {
  return (
    <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </section>
  );
}
