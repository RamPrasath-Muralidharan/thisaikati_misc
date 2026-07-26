"use server"

import { createClient } from "@/lib/supabase/server"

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
  const address = String(formData.get("address") || "").trim()
  const tamilMonth = String(formData.get("tamil_month") || "").trim()
  const paksha = String(formData.get("paksha") || "").trim()
  const tithi = String(formData.get("tithi") || "").trim()
  const englishDate = String(formData.get("english_date") || "").trim()
  const acharryan = String(formData.get("acharryan") || "").trim()

  if (!name || !address || !tamilMonth || !paksha || !tithi || !englishDate) {
    return {
      success: false,
      message: "All fields are required.",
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
      .eq("name", name)
      .eq("address", address)
      .eq("tamil_month", tamilMonth)
      .eq("paksha", paksha)
      .eq("tithi", tithi)
      .eq("english_date", englishDate)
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
        address,
        tamil_month: tamilMonth,
        paksha,
        tithi,
        english_date: englishDate,
        acharryan: acharryan || null,
      })
      .select("id")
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

    return {
      success: true,
      message: "Your Panchangam entry was saved successfully.",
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
