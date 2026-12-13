
import { Activity } from "lucide-react";

interface ActivityItem {
  time: string;
  title: string;
  subtitle: string;
  avatar: string;
}

const activities: ActivityItem[] = [
  {
    time: "8:30 AM",
    title: "Morning Walk",
    subtitle: "3,200 steps · 25 min",
    avatar: "JD",
  },
  {
    time: "12:00 PM",
    title: "Lunch",
    subtitle: "550 kcal · Balanced meal",
    avatar: "JD",
  },
  {
    time: "6:15 PM",
    title: "Gym Session",
    subtitle: "Strength training · 45 min",
    avatar: "JD",
  },
  {
    time: "9:00 PM",
    title: "Evening Routine",
    subtitle: "Stretching · 15 min",
    avatar: "JD",
  },
];

export default function RecentActivity() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-semibold">Recent Activity</h2>
        <a
          href="/activity"
          className="text-sm text-emerald-600 hover:underline"
        >
          View all
        </a>
      </div>

      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div
            key={index}
            className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-0"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
              {activity.avatar}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                {activity.title}
              </p>
              <p className="text-xs text-gray-500">{activity.subtitle}</p>
            </div>
            <span className="text-xs text-gray-400">{activity.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
