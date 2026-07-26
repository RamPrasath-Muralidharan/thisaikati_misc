"use client"

import { AppHeader } from "./app-header"
import { AppSidebar } from "./app-sidebar"

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-sky-50 via-sky-25 to-sky-50">
      <AppHeader />
      <div className="flex flex-1">
        <AppSidebar />
        <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-sky-50/50 via-sky-25/50 to-sky-50/50">
          {children}
        </main>
      </div>
    </div>
  )
}
