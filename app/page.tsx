'use client'

import React, { useState } from 'react'
import Sidebar from '@/components/schoolconnect/Sidebar'
import VoiceConsole from '@/components/schoolconnect/VoiceConsole'
import CallDashboard from '@/components/schoolconnect/CallDashboard'
import KnowledgeBaseScreen from '@/components/schoolconnect/KnowledgeBaseScreen'
import type { Screen } from '@/components/schoolconnect/types'
import { FiMenu, FiX } from 'react-icons/fi'

// ErrorBoundary class component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [activeScreen, setActiveScreen] = useState<Screen>('voice')
  const [isAgentOnline, setIsAgentOnline] = useState(true)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  const handleNavigate = (screen: Screen) => {
    setActiveScreen(screen)
    setIsMobileSidebarOpen(false)
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)] text-foreground flex">
        {/* Mobile sidebar toggle */}
        <button
          className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 rounded-xl bg-white/80 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-md"
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        >
          {isMobileSidebarOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
        </button>

        {/* Mobile overlay */}
        {isMobileSidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-30 bg-black/20 backdrop-blur-sm"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div className={`fixed lg:static z-40 transition-transform duration-300 ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <Sidebar
            activeScreen={activeScreen}
            onNavigate={handleNavigate}
            isAgentOnline={isAgentOnline}
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 min-h-screen overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-16 lg:pt-8">
            {activeScreen === 'voice' && (
              <VoiceConsole
                isAgentOnline={isAgentOnline}
                onToggleAgent={setIsAgentOnline}
              />
            )}
            {activeScreen === 'dashboard' && <CallDashboard />}
            {activeScreen === 'knowledge' && <KnowledgeBaseScreen />}

            {/* Agent Info Footer */}
            <div className="mt-8 pt-6 border-t border-border/40">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${isAgentOnline ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                  <span className="font-medium">School Voice Assistant</span>
                  <span className="text-muted-foreground/60">|</span>
                  <span>Voice Agent (Inbound)</span>
                  <span className="text-muted-foreground/60">|</span>
                  <span className="font-mono text-[10px]">69a186...903c</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
