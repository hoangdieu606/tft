
export default function Loading() {
  return (
    <div className="container mx-auto p-4">
      {/* SearchBar skeleton */}
      <div className="mb-4">
        <div className="h-10 bg-slate-800 rounded animate-pulse"></div>
      </div>

      {/* MatchHistoryTabs skeleton */}
      <div className="mb-4">
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-20 bg-slate-800 rounded animate-pulse"></div>
          ))}
        </div>
      </div>

      {/* PlayerProfile skeleton */}
      <div className="mb-6">
        <div className="bg-slate-950 rounded-lg shadow p-4">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-slate-800 rounded-full animate-pulse"></div>
            <div className="flex-1">
              <div className="h-6 bg-slate-800 rounded w-32 mb-2 animate-pulse"></div>
              <div className="h-4 bg-slate-800 rounded w-24 animate-pulse"></div>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="text-center">
                <div className="h-8 bg-slate-800 rounded mb-2 animate-pulse"></div>
                <div className="h-4 bg-slate-800 rounded w-16 mx-auto animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MatchList skeleton */}
      <div>
        <div className="h-6 bg-slate-800 rounded w-32 mb-4 animate-pulse"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-slate-950 rounded-lg shadow p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="h-5 bg-slate-800 rounded w-24 animate-pulse"></div>
                <div className="h-5 bg-slate-800 rounded w-16 animate-pulse"></div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="text-center">
                    <div className="h-4 bg-slate-800 rounded w-12 mx-auto mb-1 animate-pulse"></div>
                    <div className="h-3 bg-slate-800 rounded w-8 mx-auto animate-pulse"></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 