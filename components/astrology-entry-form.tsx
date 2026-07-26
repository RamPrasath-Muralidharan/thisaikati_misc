"use client"

import { useActionState, useEffect, useMemo, useRef, useState } from "react"
import { format } from "date-fns"
import { CalendarDays, Check, ChevronDown, LoaderCircle, MoonStar, Sparkles, Search } from "lucide-react"
import { toast } from "sonner"

import { saveAstrologyEntry, type FormState } from "@/app/actions"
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
  address: string
  tamil_month: string
  paksha: string
  tithi: string
  english_date: string
}

const initialValues: FormValues = {
  name: "",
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
                    <Check
                      className={`mr-2 h-4 w-4 ${value === option.value ? "opacity-100" : "opacity-0"}`}
                    />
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

export function AstrologyEntryForm() {
  const [formValues, setFormValues] = useState<FormValues>(initialValues)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const [extraValues, setExtraValues] = useState<Record<string, string>>(() => {
    const fields = (formConfig?.extraFields ?? []) as Array<{ name: string }>
    return fields.reduce((acc, f) => ({ ...acc, [f.name]: "" }), {} as Record<string, string>)
  })

  const [state, formAction, isPending] = useActionState(saveAstrologyEntry, initialState)

  const handleChange = (field: keyof FormValues) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.value
    setFormValues((current) => ({ ...current, [field]: value }))
  }

  useEffect(() => {
    if (!state.message) {
      return
    }

    if (state.success) {
      toast.success(state.message)
      setFormValues(initialValues)
      setExtraValues((prev) => Object.keys(prev).reduce((acc, k) => ({ ...acc, [k]: "" }), {} as Record<string, string>))
      setSelectedDate(undefined)
    } else {
      toast.error(state.message)
    }
  }, [state.message, state.success])

  const handleReset = () => {
    setFormValues(initialValues)
    setExtraValues((prev) => Object.keys(prev).reduce((acc, k) => ({ ...acc, [k]: "" }), {} as Record<string, string>))
    setSelectedDate(undefined)
  }

  const handleConfirmSave = () => {
    setIsConfirmOpen(false)
    formRef.current?.requestSubmit()
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <Toaster richColors position="top-right" />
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
                placeholder="Enter the person’s name"
                maxLength={100}
                required
                disabled={isPending}
                aria-describedby="name-help"
                className="rounded-2xl border-sky-200 bg-white/80 px-4 py-3 shadow-sm focus:border-sky-400"
              />
              <p id="name-help" className="text-sm text-sky-700/70">
                Required • Maximum 100 characters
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
                Required • Maximum 500 characters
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
              description="Required • Searchable list"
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
              description="Required • Searchable list"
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
              description="Required • Searchable list"
            />

            {(formConfig?.extraFields ?? []).map((field) => (
              <div className="space-y-2" key={field.name}>
                <Label htmlFor={field.name} className="text-sm font-semibold text-sky-700">
                  {field.label}
                </Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type={field.type === "text" ? "text" : "text"}
                  value={extraValues[field.name] ?? ""}
                  onChange={(e) => setExtraValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
                  placeholder={field.placeholder ?? ""}
                  disabled={isPending}
                  className="rounded-2xl border-sky-200 bg-white/80 px-4 py-3 shadow-sm focus:border-sky-400"
                />
              </div>
            ))}

            <div className="space-y-2">
              <Label htmlFor="english_date" className="text-sm font-semibold text-sky-700">
                English Date
              </Label>
              <input id="english_date" name="english_date" type="hidden" value={formValues.english_date} />
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="english_date"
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
                      if (!date) {
                        return
                      }

                      const formatted = format(date, "dd/MM/yyyy")
                      setSelectedDate(date)
                      setFormValues((current) => ({ ...current, english_date: formatted }))
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <p className="text-sm text-sky-700/70">Required • Format DD/MM/YYYY</p>
            </div>
          </div>

          <div className="rounded-3xl border border-sky-200 bg-gradient-to-r from-sky-100 to-sky-100 p-5 shadow-inner">
            <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-sky-700">
              <Sparkles className="h-4 w-4" />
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
      </div>
    </div>
  )
}
