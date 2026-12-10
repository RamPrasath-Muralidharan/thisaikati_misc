"use client"

import { useActionState, useEffect } from "react"
import { LockKeyhole } from "lucide-react"
import { toast } from "sonner"

import { loginAdmin, type FormState } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Toaster } from "@/components/ui/sonner"

const initialState: FormState = {
  success: false,
  message: "",
}

interface AdminLoginFormProps {
  nextPath?: string
}

export function AdminLoginForm({ nextPath = "/bookings" }: AdminLoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginAdmin, initialState)

  useEffect(() => {
    if (!state.message) return
    if (state.success) {
      toast.success(state.message)
    } else {
      toast.error(state.message)
    }
  }, [state.message, state.success])

  return (
    <div className="overflow-hidden rounded-[28px] border-2 border-sky-200 bg-white shadow-[0_20px_80px_-24px_rgba(14,165,233,0.35)]">
      <Toaster richColors position="top-right" />
      <div className="bg-gradient-to-r from-sky-600 to-blue-600 px-8 py-6 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
            <LockKeyhole className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-sky-100">Admin Access</p>
            <h1 className="text-2xl font-semibold">Sign in to manage bookings</h1>
          </div>
        </div>
      </div>

      <form action={formAction} className="space-y-5 p-8">
        {nextPath && <input type="hidden" name="next" value={nextPath} />}
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" name="username" placeholder="Enter admin username" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" placeholder="Enter admin password" required />
        </div>
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </div>
  )
}
