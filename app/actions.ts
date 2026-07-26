"use server"

import { createHash } from "crypto"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { createAdminClient, createClient } from "@/lib/supabase/server"

export type Subscription = {
  id: string
  name: string
  email: string
  address: string
  mobile: string
  subscription_month: string
  amount: number
  payment_status: string
  created_at: string
}

export type AstrologyEntry = {
  id: string
  name: string
  mobile: string | null
  address: string
  tamil_month: string
  paksha: string
  tithi: string
  english_date: string
  created_at: string
}

export type FormState = {
  success: boolean
  message: string
  subscriptionId?: string
  booking?: BookingRecord
}

export type BookingRecord = {
  id: string
  name: string
  mobile: string | null
  address: string
  tamil_month: string
  paksha: string
  tithi: string
  english_date: string
  acharryan: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export type BookingUpdateInput = {
  name: string
  mobile: string
  address: string
  tamil_month: string
  paksha: string
  tithi: string
  english_date: string
  acharryan: string
}

const ADMIN_COOKIE_NAME = "admin_session"
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin"
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123"
const ADMIN_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || "change-me"

function createAdminSessionValue() {
  return createHash("sha256")
    .update(`${ADMIN_USERNAME}:${ADMIN_SESSION_SECRET}`)
    .digest("hex")
}

function verifyAdminSession(value?: string | null) {
  return Boolean(value && value === createAdminSessionValue())
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies()
  return verifyAdminSession(cookieStore.get(ADMIN_COOKIE_NAME)?.value)
}

export async function loginAdmin(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const username = String(formData.get("username") || "").trim()
  const password = String(formData.get("password") || "").trim()
  const nextPath = String(formData.get("next") || "/bookings")

  if (!username || !password) {
    return {
      success: false,
      message: "Please enter your admin username and password.",
    }
  }

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    return {
      success: false,
      message: "Invalid admin credentials.",
    }
  }

  const cookieStore = await cookies()
  cookieStore.set(ADMIN_COOKIE_NAME, createAdminSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  })

  redirect(nextPath)
}

export async function getUpcomingAstrologyEntries(): Promise<BookingRecord[]> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("astrology_submissions")
      .select("*")
      .is("deleted_at", null)
      .order("english_date", { ascending: true })

    if (error) {
      console.error("Supabase error:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Fetch error:", error)
    return []
  }
}

export async function getBookingsForView(): Promise<BookingRecord[]> {
  return getUpcomingAstrologyEntries()
}

export async function getAstrologyEntriesByMobile(
  mobile: string
): Promise<BookingRecord[]> {
  const normalizedMobile = mobile.trim()

  if (!/^[0-9]{10}$/.test(normalizedMobile)) {
    return []
  }

  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("astrology_submissions")
      .select("*")
      .eq("mobile", normalizedMobile)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Mobile lookup error:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Mobile lookup fetch error:", error)
    return []
  }
}

export async function updateBooking(
  bookingId: string,
  values: BookingUpdateInput
): Promise<FormState> {
  if (!(await isAdminAuthenticated())) {
    return {
      success: false,
      message: "Admin access is required to edit bookings.",
    }
  }

  try {
    if (!/^[0-9]{10}$/.test(values.mobile)) {
      return {
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      }
    }

    const supabase = await createAdminClient()

    const { error } = await supabase
      .from("astrology_submissions")
      .update({
        name: values.name,
        mobile: values.mobile,
        address: values.address,
        tamil_month: values.tamil_month,
        paksha: values.paksha,
        tithi: values.tithi,
        english_date: values.english_date,
        acharryan: values.acharryan || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookingId)
      .is("deleted_at", null)

    if (error) {
      console.error("Update error:", error)
      return {
        success: false,
        message: "Unable to update booking.",
      }
    }

    revalidatePath("/bookings")
    revalidatePath("/form")

    return {
      success: true,
      message: "Booking updated successfully.",
    }
  } catch (error) {
    console.error("Booking update error:", error)
    return {
      success: false,
      message: "An unexpected error occurred while updating the booking.",
    }
  }
}

export async function softDeleteBooking(
  bookingId: string
): Promise<FormState> {
  if (!(await isAdminAuthenticated())) {
    return {
      success: false,
      message: "Admin access is required to delete bookings.",
    }
  }

  try {
    const supabase = await createAdminClient()

    const { error } = await supabase
      .from("astrology_submissions")
      .update({
        deleted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookingId)
      .is("deleted_at", null)

    if (error) {
      console.error("Delete error:", error)
      return {
        success: false,
        message: "Unable to delete booking.",
      }
    }

    revalidatePath("/bookings")
    revalidatePath("/form")

    return {
      success: true,
      message: "Booking deleted successfully.",
    }
  } catch (error) {
    console.error("Booking delete error:", error)
    return {
      success: false,
      message: "An unexpected error occurred while deleting the booking.",
    }
  }
}

export async function submitSubscription(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const address = formData.get("address") as string
  const mobile = formData.get("mobile") as string
  const subscriptionMonth = formData.get("subscription_month") as string

  if (!name || !email || !address || !mobile || !subscriptionMonth) {
    return {
      success: false,
      message: "All fields are required",
    }
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return {
      success: false,
      message: "Please enter a valid email address",
    }
  }

  const mobileRegex = /^[0-9]{10}$/
  if (!mobileRegex.test(mobile)) {
    return {
      success: false,
      message: "Please enter a valid 10-digit mobile number",
    }
  }

  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("subscriptions")
      .insert({
        name,
        email,
        address,
        mobile,
        subscription_month: subscriptionMonth,
        amount: 200.0,
        payment_status: "pending",
      })
      .select("id")
      .single()

    if (error) {
      console.error("Supabase error:", error)
      return {
        success: false,
        message: "Failed to submit subscription. Please try again.",
      }
    }

    return {
      success: true,
      message: "Subscription submitted successfully!",
      subscriptionId: data.id,
    }
  } catch (error) {
    console.error("Submission error:", error)
    return {
      success: false,
      message: "An unexpected error occurred. Please try again.",
    }
  }
}

export async function saveAstrologyEntry(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const name = String(formData.get("name") || "").trim()
  const mobile = String(formData.get("mobile") || "").trim()
  const address = String(formData.get("address") || "").trim()
  const tamilMonth = String(formData.get("tamil_month") || "").trim()
  const paksha = String(formData.get("paksha") || "").trim()
  const tithi = String(formData.get("tithi") || "").trim()
  const englishDate = String(formData.get("english_date") || "").trim()
  const acharryan = String(formData.get("acharryan") || "").trim()

  if (!name || !mobile || !address || !tamilMonth || !paksha || !tithi || !englishDate) {
    return {
      success: false,
      message: "All fields are required.",
    }
  }

  if (!/^[0-9]{10}$/.test(mobile)) {
    return {
      success: false,
      message: "Please enter a valid 10-digit mobile number.",
    }
  }

  if (name.length > 100) {
    return {
      success: false,
      message: "Name must be 100 characters or fewer.",
    }
  }

  if (address.length > 500) {
    return {
      success: false,
      message: "Address must be 500 characters or fewer.",
    }
  }

  const datePattern = /^(\d{2})\/(\d{2})\/(\d{4})$/
  if (!datePattern.test(englishDate)) {
    return {
      success: false,
      message: "Please enter a valid date in DD/MM/YYYY format.",
    }
  }

  const [day, month, year] = englishDate.split("/").map(Number)
  const parsedDate = new Date(year, month - 1, day)
  if (
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day
  ) {
    return {
      success: false,
      message: "Please enter a real calendar date.",
    }
  }

  try {
    const supabase = await createClient()

    const { data: duplicate, error: duplicateError } = await supabase
      .from("astrology_submissions")
      .select("id")
      .eq("mobile", mobile)
      .eq("name", name)
      .eq("address", address)
      .eq("tamil_month", tamilMonth)
      .eq("paksha", paksha)
      .eq("tithi", tithi)
      .eq("english_date", englishDate)
      .is("deleted_at", null)
      .maybeSingle()

    if (duplicateError) {
      console.error("Duplicate check error:", duplicateError)
    }

    if (duplicate) {
      return {
        success: false,
        message: "This submission appears to be a duplicate and was not saved.",
      }
    }

    const { data, error } = await supabase
      .from("astrology_submissions")
      .insert({
        name,
        mobile,
        address,
        tamil_month: tamilMonth,
        paksha,
        tithi,
        english_date: englishDate,
        acharryan: acharryan || null,
      })
      .select("*")
      .single()

    if (error) {
      console.error("Supabase error:", error)

      if (error.code === "42P01" || /relation .*astrology_submissions.* does not exist/i.test(error.message)) {
        return {
          success: false,
          message: "The database table for astrology submissions has not been created yet. Please run the migration script in scripts/002_create_astrology_submissions.sql.",
        }
      }

      return {
        success: false,
        message: "Failed to save the form. Please try again.",
      }
    }

    revalidatePath("/form")
    revalidatePath("/bookings")

    return {
      success: true,
      message: "Your Panchangam entry was saved successfully.",
      subscriptionId: data.id,
      booking: data,
    }
  } catch (error) {
    console.error("Submission error:", error)
    return {
      success: false,
      message: "An unexpected error occurred. Please try again.",
    }
  }
}


export async function getSubscriptionsByYear(year: number): Promise<Subscription[]> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .ilike("subscription_month", `%${year}%`)
      .order("subscription_month", { ascending: true })

    if (error) {
      console.error("Supabase error:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Fetch error:", error)
    return []
  }
}

export async function getSubscriptionsByMonth(month: string): Promise<Subscription[]> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("subscription_month", month)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Supabase error:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Fetch error:", error)
    return []
  }
}
