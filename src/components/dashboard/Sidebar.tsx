'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart3,
  ClipboardList,
  FlaskConical,
  LayoutDashboard,
  MessageCircle,
  MessageSquare,
  Settings,
} from 'lucide-react'

import { cn } from '@/lib/utils'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: MessageSquare, label: 'Inbox', href: '/inbox' },
  { icon: FlaskConical, label: 'Exames', href: '/exames' },
  { icon: ClipboardList, label: 'Orcamentos', href: '/orcamentos' },
  { icon: MessageCircle, label: 'WhatsApp', href: '/whatsapp' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
  { icon: Settings, label: 'Configuracoes', href: '/settings' },
]

interface SidebarProps {
  variant?: 'desktop' | 'mobile'
  onNavigate?: () => void
}

export function Sidebar({ variant = 'desktop', onNavigate }: SidebarProps) {
  const pathname = usePathname()
  const containerClass =
    variant === 'desktop'
      ? 'hidden w-64 border-r bg-white lg:block'
      : 'block h-full w-64 border-r bg-white shadow-lg'

  return (
    <aside className={containerClass}>
      <nav className="space-y-1 p-4">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                isActive ? 'bg-blue-50 font-semibold text-blue-600' : 'text-gray-700 hover:bg-gray-100',
              )}
              onClick={() => onNavigate?.()}
            >
              <Icon className="h-5 w-5" aria-hidden />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
