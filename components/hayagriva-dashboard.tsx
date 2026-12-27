"use client"

import { useMemo, useState } from "react"
import { CheckCircle2, Pencil, Search, ShieldCheck, Ticket } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

import { updateHayagrivaRegistration, type HayagrivaRegistration } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Toaster } from "@/components/ui/sonner"

export function HayagrivaDashboard({
  initialRegistrations,
  isAdmin,
}: {
  initialRegistrations: HayagrivaRegistration[]
  isAdmin: boolean
}) {
  const [registrations, setRegistrations] = useState(initialRegistrations)
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<HayagrivaRegistration | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [kidName, setKidName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [address, setAddress] = useState("")
  const [isVerified, setIsVerified] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const filteredRegistrations = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return registrations
    return registrations.filter((item) =>
      item.kid_name.toLowerCase().includes(query) ||
      item.phone_number.includes(query) ||
      item.token_number.toLowerCase().includes(query)
    )
  }, [registrations, search])

  const openEdit = (item: HayagrivaRegistration) => {
    setSelected(item)
    setKidName(item.kid_name)
    setPhoneNumber(item.phone_number)
    setAddress(item.address)
    setIsVerified(Boolean(item.is_verified))
    setEditOpen(true)
  }

  const saveEdit = async () => {
    if (!selected) return
    setIsSaving(true)
    const result = await updateHayagrivaRegistration(selected.id, {
      kid_name: kidName,
      phone_number: phoneNumber,
      address,
      is_verified: isVerified,
    })
    setIsSaving(false)

    if (!result.success) {
      toast.error(result.message)
      return
    }

    toast.success(result.message)
    setRegistrations((current) => current.map((item) => item.id === selected.id ? {
      ...item,
      kid_name: kidName,
      phone_number: phoneNumber,
      address,
      is_verified: isVerified,
      verified_at: isVerified ? new Date().toISOString() : null,
      verified_by: isVerified ? "admin" : null,
    } : item))
    setEditOpen(false)
  }

  const toggleDirectVerification = async (item: HayagrivaRegistration) => {
    setUpdatingId(item.id)
    const nextVerifiedState = !item.is_verified
    const result = await updateHayagrivaRegistration(item.id, {
      kid_name: item.kid_name,
      phone_number: item.phone_number,
      address: item.address,
      is_verified: nextVerifiedState,
    })
    setUpdatingId(null)

    if (!result.success) {
      toast.error(result.message)
      return
    }

    toast.success(result.message)
    setRegistrations((current) => current.map((registration) => registration.id === item.id ? {
      ...registration,
      is_verified: nextVerifiedState,
      verified_at: nextVerifiedState ? new Date().toISOString() : null,
      verified_by: nextVerifiedState ? "admin" : null,
    } : registration))
  }

  return (
    <div className="space-y-6">
      <Toaster richColors position="top-right" />
      <section className="overflow-hidden rounded-[28px] border-2 border-sky-200 bg-white shadow-[0_20px_80px_-24px_rgba(14,165,233,0.35)]">
        <div className="border-b border-sky-100 bg-sky-50 px-6 py-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">
ஸ்ரீ ஹயக்ரீவ சஹஸ்ரநாமம் அர்ச்சனை - (Sri Hayagriva Sahasranama Archanai)</p>
              <h1 className="text-xl font-semibold text-sky-900">Registration dashboard</h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-medium text-sky-700 shadow-sm">
                {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <Search className="h-4 w-4" />}
                {isAdmin ? "Admin dashboard" : "Guest view"}
              </div>
              {!isAdmin ? (
                <Link href="/admin/login?next=/hayagriva/dashboard" className="rounded-full border border-sky-200 bg-white px-3 py-2 text-sm font-medium text-sky-700 shadow-sm">
                  Admin sign in
                </Link>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-5 p-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, phone, or token"
              className="rounded-2xl border-sky-200 pl-10"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-sky-100">
              <thead className="bg-sky-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Token</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Phone</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Status</th>
                  {isAdmin ? <th className="px-4 py-3 text-left text-sm font-semibold text-sky-700">Action</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100 bg-white">
                {filteredRegistrations.map((item) => (
                  <tr key={item.id} className="hover:bg-sky-50/60">
                    <td className="px-4 py-3"><span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 font-mono text-sm font-semibold text-sky-800"><Ticket className="h-3.5 w-3.5" />{item.token_number}</span></td>
                    <td className="px-4 py-3 text-sm font-medium text-sky-950">{item.kid_name}</td>
                    <td className="px-4 py-3 text-sm text-sky-700">{item.phone_number}</td>
                    <td className="px-4 py-3">
                      {item.is_verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" />Verified</span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">Pending</span>
                      )}
                    </td>
                    {isAdmin ? (
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => toggleDirectVerification(item)}
                            disabled={updatingId === item.id}
                            className={item.is_verified
                              ? "bg-amber-600 text-white hover:bg-amber-700"
                              : "bg-emerald-600 text-white hover:bg-emerald-700"}
                          >
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            {updatingId === item.id ? "Updating..." : item.is_verified ? "Unverify" : "Verify now"}
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => openEdit(item)}>
                            <Pencil className="mr-2 h-4 w-4" />Edit
                          </Button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
            {!filteredRegistrations.length ? <p className="py-8 text-center text-sm text-sky-600">No registrations found.</p> : null}
          </div>
        </div>
      </section>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit and verify registration</DialogTitle>
            <DialogDescription>Update details or mark the payment and registration as verified.</DialogDescription>
          </DialogHeader>
          {selected ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-sky-50 p-3 text-sm font-semibold text-sky-800">Token: {selected.token_number}</div>
              <div className="space-y-2"><Label>Name</Label><Input value={kidName} onChange={(event) => setKidName(event.target.value)} /></div>
              <div className="space-y-2"><Label>Phone number</Label><Input value={phoneNumber} maxLength={10} inputMode="numeric" onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, "").slice(0, 10))} /></div>
              <div className="space-y-2"><Label>Address</Label><Textarea value={address} onChange={(event) => setAddress(event.target.value)} rows={4} /></div>
              <div className="flex flex-col gap-3 rounded-2xl border-2 border-sky-200 bg-sky-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-lg font-semibold text-sky-950">{isVerified ? "Registration verified" : "Verification required"}</p>
                  <p className="text-sm text-sky-700">Confirm payment and registration details before verification.</p>
                </div>
                <Button
                  type="button"
                  onClick={() => setIsVerified((current) => !current)}
                  className={isVerified ? "bg-amber-600 px-5 text-white hover:bg-amber-700" : "bg-emerald-600 px-5 text-white hover:bg-emerald-700"}
                >
                  <CheckCircle2 className="mr-2 h-5 w-5" />
                  {isVerified ? "Mark as Pending" : "Verify Registration"}
                </Button>
                <Switch checked={isVerified} onCheckedChange={setIsVerified} aria-label="Verified registration" />
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveEdit} disabled={isSaving}>{isSaving ? "Saving..." : "Save changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
