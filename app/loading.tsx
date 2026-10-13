export default function Loading() {
  return (
    <main className="state-page" aria-busy="true" aria-label="Loading page">
      <div className="skeleton h-8 w-48" />
      <div className="skeleton h-4 w-64 max-w-full" />
      <div className="skeleton h-4 w-40 max-w-full" />
    </main>
  );
}
