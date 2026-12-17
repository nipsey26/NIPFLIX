export default function SubscriptionsAdminPage() {
  return (
    <main className="space-y-8">
      <header>
        <p className="text-sm font-black uppercase tracking-[0.35em] text-red-500">
          Billing
        </p>
        <h1 className="mt-2 text-4xl font-black md:text-5xl">
          Subscriptions
        </h1>
      </header>
      <section className="rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-6">
        <h2 className="text-xl font-black">Payments not configured</h2>
        <p className="mt-2 text-gray-300">
          No verified payment provider is connected. Real subscriptions, renewals,
          cancellations, and refunds will appear here only after webhook-backed
          billing is configured.
        </p>
      </section>
      <div className="rounded-2xl border border-white/10 bg-neutral-950 p-10 text-center text-gray-400">
        No subscription records exist.
      </div>
    </main>
  );
}
