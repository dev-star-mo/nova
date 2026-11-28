"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

export default function BookingDetailPage() {
  const { id } = useParams();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/my-bookings" className="text-sm font-medium text-brand-600 hover:underline">
        ← My Bookings
      </Link>
      <p className="mt-6 text-slate-600">Booking {id} was not found.</p>
    </div>
  );
}
