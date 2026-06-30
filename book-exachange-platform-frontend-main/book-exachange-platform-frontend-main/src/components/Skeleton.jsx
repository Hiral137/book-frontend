export const BookCardSkeleton = () => (
  <div className="card overflow-hidden">
    <div className="skeleton h-48 w-full" />
    <div className="p-4 space-y-3">
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-3 w-1/2" />
      <div className="skeleton h-6 w-1/3" />
    </div>
  </div>
);

export const BookGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <BookCardSkeleton key={i} />
    ))}
  </div>
);

export const PageSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="skeleton h-8 w-1/3" />
    <div className="skeleton h-64 w-full rounded-xl" />
    <div className="grid grid-cols-2 gap-4">
      <div className="skeleton h-32" />
      <div className="skeleton h-32" />
    </div>
  </div>
);
