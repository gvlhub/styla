export default function DashboardLoading() {
  return (
    <div className="p-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="flex flex-col gap-5 lg:col-span-3">
          <div className="h-[380px] animate-pulse rounded-xl border border-border bg-card" />
          <div className="h-[260px] animate-pulse rounded-xl border border-border bg-card" />
        </div>
        <div className="flex flex-col gap-5 lg:col-span-2">
          <div className="h-[240px] animate-pulse rounded-xl border border-border bg-card" />
          <div className="h-[200px] animate-pulse rounded-xl border border-border bg-card" />
          <div className="h-[200px] animate-pulse rounded-xl border border-border bg-card" />
        </div>
      </div>
    </div>
  );
}
