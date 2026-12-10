import { MainLayout } from "@/components/main-layout"
import { HayagrivaRegistrationForm } from "@/components/hayagriva-registration-form"

export default function HayagrivaPage() {
  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 py-8">
        <HayagrivaRegistrationForm />
      </div>
    </MainLayout>
  )
}
