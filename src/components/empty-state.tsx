type EmptyStateProps = {
  title: string;
  description: string;
};

export default function EmptyState({
  title,
  description,
}: EmptyStateProps) {
  return (
    <section className="state-page" aria-live="polite">
      <div
        className="flex h-12 w-12 items-center justify-center rounded-full"
        style={{
          backgroundColor: "var(--ff-surface)",
          color: "var(--ff-primary)",
        }}
        aria-hidden="true"
      >
        <span className="text-2xl">i</span>
      </div>

      <h2 className="text-xl font-bold">{title}</h2>

      <p className="max-w-md text-sm leading-6 text-gray-400">
        {description}
      </p>
    </section>
  );
}
