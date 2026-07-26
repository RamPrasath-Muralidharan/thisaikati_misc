import { MainLayout } from "@/components/main-layout"
import { RoleSelectionCard } from "@/components/role-selection-card"

export default function Page() {
  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 py-8">
        <RoleSelectionCard />
      </div>
    </MainLayout>
  )
}
