import { MainLayout } from "@/components/main-layout"
import { HayagrivaDashboard } from "@/components/hayagriva-dashboard"
import { getHayagrivaRegistrations, isAdminAuthenticated } from "@/app/actions"
import { redirect } from "next/navigation"

export default async function HayagrivaDashboardPage() {
  const registrations = await getHayagrivaRegistrations()
  const isAdmin = await isAdminAuthenticated()

  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 py-8">
        <HayagrivaDashboard initialRegistrations={registrations} isAdmin={isAdmin} />
      </div>
    </MainLayout>
  )
}
