import { MainLayout } from "@/components/main-layout"
import { AdminLoginForm } from "@/components/admin-login-form"

export default function AdminLoginPage() {
  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-8">
        <AdminLoginForm />
      </div>
    </MainLayout>
  )
}
