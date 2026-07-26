"use client"

import { useActionState, useEffect, useMemo, useRef, useState } from "react"
import { format } from "date-fns"
import { CalendarDays, Check, ChevronDown, LoaderCircle, MoonStar, Search, Smartphone } from "lucide-react"
import { toast } from "sonner"

import { getAstrologyEntriesByMobile, saveAstrologyEntry, type BookingRecord, type FormState } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Toaster } from "@/components/ui/sonner"
import formConfig from "@/config/form-config.json"

type FieldOption = {
  value: string
  label: string
}

type FormValues = {
  name: string
  mobile: string
  address: string
  tamil_month: string
  paksha: string
  tithi: string
  english_date: string
}

const initialValues: FormValues = {
  name: "",
  mobile: "",
  address: "",
  tamil_month: "",
  paksha: "",
  tithi: "",
  english_date: "",
}

const tamilMonths: FieldOption[] = [
  { value: "சித்திரை", label: "சித்திரை" },
  { value: "வைகாசி", label: "வைகாசி" },
  { value: "ஆணி", label: "ஆணி" },
  { value: "ஆடி", label: "ஆடி" },
  { value: "ஆவணி", label: "ஆவணி" },
  { value: "புரட்டாசி", label: "புரட்டாசி" },
  { value: "ஐப்பசி", label: "ஐப்பசி" },
  { value: "கார்த்திகை", label: "கார்த்திகை" },
  { value: "மார்கழி", label: "மார்கழி" },
  { value: "தை", label: "தை" },
  { value: "மாசி", label: "மாசி" },
  { value: "பங்குனி", label: "பங்குனி" },
]

const pakshas: FieldOption[] = [
  { value: "சுக்ல பக்ஷம்", label: "சுக்ல பக்ஷம்" },
  { value: "கிருஷ்ண பக்ஷம்", label: "கிருஷ்ண பக்ஷம்" },
]

const tithis: FieldOption[] = [
  { value: "பிரதமை", label: "பிரதமை" },
  { value: "த்விதியை", label: "த்விதியை" },
  { value: "திருதியை", label: "திருதியை" },
  { value: "சதுர்த்தி", label: "சதுர்த்தி" },
  { value: "பஞ்சமி", label: "பஞ்சமி" },
  { value: "ஷஷ்டி", label: "ஷஷ்டி" },
  { value: "சப்தமி", label: "சப்தமி" },
  { value: "அஷ்டமி", label: "அஷ்டமி" },
  { value: "நவமி", label: "நவமி" },
  { value: "தசமி", label: "தசமி" },
  { value: "ஏகாதசி", label: "ஏகாதசி" },
  { value: "துவாதசி", label: "துவாதசி" },
  { value: "திரயோதசி", label: "திரயோதசி" },
  { value: "சதுர்தசி", label: "சதுர்தசி" },
  { value: "பௌர்ணமி", label: "பௌர்ணமி" },
  { value: "அமாவாசை", label: "அமாவாசை" },
]

const initialState: FormState = {
  success: false,
  message: "",
}

type SearchableSelectProps = {
  id: string
  name: string
  label: string
  placeholder: string
  options: FieldOption[]
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
  required?: boolean
  description?: string
}

function SearchableSelect({
  id,
  name,
  label,
  placeholder,
  options,
  value,
  onValueChange,
  disabled = false,
  required = false,
  description,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")

  const selectedLabel = useMemo(
    () => options.find((option) => option.value === value)?.label ?? placeholder,
    [options, placeholder, value],
  )

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return options

    return options.filter((option) => {
      const haystack = `${option.label} ${option.value}`.toLowerCase()
      return haystack.includes(query)
    })
  }, [options, search])

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-semibold text-sky-700">
        {label}
      </Label>
      {description ? <p className="text-sm text-sky-700/70">{description}</p> : null}
      <input type="hidden" name={name} value={value} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-label={label}
            aria-required={required}
            className="w-full justify-between rounded-2xl border-sky-200 bg-white/80 px-4 py-3 text-left shadow-sm hover:bg-white"
            disabled={disabled}
          >
            <span className={value ? "text-sky-900" : "text-sky-700/70"}>{selectedLabel}</span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-sky-600" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
          <Command>
            <div className="flex items-center gap-2 border-b border-sky-100 px-3 py-2">
              <Search className="h-4 w-4 text-sky-400" />
              <CommandInput
                placeholder={`Search ${label.toLowerCase()}`}
                value={search}
                onValueChange={setSearch}
                className="border-0 bg-transparent p-0 text-sm outline-none"
              />
            </div>
            <CommandList>
              <CommandEmpty>No matching option found.</CommandEmpty>
              <CommandGroup>
                {filteredOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => {
                      onValueChange(option.value)
                      setSearch("")
                      setOpen(false)
                    }}
                    className="cursor-pointer"
                  >
                    <Check className={`mr-2 h-4 w-4 ${value === option.value ? "opacity-100" : "opacity-0"}`} />
                    <span>{option.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}

function BookingSummary({ booking }: { booking: BookingRecord }) {
  return (
    <div className="rounded-2xl border border-sky-100 bg-white/80 p-4 text-sm text-sky-800 shadow-sm">
      <div className="flex flex-col gap-1">
        <p className="text-lg font-semibold text-sky-950">{booking.name}</p>
        <p className="font-medium text-sky-700">{booking.mobile}</p>
        <p className="whitespace-pre-wrap text-sky-700">{booking.address}</p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">English date</p>
          <p className="mt-1 font-medium">{booking.english_date}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">Tamil month</p>
          <p className="mt-1 font-medium">{booking.tamil_month}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">Paksha</p>
          <p className="mt-1 font-medium">{booking.paksha}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">Tithi</p>
          <p className="mt-1 font-medium">{booking.tithi}</p>
        </div>
      </div>
      {booking.acharryan ? (
        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-500">Acharryan</p>
          <p className="mt-1 font-medium">{booking.acharryan}</p>
        </div>
      ) : null}
    </div>
  )
}

export function AstrologyEntryForm() {
  const [formValues, setFormValues] = useState<FormValues>(initialValues)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [savedBooking, setSavedBooking] = useState<BookingRecord | null>(null)
  const [lookupMobile, setLookupMobile] = useState("")
  const [lookupBookings, setLookupBookings] = useState<BookingRecord[]>([])
  const [lookupMessage, setLookupMessage] = useState("")
  const [isLookupPending, setIsLookupPending] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const [extraValues, setExtraValues] = useState<Record<string, string>>(() => {
    const fields = (formConfig?.extraFields ?? []) as Array<{ name: string }>
    return fields.reduce((acc, f) => ({ ...acc, [f.name]: "" }), {} as Record<string, string>)
  })

  const [state, formAction, isPending] = useActionState(saveAstrologyEntry, initialState)

  const handleChange = (field: keyof FormValues) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = field === "mobile" ? event.target.value.replace(/\D/g, "").slice(0, 10) : event.target.value
    setFormValues((current) => ({ ...current, [field]: value }))
  }

  useEffect(() => {
    if (!state.message) return

    if (state.success) {
      toast.success(state.message)
      setSavedBooking(state.booking ?? null)
      setFormValues(initialValues)
      setExtraValues((prev) => Object.keys(prev).reduce((acc, k) => ({ ...acc, [k]: "" }), {} as Record<string, string>))
      setSelectedDate(undefined)
    } else {
      toast.error(state.message)
    }
  }, [state.message, state.success, state.booking])

  const handleReset = () => {
    setFormValues(initialValues)
    setExtraValues((prev) => Object.keys(prev).reduce((acc, k) => ({ ...acc, [k]: "" }), {} as Record<string, string>))
    setSelectedDate(undefined)
  }

  const handleLookup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedMobile = lookupMobile.trim()

    if (!/^[0-9]{10}$/.test(normalizedMobile)) {
      setLookupBookings([])
      setLookupMessage("Please enter a valid 10-digit mobile number.")
      return
    }

    setIsLookupPending(true)
    const bookings = await getAstrologyEntriesByMobile(normalizedMobile)
    setIsLookupPending(false)
    setLookupBookings(bookings)
    setLookupMessage(bookings.length ? "" : "No active bookings were found for this mobile number.")
  }

  const handleConfirmSave = () => {
    setIsConfirmOpen(false)
    formRef.current?.requestSubmit()
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Toaster richColors position="top-right" />
      <section className="overflow-hidden rounded-[28px] border-2 border-sky-200 bg-white shadow-[0_20px_80px_-24px_rgba(14,165,233,0.35)]">
        <div className="border-b border-sky-100 bg-sky-50 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Guest lookup</p>
              <h2 className="text-xl font-semibold text-sky-900">Find your booking by mobile number</h2>
            </div>
          </div>
        </div>
        <div className="space-y-5 p-6">
          <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleLookup}>
            <Input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              value={lookupMobile}
              onChange={(event) => setLookupMobile(event.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="Enter 10-digit mobile number"
              className="rounded-2xl border-sky-200 bg-white/80 px-4 py-3 shadow-sm focus:border-sky-400"
            />
            <Button type="submit" disabled={isLookupPending} className="rounded-2xl px-6 py-3">
              {isLookupPending ? "Searching..." : "Search"}
            </Button>
          </form>

          {lookupMessage ? (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-sky-50 px-4 py-5 text-center text-sky-700">
              {lookupMessage}
            </div>
          ) : null}

          {lookupBookings.length ? (
            <div className="space-y-3">
              {lookupBookings.map((booking) => (
                <BookingSummary key={booking.id} booking={booking} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <div className="overflow-hidden rounded-[28px] border-2 border-sky-200 bg-gradient-to-br from-white via-sky-50 to-sky-50 shadow-[0_20px_80px_-24px_rgba(14,165,233,0.35)]">
        <div className="bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 px-8 py-8 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <MoonStar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-sky-100">Upayadhar- Sardha Thithi Form</p>
              <h1 className="text-2xl font-semibold">Sardha Thithi Form</h1>
            </div>
          </div>
        </div>

        {savedBooking ? (
          <div className="space-y-5 p-8">
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">Saved successfully</p>
              <h2 className="mt-1 text-xl font-semibold">Your Sardha Thithi booking summary</h2>
            </div>
            <BookingSummary booking={savedBooking} />
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                className="rounded-2xl border-sky-200 px-6 py-3 shadow-sm"
                onClick={() => setSavedBooking(null)}
              >
                Add another booking
              </Button>
            </div>
          </div>
        ) : (
          <form ref={formRef} action={formAction} className="space-y-6 p-8">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="name" className="text-sm font-semibold text-sky-700">
                  Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={formValues.name}
                  onChange={handleChange("name")}
                  placeholder="Enter the person's name"
                  maxLength={100}
                  required
                  disabled={isPending}
                  aria-describedby="name-help"
                  className="rounded-2xl border-sky-200 bg-white/80 px-4 py-3 shadow-sm focus:border-sky-400"
                />
                <p id="name-help" className="text-sm text-sky-700/70">
                  Required, maximum 100 characters
                </p>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="mobile" className="text-sm font-semibold text-sky-700">
                  Mobile number
                </Label>
                <Input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  value={formValues.mobile}
                  onChange={handleChange("mobile")}
                  placeholder="Enter 10-digit mobile number"
                  maxLength={10}
                  required
                  disabled={isPending}
                  aria-describedby="mobile-help"
                  className="rounded-2xl border-sky-200 bg-white/80 px-4 py-3 shadow-sm focus:border-sky-400"
                />
                <p id="mobile-help" className="text-sm text-sky-700/70">
                  Required for guest booking lookup
                </p>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address" className="text-sm font-semibold text-sky-700">
                  Address
                </Label>
                <Textarea
                  id="address"
                  name="address"
                  value={formValues.address}
                  onChange={handleChange("address")}
                  placeholder="Enter the full address"
                  rows={4}
                  maxLength={500}
                  required
                  disabled={isPending}
                  aria-describedby="address-help"
                  className="rounded-2xl border-sky-200 bg-white/80 px-4 py-3 shadow-sm focus:border-sky-400"
                />
                <p id="address-help" className="text-sm text-sky-700/70">
                  Required, maximum 500 characters
                </p>
              </div>

              <SearchableSelect
                id="tamil_month"
                name="tamil_month"
                label="Tamil Month"
                placeholder="Select a month"
                options={tamilMonths}
                value={formValues.tamil_month}
                onValueChange={(value) => setFormValues((current) => ({ ...current, tamil_month: value }))}
                disabled={isPending}
                required
                description="Required, searchable list"
              />

              <SearchableSelect
                id="paksha"
                name="paksha"
                label="Paksha"
                placeholder="Select paksha"
                options={pakshas}
                value={formValues.paksha}
                onValueChange={(value) => setFormValues((current) => ({ ...current, paksha: value }))}
                disabled={isPending}
                required
                description="Required, searchable list"
              />

              <SearchableSelect
                id="tithi"
                name="tithi"
                label="Tithi"
                placeholder="Select a tithi"
                options={tithis}
                value={formValues.tithi}
                onValueChange={(value) => setFormValues((current) => ({ ...current, tithi: value }))}
                disabled={isPending}
                required
                description="Required, searchable list"
              />

              {(formConfig?.extraFields ?? []).map((field) => (
                <div className="space-y-2" key={field.name}>
                  <Label htmlFor={field.name} className="text-sm font-semibold text-sky-700">
                    {field.label}
                  </Label>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="text"
                    value={extraValues[field.name] ?? ""}
                    onChange={(e) => setExtraValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
                    placeholder={field.placeholder ?? ""}
                    disabled={isPending}
                    className="rounded-2xl border-sky-200 bg-white/80 px-4 py-3 shadow-sm focus:border-sky-400"
                  />
                </div>
              ))}

              <div className="space-y-2">
                <Label htmlFor="english_date_button" className="text-sm font-semibold text-sky-700">
                  English Date
                </Label>
                <input id="english_date" name="english_date" type="hidden" value={formValues.english_date} />
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="english_date_button"
                      type="button"
                      variant="outline"
                      className="w-full justify-start rounded-2xl border-sky-200 bg-white/80 px-4 py-3 text-left shadow-sm hover:bg-white"
                      disabled={isPending}
                      aria-label="Select English date"
                    >
                      <CalendarDays className="mr-2 h-4 w-4 text-sky-600" />
                      <span className={selectedDate ? "text-sky-900" : "text-sky-700/70"}>
                        {selectedDate ? format(selectedDate, "dd/MM/yyyy") : "Select a date"}
                      </span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        if (!date) return

                        const formatted = format(date, "dd/MM/yyyy")
                        setSelectedDate(date)
                        setFormValues((current) => ({ ...current, english_date: formatted }))
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <p className="text-sm text-sky-700/70">Required, format DD/MM/YYYY</p>
              </div>
            </div>

            <div className="rounded-3xl border border-sky-200 bg-sky-100 p-5 shadow-inner">
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-sky-700">
                <Check className="h-4 w-4" />
                Ready to save once you confirm the details above.
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="rounded-2xl border-sky-200 px-6 py-3 shadow-sm"
                onClick={handleReset}
                disabled={isPending}
              >
                Reset
              </Button>
              <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
                <Button
                  type="button"
                  className="rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 px-6 py-3 text-white shadow-lg shadow-sky-200 hover:from-sky-700 hover:to-blue-700"
                  onClick={() => setIsConfirmOpen(true)}
                  disabled={isPending}
                >
                  {isPending ? (
                    <>
                      <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save"
                  )}
                </Button>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm this submission</AlertDialogTitle>
                    <AlertDialogDescription>
                      Review the details and confirm that you want to save this Panchangam entry to the database.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleConfirmSave}>Confirm save</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </form>
        )}
      </div>

    </div>
  )
}
