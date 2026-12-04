/**
 * Loading UI for the signed-in area. Mirrors the 2-column civic stream
 * (composer + toolbar + post cards on the left, sticky sidebar on the right)
 * so the layout stays calm while server data streams in.
 */
export default function MainLoading() {
  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start"
      role="status"
      aria-live="polite"
    >
      {/* Left main stream */}
      <div className="lg:col-span-8 space-y-5">
        {/* Composer placeholder */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full skeleton flex-shrink-0" />
            <div className="h-10 flex-1 rounded-xl skeleton" />
            <div className="h-10 w-24 rounded-xl skeleton hidden sm:block" />
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-7 w-24 rounded-lg skeleton" />
            ))}
          </div>
        </div>

        {/* Filter bar placeholder */}
        <div className="glass-card p-4 space-y-3">
          <div className="flex gap-2">
            <div className="h-9 flex-1 rounded-xl skeleton" />
            <div className="h-9 w-32 rounded-xl skeleton" />
            <div className="h-9 w-36 rounded-xl skeleton" />
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-7 w-24 rounded-full skeleton" />
            ))}
          </div>
        </div>

        {/* Feed post placeholders */}
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="glass-card p-6 space-y-4 animate-fade-in"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full skeleton" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-28 rounded skeleton" />
                    <div className="h-3 w-20 rounded skeleton" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="h-6 w-20 rounded-full skeleton" />
                  <div className="h-6 w-16 rounded-full skeleton" />
                </div>
              </div>
              <div className="grid sm:grid-cols-12 gap-5">
                <div className="sm:col-span-7 space-y-2.5">
                  <div className="h-5 w-4/5 rounded skeleton" />
                  <div className="h-3.5 w-full rounded skeleton" />
                  <div className="h-3.5 w-3/4 rounded skeleton" />
                  <div className="h-10 w-full rounded-xl skeleton mt-3" />
                </div>
                <div className="sm:col-span-5 aspect-[4/3] rounded-xl skeleton" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right sidebar placeholders */}
      <div className="lg:col-span-4 space-y-5">
        <div className="glass-card p-5 h-44 skeleton" />
        <div className="glass-card p-5 h-40 skeleton" />
        <div className="glass-card p-5 h-48 skeleton" />
      </div>

      <span className="sr-only">Loading civic feed.</span>
    </div>
  );
}
