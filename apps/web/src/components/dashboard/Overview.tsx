
import {
  ArrowUpRight,
  Activity,
} from "lucide-react";

export default function Overview() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Health Overview</h2>
          <p className="mt-1 text-sm text-gray-400">
            Track your weekly consistency.
          </p>
        </div>
        <ArrowUpRight size={20} className="text-gray-400" />
      </div>

      <div className="mt-8 flex h-52 items-end justify-between gap-4">
        {[45, 65, 55, 80, 60, 90, 70].map((height, index) => (
          <div
            key={index}
            className="flex h-full flex-1 flex-col justify-end gap-3"
          >
            <div
              className="w-full rounded-t-md bg-emerald-500/80"
              style={{ height: `${height}%` }}
            />
            <span className="text-center text-xs text-gray-400">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
