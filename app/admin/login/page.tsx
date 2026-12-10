import { MainLayout } from "@/components/main-layout"
import { AdminLoginForm } from "@/components/admin-login-form"

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const params = await searchParams
  const nextPath = Array.isArray(params.next) ? params.next[0] : params.next

  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-8">
        <AdminLoginForm nextPath={nextPath || "/bookings"} />
      </div>
    </MainLayout>
  )
}
