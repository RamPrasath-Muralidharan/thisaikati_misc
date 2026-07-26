import { MainLayout } from "@/components/main-layout"
import { AstrologyEntryForm } from "@/components/astrology-entry-form"

export default async function FormPage() {
  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 py-8">
        <AstrologyEntryForm />
      </div>
    </MainLayout>
  )
}
