'use client'

import React from 'react'
import { FiMic, FiBarChart2, FiBookOpen, FiCircle } from 'react-icons/fi'
import type { Screen } from './types'

interface SidebarProps {
  activeScreen: Screen
  onNavigate: (screen: Screen) => void
  isAgentOnline: boolean
}

const NAV_ITEMS: { screen: Screen; label: string; icon: React.ReactNode }[] = [
  { screen: 'voice', label: 'Voice Console', icon: <FiMic className="w-5 h-5" /> },
  { screen: 'dashboard', label: 'Call Dashboard', icon: <FiBarChart2 className="w-5 h-5" /> },
  { screen: 'knowledge', label: 'Knowledge Base', icon: <FiBookOpen className="w-5 h-5" /> },
]

export default function Sidebar({ activeScreen, onNavigate, isAgentOnline }: SidebarProps) {
  return (
    <aside className="w-64 h-screen flex flex-col backdrop-blur-[16px] bg-white/[0.75] border-r border-white/[0.18] shrink-0">
      {/* Branding */}
      <div className="px-6 py-6 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <FiBookOpen className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground font-sans tracking-tight">SchoolConnect</h1>
            <p className="text-xs text-muted-foreground">Voice Assistant</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeScreen === item.screen
          return (
            <button
              key={item.screen}
              onClick={() => onNavigate(item.screen)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Agent Status */}
      <div className="px-4 py-4 border-t border-border/50">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50">
          <FiCircle className={`w-3 h-3 fill-current ${isAgentOnline ? 'text-emerald-500' : 'text-gray-400'}`} />
          <span className="text-xs font-medium text-foreground">
            Agent {isAgentOnline ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>
    </aside>
  )
}
