"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckoutSuccessClient } from "@/components/checkout/CheckoutSuccessClient";

function CheckoutSuccessContent() {
  const params = useSearchParams();
  const reference = params.get("reference") ?? params.get("trxref") ?? "";

  if (reference) {
    return <CheckoutSuccessClient reference={reference} />;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="font-display text-2xl font-bold text-ink">Payment initiated</h1>
      <p className="mt-3 text-slate-600">
        If you completed payment on Paystack, your booking will update shortly. You can always check
        status under My bookings.
      </p>
      <Link
        href="/my-bookings"
        className="mt-8 inline-block rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white"
      >
        My bookings
      </Link>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
