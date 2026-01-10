export default function LoadingProject() {
  return (
    <div className="container-page py-12">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-10 shadow-soft animate-pulse">
        <div className="h-6 w-44 rounded bg-white/10" />
        <div className="mt-3 h-4 w-80 rounded bg-white/10" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 rounded-3xl bg-white/5 border border-white/10" />
          ))}
        </div>
      </div>
    </div>
  );
}
