import { MainLayout } from "@/components/main-layout"
import { AstrologyEntryForm } from "@/components/astrology-entry-form"

export default function FormPage() {
  return (
    <MainLayout>
      <div className="flex items-center justify-center py-8">
        <AstrologyEntryForm />
      </div>
    </MainLayout>
  )
}
