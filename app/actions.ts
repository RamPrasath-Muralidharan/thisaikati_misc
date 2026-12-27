"use server"

import { createHmac, randomBytes, timingSafeEqual } from "crypto"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { createAdminClient, createClient } from "@/lib/supabase/server"
import { getHayagrivaSangalpam } from "@/lib/hayagriva-sangalpam"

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

export type HayagrivaRegistration = {
  id: string
  kid_name: string
  address: string
  phone_number: string
  registration_cost: number
  token_number: string
  is_verified: boolean
  verified_at: string | null
  verified_by: string | null
  created_at: string
}

export type FormState = {
  success: boolean
  message: string
  subscriptionId?: string
  booking?: BookingRecord
  registration?: HayagrivaRegistration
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
const ADMIN_USERNAME = process.env.ADMIN_USERNAME
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD
const ADMIN_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET

function hasAdminConfiguration() {
  return Boolean(ADMIN_USERNAME && ADMIN_PASSWORD && ADMIN_SESSION_SECRET && ADMIN_SESSION_SECRET.length >= 32)
}

function createAdminSessionValue() {
  if (!hasAdminConfiguration()) throw new Error("Admin authentication is not configured.")
  return createHmac("sha256", ADMIN_SESSION_SECRET!).update(ADMIN_USERNAME!).digest("hex")
}

function verifyAdminSession(value?: string | null) {
  if (!hasAdminConfiguration() || !value || !/^[a-f0-9]{64}$/.test(value)) return false
  const supplied = Buffer.from(value, "hex")
  const expected = Buffer.from(createAdminSessionValue(), "hex")
  return supplied.length === expected.length && timingSafeEqual(supplied, expected)
}

function getSafeNextPath(value: string) {
  return value.startsWith("/") && !value.startsWith("//") && !value.includes(String.fromCharCode(92)) ? value : "/bookings"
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
  const password = String(formData.get("password") || "")
  const nextPath = getSafeNextPath(String(formData.get("next") || "/bookings"))

  if (!hasAdminConfiguration()) {
    return { success: false, message: "Admin login is unavailable on this deployment. Add ADMIN_USERNAME, ADMIN_PASSWORD, and an ADMIN_SESSION_SECRET of at least 32 characters to the hosting environment variables, then redeploy." }
  }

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
    maxAge: 60 * 60 * 8,
  })

  redirect(nextPath)
}

export async function getUpcomingAstrologyEntries(): Promise<BookingRecord[]> {
  if (!(await isAdminAuthenticated())) return []
  try {
    const supabase = await createAdminClient()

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
  if (!(await isAdminAuthenticated())) return []
  const normalizedMobile = mobile.trim()

  if (!/^[0-9]{10}$/.test(normalizedMobile)) {
    return []
  }

  try {
    const supabase = await createAdminClient()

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
    const supabase = await createAdminClient()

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
    const supabase = await createAdminClient()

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
      return { success: false, message: "Unable to check for duplicate submissions. Please try again." }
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
  if (!(await isAdminAuthenticated())) return []
  try {
    const supabase = await createAdminClient()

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
  if (!(await isAdminAuthenticated())) return []
  try {
    const supabase = await createAdminClient()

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

// Hayagriva Registration

export async function registerHayagriva(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const mobile = formData.get("mobile") as string
  const address = formData.get("address") as string

  if (!name || !email || !mobile || !address) {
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
    const supabase = await createAdminClient()

    const { data, error } = await supabase
      .from("hayagriva_registrations")
      .insert({
        name,
        email,
        mobile,
        address,
      })
      .select("id")
      .single()

    if (error) {
      console.error("Supabase error:", error)
      return {
        success: false,
        message: "Failed to register. Please try again.",
      }
    }

    return {
      success: true,
      message: "Registration successful!",
      subscriptionId: data.id,
    }
  } catch (error) {
    console.error("Registration error:", error)
    return {
      success: false,
      message: "An unexpected error occurred. Please try again.",
    }
  }
}

export async function getHayagrivaRegistrations(): Promise<HayagrivaRegistration[]> {
  try {
    const supabase = await createAdminClient()
    const { data, error } = await supabase
      .from("hayagriva_registrations")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Hayagriva dashboard fetch error:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Hayagriva dashboard fetch error:", error)
    return []
  }
}

export async function updateHayagrivaRegistration(
  registrationId: string,
  values: Pick<HayagrivaRegistration, "kid_name" | "phone_number" | "address"> & { is_verified: boolean }
): Promise<FormState> {
  if (!(await isAdminAuthenticated())) {
    return { success: false, message: "Admin access is required to update registrations." }
  }

  const kidName = values.kid_name.trim()
  const phoneNumber = values.phone_number.trim()
  const address = values.address.trim()

  if (!kidName || !phoneNumber || !address) {
    return { success: false, message: "Name, phone number, and address are required." }
  }
  if (!/^\d{10}$/.test(phoneNumber)) {
    return { success: false, message: "Please enter a valid 10-digit phone number." }
  }

  try {
    const supabase = await createAdminClient()
    const now = new Date().toISOString()
    const { error } = await supabase
      .from("hayagriva_registrations")
      .update({
        kid_name: kidName,
        phone_number: phoneNumber,
        address,
        is_verified: values.is_verified,
        verified_at: values.is_verified ? now : null,
        verified_by: values.is_verified ? ADMIN_USERNAME! : null,
      })
      .eq("id", registrationId)

    if (error) {
      console.error("Hayagriva update error:", error)
      return { success: false, message: "Unable to update registration." }
    }

    revalidatePath("/hayagriva/dashboard")
    revalidatePath("/hayagriva")
    return { success: true, message: values.is_verified ? "Registration verified successfully." : "Verification removed successfully." }
  } catch (error) {
    console.error("Hayagriva update error:", error)
    return { success: false, message: "Unable to update registration." }
  }
}

export async function saveHayagrivaRegistration(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const kidName = String(formData.get("kid_name") || "").trim()
  const address = String(formData.get("address") || "").trim()
  const phoneNumber = String(formData.get("phone_number") || "").trim()
  const sangalpamId = String(formData.get("sangalpam") || "")
  const sangalpam = getHayagrivaSangalpam(sangalpamId)

  if (!kidName || !address || !phoneNumber || !sangalpamId) {
    return { success: false, message: "All fields are required." }
  }
  if (!sangalpam) {
    return { success: false, message: "Please select a valid sangalpam." }
  }
  if (kidName.length > 100) {
    return { success: false, message: "Kid's name must be 100 characters or fewer." }
  }
  if (!/^\d{10}$/.test(phoneNumber)) {
    return { success: false, message: "Please enter a valid 10-digit phone number." }
  }
  if (address.length > 500) {
    return { success: false, message: "Address must be 500 characters or fewer." }
  }

  try {
    const supabase = await createAdminClient()
    const { data, error } = await supabase
      .from("hayagriva_registrations")
      .insert({
        kid_name: kidName,
        address,
        phone_number: phoneNumber,
        registration_cost: sangalpam.amount,
      })
      .select("*")
      .single()

    if (error) {
      console.error("Hayagriva registration error:", error)
      if (error.code === "42P01" || /relation .*hayagriva_registrations.* does not exist/i.test(error.message)) {
        return { success: false, message: "The Hayagriva registration table has not been created yet. Run scripts/003_create_hayagriva_registrations.sql." }
      }
      if (error.code === "PGRST002" || /schema cache|could not query the database/i.test(error.message)) {
        return { success: false, message: "Supabase database setup is incomplete. Run scripts/003_create_hayagriva_registrations.sql, then reload the schema cache." }
      }
      return { success: false, message: "Failed to save the registration. Please try again." }
    }

    revalidatePath("/hayagriva")
    revalidatePath("/hayagriva/dashboard")
    return {
      success: true,
      message: "Registration saved successfully.",
      registration: data,
    }
  } catch (error) {
    console.error("Hayagriva submission error:", error)
    const errorMessage = error instanceof Error ? error.message : ""
    if (/URL and Key are required|Supabase.*(URL|Key)/i.test(errorMessage)) {
      return { success: false, message: "Registration is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY." }
    }
    return { success: false, message: "An unexpected error occurred. Please try again." }
  }
}
