import { MainLayout } from "@/components/main-layout"
import { BookingsManager } from "@/components/bookings-manager"
import { getBookingsForView, isAdminAuthenticated } from "@/app/actions"
import { redirect } from "next/navigation"

export default async function BookingsPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login?next=%2Fbookings")
  const bookings = await getBookingsForView()

  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 py-8">
        <BookingsManager initialBookings={bookings} />
      </div>
    </MainLayout>
  )
}
