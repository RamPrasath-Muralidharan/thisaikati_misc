import { MainLayout } from "@/components/main-layout"
import { AstrologyEntryForm } from "@/components/astrology-entry-form"
import { getUpcomingAstrologyEntries } from "@/app/actions"

export default async function FormPage() {
  const upcomingBookings = await getUpcomingAstrologyEntries()

  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 py-8">
        <AstrologyEntryForm />

        <section className="overflow-hidden rounded-[28px] border-2 border-sky-200 bg-white shadow-[0_20px_80px_-24px_rgba(14,165,233,0.35)]">
          <div className="border-b border-sky-100 bg-sky-50 px-6 py-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Upcoming Bookings</p>
                <h2 className="text-xl font-semibold text-sky-900">Sorted by earliest English date</h2>
              </div>
              <span className="rounded-full bg-sky-600 px-3 py-1 text-sm font-medium text-white">
                {upcomingBookings.length} entries
              </span>
            </div>
          </div>

          <div className="p-6">
            {upcomingBookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-sky-200 bg-sky-50 px-4 py-8 text-center text-sky-700">
                No upcoming bookings found yet.
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingBookings.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-sky-100 bg-gradient-to-r from-white to-sky-50 p-4 shadow-sm"
                  >
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="text-lg font-semibold text-sky-900">{entry.name}</p>
                        <p className="text-sm text-sky-700">{entry.address}</p>
                      </div>
                      <div className="text-sm text-sky-700">
                        <p>
                          <span className="font-semibold">Date:</span> {entry.english_date}
                        </p>
                        <p>
                          <span className="font-semibold">Month:</span> {entry.tamil_month} • {entry.paksha} • {entry.tithi}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </MainLayout>
  )
}
