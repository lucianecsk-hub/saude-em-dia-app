'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, ClipboardList, FlaskConical, LineChart, Leaf } from 'lucide-react'

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Início' },
  { href: '/dashboard/sintomas', icon: ClipboardList, label: 'Sintomas' },
  { href: '/dashboard/exames', icon: FlaskConical, label: 'Exames' },
  { href: '/dashboard/evolucao', icon: LineChart, label: 'Evolução' },
  { href: '/dashboard/alimentacao', icon: Leaf, label: 'Nutrição' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-gray-100 
                    safe-area-pb shadow-lg shadow-black/5">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link key={href} href={href} className={active ? 'nav-item-active' : 'nav-item-inactive'}>
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
