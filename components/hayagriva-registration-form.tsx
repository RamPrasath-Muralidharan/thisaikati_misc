"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { Baby, CheckCircle2, IndianRupee, LoaderCircle, MapPin, Phone, Ticket } from "lucide-react"
import { toast } from "sonner"

import { saveHayagrivaRegistration, type FormState, type HayagrivaRegistration } from "@/app/actions"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"

const initialState: FormState = { success: false, message: "" }

export function HayagrivaRegistrationForm() {
  const [kidName, setKidName] = useState("")
  const [address, setAddress] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [savedRegistration, setSavedRegistration] = useState<HayagrivaRegistration | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [state, formAction, isPending] = useActionState(saveHayagrivaRegistration, initialState)

  useEffect(() => {
    if (!state.message) return
    if (state.success) {
      toast.success(state.message)
      setSavedRegistration(state.registration ?? null)
      setKidName("")
      setAddress("")
      setPhoneNumber("")
    } else {
      toast.error(state.message)
    }
  }, [state.message, state.success, state.registration])

  const reset = () => {
    setKidName("")
    setAddress("")
    setPhoneNumber("")
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <Toaster richColors position="top-right" />
      <section className="overflow-hidden rounded-[28px] border-2 border-sky-200 bg-white shadow-[0_20px_80px_-24px_rgba(14,165,233,0.35)]">
        <div className="bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 px-8 py-8 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <Baby className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-sky-100">Archai Registration</p>
              <h1 className="text-2xl font-semibold"> ">
ஸ்ரீ ஹயக்ரீவ சஹஸ்ரநாமம் அர்ச்சனை - (Sri Hayagriva Sahasranama Archanai)</h1>
            </div>
          </div>
        </div>

        {savedRegistration ? (
          <div className="space-y-5 p-8">
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" />
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">Registration successful</p>
                  <h2 className="mt-1 text-xl font-semibold">Your unique token number</h2>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border-2 border-dashed border-sky-300 bg-sky-50 p-6 text-center">
              <Ticket className="mx-auto h-8 w-8 text-sky-600" />
              <p className="mt-3 text-sm font-semibold uppercase tracking-[0.25em] text-sky-700">Token number</p>
              <p className="mt-2 break-all text-2xl font-bold text-sky-950">{savedRegistration.token_number}</p>
            </div>

            <div className="grid gap-4 rounded-2xl border border-sky-100 bg-white p-5 sm:grid-cols-2">
              <div><p className="text-xs font-semibold uppercase text-sky-700">Name of kid</p><p className="mt-1 font-medium text-slate-900">{savedRegistration.kid_name}</p></div>
              <div><p className="text-xs font-semibold uppercase text-sky-700">Phone number</p><p className="mt-1 font-medium text-slate-900">{savedRegistration.phone_number}</p></div>
              <div><p className="text-xs font-semibold uppercase text-sky-700">Registration cost</p><p className="mt-1 font-medium text-slate-900">₹150.00</p></div>
              <div className="sm:col-span-2"><p className="text-xs font-semibold uppercase text-sky-700">Address</p><p className="mt-1 whitespace-pre-wrap font-medium text-slate-900">{savedRegistration.address}</p></div>
            </div>

            <div className="grid items-center gap-4 rounded-3xl border border-sky-200 bg-sky-50 p-5 sm:grid-cols-[180px_1fr]">
              <img
                src="/images/HyagrivartrustCode-cropped.jpeg"
                alt="Hayagriva registration payment QR code"
                className="mx-auto h-56 w-56 rounded-xl bg-white object-contain p-2 shadow-sm"
              />
              <div className="text-center sm:text-left">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">Registration amount paid</p>
                <p className="mt-2 text-3xl font-bold text-sky-950">₹150.00</p>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="button" variant="outline" className="rounded-2xl border-sky-200 px-6 py-3" onClick={() => setSavedRegistration(null)}>Register another child</Button>
            </div>
          </div>
        ) : (
          <form ref={formRef} action={formAction} className="space-y-6 p-8">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="kid_name">Name of the kid</Label>
                <Input id="kid_name" name="kid_name" value={kidName} onChange={(event) => setKidName(event.target.value)} placeholder="Enter the child's name" maxLength={100} required disabled={isPending} className="rounded-2xl border-sky-200 bg-white px-4 py-3" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone_number">Phone number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-600" />
                  <Input id="phone_number" name="phone_number" type="tel" inputMode="numeric" pattern="[0-9]{10}" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit phone number" maxLength={10} required disabled={isPending} className="rounded-2xl border-sky-200 bg-white py-3 pl-10 pr-4" />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-sky-600" />
                  <Textarea id="address" name="address" value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Enter the full address" rows={4} maxLength={500} required disabled={isPending} className="rounded-2xl border-sky-200 bg-white py-3 pl-10 pr-4" />
                </div>
              </div>
            </div>

            <input type="hidden" name="registration_cost" value="150" />

            <div className="grid items-center gap-5 rounded-3xl border border-sky-200 bg-sky-50 p-5 sm:grid-cols-[260px_1fr]">
              <div className="mx-auto overflow-hidden rounded-2xl border-2 border-white bg-white p-2 shadow-md">
                <img
                  src="/images/HyagrivartrustCode-cropped.jpeg"
                  alt="Hayagriva registration payment QR code"
                  className="h-60 w-60 object-contain"
                />
              </div>
              <div className="text-center text-sky-800 sm:text-left">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">Registration payment</p>
                <div className="mt-2 flex items-center justify-center gap-2 text-3xl font-bold text-sky-950 sm:justify-start">
                  <IndianRupee className="h-7 w-7" />150.00
                </div>
                <p className="mt-2 text-sm">Scan the QR code and pay ₹150 to complete registration.</p>
                <p className="mt-1 text-xs text-sky-700/70">Fixed registration charge</p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={reset} disabled={isPending} className="rounded-2xl border-sky-200 px-6 py-3">Reset</Button>
              <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <Button type="button" onClick={() => setConfirmOpen(true)} disabled={isPending} className="rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 px-6 py-3 text-white shadow-lg shadow-sky-200">
                  {isPending ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" />Saving...</> : "Register"}
                </Button>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Hayagriva registration</AlertDialogTitle>
                    <AlertDialogDescription>Review the details and confirm that you want to save this registration.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => { setConfirmOpen(false); formRef.current?.requestSubmit() }}>Confirm registration</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
