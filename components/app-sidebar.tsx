"use client"

import { CalendarDays, FileText, LayoutDashboard, Sparkles, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

type MenuItem = {
	title: string
	href: string
	icon?: LucideIcon
	image?: string
}

const menuItems: MenuItem[] = [
	{
		title: "Upayadhar- Sardha Thithi Form",
		href: "/form",
		icon: FileText,
	},
	{
		title: "Bookings",
		href: "/bookings",
		icon: CalendarDays,
	},
	{
		title: "Hayagriva Registration",
		href: "/hayagriva",
		image: "/images/hayagriva-form-header.jpeg",
	},
	{
		title: "Hayagriva Dashboard",
		href: "/hayagriva/dashboard",
		icon: LayoutDashboard,
	},
]

export function AppSidebar() {
	const pathname = usePathname()

	return (
		<aside className="w-64 min-h-screen bg-gradient-to-b from-sky-50 via-sky-25 to-sky-50 border-r-2 border-sky-300 flex flex-col shadow-xl">
			<div className="p-4 border-b border-sky-200">
				<div className="flex items-center gap-2 text-sky-700">
					<Sparkles className="h-5 w-5 text-sky-600" />
					<span className="font-semibold text-lg">Menu</span>
				</div>
			</div>
			<nav className="flex-1 p-4">
				<ul className="flex flex-col gap-3">
					{menuItems.map((item) => {
						const isActive = pathname === item.href
						return (
							<li key={item.href}>
								<Link
									href={item.href}
									className={cn(
										"flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 border-2",
										isActive
											? "bg-gradient-to-r from-sky-600 to-blue-600 text-white border-sky-700 shadow-lg shadow-sky-300"
											: "bg-white/60 text-sky-800 border-sky-200 hover:bg-gradient-to-r hover:from-sky-100 hover:to-blue-100 hover:border-sky-300 hover:shadow-md"
									)}
								>
									{item.image ? (
										<img src={item.image} alt="" className="h-5 w-5 shrink-0 rounded object-cover" />
									) : item.icon ? (
										<item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-sky-600")} />
									) : null}
									{item.title}
								</Link>
							</li>
						)
					})}
				</ul>
			</nav>
			<div className="p-4 border-t border-sky-200 bg-gradient-to-r from-sky-100 to-sky-100">
				<p className="text-xs text-sky-600 text-center">Veda Samrakshanam</p>
			</div>
		</aside>
	)
}
