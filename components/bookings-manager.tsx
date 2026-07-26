"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { LogOut, Pencil, Trash2, Eye, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import { softDeleteBooking, updateBooking, type BookingRecord, type BookingUpdateInput } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Toaster } from "@/components/ui/sonner"

type BookingsManagerProps = {
  initialBookings: BookingRecord[]
}

export function BookingsManager({ initialBookings }: BookingsManagerProps) {
  const [bookings, setBookings] = useState(initialBookings)
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [formState, setFormState] = useState<BookingUpdateInput>({
    name: "",
    mobile: "",
    address: "",
    tamil_month: "",
    paksha: "",
    tithi: "",
    english_date: "",
    acharryan: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const canManage = true

  const sortedBookings = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const dateA = new Date(a.english_date.split("/").reverse().join("-"))
      const dateB = new Date(b.english_date.split("/").reverse().join("-"))
      return dateA.getTime() - dateB.getTime()
    })
  }, [bookings])

  const openBooking = (booking: BookingRecord) => {
    setSelectedBooking(booking)
    setFormState({
      name: booking.name,
      mobile: booking.mobile || "",
      address: booking.address,
      tamil_month: booking.tamil_month,
      paksha: booking.paksha,
      tithi: booking.tithi,
      english_date: booking.english_date,
      acharryan: booking.acharryan || "",
    })
    setIsViewOpen(true)
  }

  const openEdit = (booking: BookingRecord) => {
    setSelectedBooking(booking)
    setFormState({
      name: booking.name,
      mobile: booking.mobile || "",
      address: booking.address,
      tamil_month: booking.tamil_month,
      paksha: booking.paksha,
      tithi: booking.tithi,
      english_date: booking.english_date,
      acharryan: booking.acharryan || "",
    })
    setIsViewOpen(false)
    setIsEditOpen(true)
  }

  const openDelete = (booking: BookingRecord) => {
    setSelectedBooking(booking)
    setIsViewOpen(false)
    setIsDeleteOpen(true)
  }

  const handleUpdate = async () => {
    if (!selectedBooking) return
    setIsSubmitting(true)
    const result = await updateBooking(selectedBooking.id, formState)
    setIsSubmitting(false)

    if (result.success) {
      toast.success(result.message)
      setBookings((current) => current.map((item) => item.id === selectedBooking.id ? { ...item, ...formState, updated_at: new Date().toISOString() } : item))
      setIsEditOpen(false)
    } else {
      toast.error(result.message)
    }
  }

  const handleDelete = async () => {
    if (!selectedBooking) return
    setIsSubmitting(true)
    const result = await softDeleteBooking(selectedBooking.id)
    setIsSubmitting(false)

    if (result.success) {
      toast.success(result.message)
      setBookings((current) => current.filter((item) => item.id !== selectedBooking.id))
      setIsDeleteOpen(false)
    } else {
      toast.error(result.message)
    }
  }

  return (
    <div className="space-y-6">
      <Toaster richColors position="top-right" />
      <section className="overflow-hidden rounded-[28px] border-2 border-sky-200 bg-white shadow-[0_20px_80px_-24px_rgba(14,165,233,0.35)]">
        <div className="border-b border-sky-100 bg-sky-50 px-6 py-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Bookings</p>
              <h2 className="text-xl font-semibold text-sky-900">Upcoming bookings table</h2>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-sky-600 px-3 py-1 text-sm font-medium text-white">
              <ShieldCheck className="h-4 w-4" />
              Admin access enabled
            </div>
          </div>
        </div>

        <div className="overflow-x-auto p-6">
          <table className="min-w-full divide-y divide-sky-100">
            <thead className="bg-sky-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Name</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Mobile</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Month / Paksha / Tithi</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100 bg-white">
              {sortedBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-sky-50/60">
                  <td className="px-4 py-3 text-sm text-sky-900">{booking.name}</td>
                  <td className="px-4 py-3 text-sm text-sky-700">{booking.mobile || "-"}</td>
                  <td className="px-4 py-3 text-sm text-sky-700">{booking.english_date}</td>
                  <td className="px-4 py-3 text-sm text-sky-700">{booking.tamil_month} / {booking.paksha} / {booking.tithi}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => openBooking(booking)}>
                        <Eye className="mr-2 h-4 w-4" /> View
                      </Button>
                      {canManage ? (
                        <>
                          <Button size="sm" variant="secondary" onClick={() => openEdit(booking)}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => openDelete(booking)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </Button>
                        </>
                      ) : null}
                      <Link href="/admin/login" className="inline-flex items-center rounded-md border border-sky-200 px-3 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50">
                        <LogOut className="mr-2 h-4 w-4" /> Sign in
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Booking details</DialogTitle>
            <DialogDescription>Review the selected booking and its details.</DialogDescription>
          </DialogHeader>
          {selectedBooking ? (
            <div className="space-y-3 text-sm text-sky-800">
              <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
                <p className="text-lg font-semibold text-sky-900">{selectedBooking.name}</p>
                <p className="mt-1 font-medium">{selectedBooking.mobile || "-"}</p>
                <p className="mt-2 whitespace-pre-wrap">{selectedBooking.address}</p>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-sky-100 p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">English date</p>
                  <p className="mt-1 font-medium">{selectedBooking.english_date}</p>
                </div>
                <div className="rounded-2xl border border-sky-100 p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">Tamil month</p>
                  <p className="mt-1 font-medium">{selectedBooking.tamil_month}</p>
                </div>
                <div className="rounded-2xl border border-sky-100 p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">Paksha</p>
                  <p className="mt-1 font-medium">{selectedBooking.paksha}</p>
                </div>
                <div className="rounded-2xl border border-sky-100 p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">Tithi</p>
                  <p className="mt-1 font-medium">{selectedBooking.tithi}</p>
                </div>
              </div>
              {selectedBooking.acharryan ? (
                <div className="rounded-2xl border border-sky-100 p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">Acharryan</p>
                  <p className="mt-1 font-medium">{selectedBooking.acharryan}</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit booking</DialogTitle>
            <DialogDescription>Update the booking details below.</DialogDescription>
          </DialogHeader>
          {selectedBooking ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={formState.name} onChange={(e) => setFormState((current) => ({ ...current, name: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Mobile</Label>
                <Input
                  value={formState.mobile}
                  onChange={(e) => setFormState((current) => ({ ...current, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
                  inputMode="numeric"
                  maxLength={10}
                />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Textarea value={formState.address} onChange={(e) => setFormState((current) => ({ ...current, address: e.target.value }))} rows={4} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Tamil month</Label>
                  <Input value={formState.tamil_month} onChange={(e) => setFormState((current) => ({ ...current, tamil_month: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Paksha</Label>
                  <Input value={formState.paksha} onChange={(e) => setFormState((current) => ({ ...current, paksha: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Tithi</Label>
                  <Input value={formState.tithi} onChange={(e) => setFormState((current) => ({ ...current, tithi: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>English date</Label>
                  <Input value={formState.english_date} onChange={(e) => setFormState((current) => ({ ...current, english_date: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Acharryan</Label>
                <Input value={formState.acharryan} onChange={(e) => setFormState((current) => ({ ...current, acharryan: e.target.value }))} />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                <Button onClick={handleUpdate} disabled={isSubmitting}>Save changes</Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete booking?</AlertDialogTitle>
            <AlertDialogDescription>
              This will soft delete the booking. It will no longer appear in the active list, but the record remains in the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isSubmitting}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
