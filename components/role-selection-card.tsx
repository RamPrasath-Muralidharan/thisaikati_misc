"use client"

import Link from "next/link"
import { ShieldCheck, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"

export function RoleSelectionCard() {
  return (
    <div className="mx-auto w-full max-w-4xl overflow-hidden rounded-[32px] border-2 border-sky-200 bg-white shadow-[0_20px_80px_-24px_rgba(14,165,233,0.35)]">
      <div className="bg-gradient-to-r from-sky-600 to-blue-600 px-8 py-8 text-white">
        <p className="text-sm uppercase tracking-[0.35em] text-sky-100">Welcome</p>
        <h1 className="mt-2 text-3xl font-semibold">Choose your access mode</h1>
        <p className="mt-3 max-w-2xl text-sm text-sky-100/90">
          Guests can proceed straight to the booking form. Admins can sign in to review, edit, and delete bookings.
        </p>
      </div>

      <div className="grid gap-6 p-8 md:grid-cols-2">
        <div className="rounded-[24px] border border-sky-100 bg-sky-50 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-600 text-white">
            <UserRound className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-sky-900">Continue as Guest</h2>
          <p className="mt-2 text-sm text-sky-700">
            Fill in the booking form and submit your request.
          </p>
          <Button asChild className="mt-6 w-full">
            <Link href="/form">Proceed as Guest</Link>
          </Button>
        </div>

        <div className="rounded-[24px] border border-sky-100 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-sky-900">Continue as Admin</h2>
          <p className="mt-2 text-sm text-sky-700">
            Sign in to manage and review bookings.
          </p>
          <Button asChild variant="outline" className="mt-6 w-full">
            <Link href="/admin/login">Open Admin Login</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
