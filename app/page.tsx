"use client"

import { useState } from "react"
import { Dumbbell } from "lucide-react"
import { useGymStore } from "@/lib/store"
import { ActiveWorkout } from "@/components/active-workout"
import { BottomNav } from "@/components/bottom-nav"
import { HomePage } from "@/components/home-page"
import { WorkoutsPage } from "@/components/workouts-page"
import { CalendarPage } from "@/components/calendar-page"
import { ProgressCharts } from "@/components/progress-charts"
import { WorkoutHistory } from "@/components/workout-history"

type Tab = "home" | "workouts" | "calendar" | "progress"

export default function GymTracker() {
  const { currentWorkout } = useGymStore()
  const [activeTab, setActiveTab] = useState<Tab>("home")

  if (currentWorkout) {
    return <ActiveWorkout />
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-background/80 backdrop-blur-xl sticky top-0 z-50 border-b border-border/30">
        <div className="container mx-auto px-4 py-4 max-w-md">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
              <Dumbbell className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground tracking-tight">GymTrack</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-4 max-w-md">
        {activeTab === "home" && <HomePage onNavigate={setActiveTab} />}
        
        {activeTab === "workouts" && <WorkoutsPage />}
        
        {activeTab === "calendar" && <CalendarPage />}
        
        {activeTab === "progress" && (
          <div className="space-y-5">
            <ProgressCharts />
            <div className="pt-2">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Historique</h3>
              <WorkoutHistory />
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}
