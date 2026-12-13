
export default function WeeklyActivity() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="mb-4 font-semibold">Weekly Activity</h2>
      <div className="flex h-48 items-end justify-between gap-2">
        {[30, 55, 40, 75, 60, 85, 65].map((height, index) => (
          <div
            key={index}
            className="flex h-full flex-1 flex-col items-center gap-2"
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
  );
}
