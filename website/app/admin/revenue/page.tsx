"use client";

import { useEffect, useState } from "react";

type Revenue = {
  configured: boolean;
  totalRevenue: number;
  monthlyRevenue: number;
  subscribers: number;
  activeSubscriptions: number;
  recentPayments: Array<{
    id: string;
    email: string;
    amount: string;
  }>;
};

export default function RevenuePage() {
  const [data, setData] = useState<Revenue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/revenue")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load revenue");
        setData(result);
      })
      .catch((caught) => {
        setError(caught instanceof Error ? caught.message : "Could not load revenue");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-2xl font-black">Loading revenue...</div>;
  }

  if (error) {
    return (
      <p role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-300">
        {error}
      </p>
    );
  }

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-5xl font-black">Revenue</h1>
        <p className="mt-3 text-gray-400">
          Billing records are not configured. No revenue or transaction data is shown until verified payment provider records exist.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card title="Total Revenue" value="$0" />
        <Card title="This Month" value="$0" />
        <Card title="Subscribers" value="0" />
        <Card title="Active Plans" value="Not configured" />
      </div>

      <section className="rounded-3xl border border-white/10 bg-neutral-950 p-8">
        <h2 className="text-3xl font-black">Recent Payments</h2>
        <div className="mt-6">
          {data?.recentPayments?.length ? (
            data.recentPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex justify-between rounded-xl bg-black p-5"
              >
                <span>{payment.email}</span>
                <span className="font-black">${payment.amount}</span>
              </div>
            ))
          ) : (
            <p className="rounded-xl bg-black p-5 text-gray-400">
              No verified payment records.
            </p>
          )}
        </div>
      </section>
    </section>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-neutral-950 p-6">
      <p className="text-gray-400">{title}</p>
      <h2 className="mt-3 text-4xl font-black">{value}</h2>
    </div>
  );
}
