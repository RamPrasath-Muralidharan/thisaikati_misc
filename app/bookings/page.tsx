import { MainLayout } from "@/components/main-layout"
import { BookingsManager } from "@/components/bookings-manager"
import { getBookingsForView } from "@/app/actions"

export default async function BookingsPage() {
  const bookings = await getBookingsForView()

  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 py-8">
        <BookingsManager initialBookings={bookings} />
      </div>
    </MainLayout>
  )
}
