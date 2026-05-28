"use client"

import { format } from "date-fns"
import { fr } from "date-fns/locale"
import {
  Flame,
  Target,
  Dumbbell,
  Timer,
  TrendingUp,
  Calendar,
  ChevronRight,
  Zap,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useGymStore } from "@/lib/store"

interface HomePageProps {
  onNavigate: (tab: "home" | "workouts" | "calendar" | "progress") => void
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { workouts, workoutTemplates, startWorkoutFromTemplate } = useGymStore()

  const totalWorkouts = workouts.length
  const totalSetsCompleted = workouts.reduce(
    (acc, w) =>
      acc +
      w.exercises.reduce(
        (eAcc, e) => eAcc + e.sets.filter((s) => s.completed).length,
        0
      ),
    0
  )
  const totalWeight = workouts.reduce(
    (acc, w) =>
      acc +
      w.exercises.reduce(
        (eAcc, e) =>
          eAcc +
          e.sets
            .filter((s) => s.completed)
            .reduce((sAcc, s) => sAcc + s.weight * s.reps, 0),
        0
      ),
    0
  )
  const totalMinutes = workouts.reduce((acc, w) => acc + (w.duration || 0), 0)

  // Get recent workouts (last 3)
  const recentWorkouts = workouts.slice(0, 3)

  // Get this week's workout count
  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const workoutsThisWeek = workouts.filter(
    (w) => new Date(w.date) >= oneWeekAgo
  ).length

  // Get current streak
  const getStreak = () => {
    if (workouts.length === 0) return 0
    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(checkDate.getDate() - i)
      const hasWorkout = workouts.some(w => {
        const workoutDate = new Date(w.date)
        workoutDate.setHours(0, 0, 0, 0)
        return workoutDate.getTime() === checkDate.getTime()
      })
      if (hasWorkout) streak++
      else if (i > 0) break
    }
    return streak
  }

  const currentStreak = getStreak()

  return (
    <div className="space-y-5 pb-4">
      {/* Welcome Section */}
      <div className="pt-1">
        <p className="text-muted-foreground text-sm mb-1">Bon retour</p>
        <h2 className="text-2xl font-bold text-foreground tracking-tight">
          {workoutsThisWeek > 0
            ? `${workoutsThisWeek} séance${workoutsThisWeek > 1 ? "s" : ""} cette semaine`
            : "Prêt à t'entraîner ?"}
        </h2>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-gradient-to-br from-primary/20 to-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-3xl font-bold text-foreground tracking-tight">{totalWorkouts}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Séances</p>
              </div>
              <div className="p-2 rounded-xl bg-primary/20">
                <Flame className="h-4 w-4 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-accent/20 to-accent/5 border-accent/20">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-3xl font-bold text-foreground tracking-tight">{totalSetsCompleted}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Séries</p>
              </div>
              <div className="p-2 rounded-xl bg-accent/20">
                <Target className="h-4 w-4 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-chart-3/20 to-chart-3/5 border-chart-3/20">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-3xl font-bold text-foreground tracking-tight">
                  {totalWeight >= 1000
                    ? `${(totalWeight / 1000).toFixed(1)}k`
                    : totalWeight}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">Volume (kg)</p>
              </div>
              <div className="p-2 rounded-xl bg-chart-3/20">
                <Dumbbell className="h-4 w-4 text-chart-3" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-chart-4/20 to-chart-4/5 border-chart-4/20">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-3xl font-bold text-foreground tracking-tight">{totalMinutes}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Minutes</p>
              </div>
              <div className="p-2 rounded-xl bg-chart-4/20">
                <Timer className="h-4 w-4 text-chart-4" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Streak Card */}
      {currentStreak > 0 && (
        <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-primary/20">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{currentStreak} jour{currentStreak > 1 ? "s" : ""} de suite</p>
                <p className="text-sm text-muted-foreground">Continue comme ça !</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Start Workouts */}
      {workoutTemplates.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Démarrage rapide</h3>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground h-8 text-xs"
              onClick={() => onNavigate("workouts")}
            >
              Voir tout
              <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
            {workoutTemplates.slice(0, 4).map((template) => (
              <Button
                key={template.id}
                variant="outline"
                className="shrink-0 h-auto py-3 px-4 flex flex-col items-start gap-0.5 border-border/50 bg-card hover:bg-secondary hover:border-primary/30 text-foreground rounded-2xl min-w-[140px]"
                onClick={() => startWorkoutFromTemplate(template.id)}
              >
                <span className="font-semibold text-sm truncate w-full text-left">
                  {template.name}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {template.exercises.length} exercice{template.exercises.length > 1 ? "s" : ""}
                </span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <Card className="bg-card border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-foreground text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              Activité récente
            </CardTitle>
            {workouts.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground h-8 text-xs"
                onClick={() => onNavigate("progress")}
              >
                <TrendingUp className="h-3 w-3 mr-1" />
                Progrès
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {recentWorkouts.length > 0 ? (
            <div className="space-y-2">
              {recentWorkouts.map((workout) => {
                const totalVolume = workout.exercises.reduce(
                  (acc, e) =>
                    acc +
                    e.sets
                      .filter((s) => s.completed)
                      .reduce((sAcc, s) => sAcc + s.weight * s.reps, 0),
                  0
                )
                return (
                  <div
                    key={workout.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 hover:bg-secondary/80 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground truncate">{workout.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(workout.date), "d MMM", { locale: fr })} &middot; {workout.duration || 0} min
                      </p>
                    </div>
                    <div className="text-right ml-3">
                      <p className="font-semibold text-primary tabular-nums">
                        {totalVolume.toLocaleString()} kg
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {workout.exercises.length} exercice{workout.exercises.length > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="py-8 text-center">
              <div className="p-4 rounded-2xl bg-primary/10 w-fit mx-auto mb-4">
                <Dumbbell className="h-6 w-6 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Pas encore de séances
              </p>
              <Button
                onClick={() => onNavigate("workouts")}
                className="bg-primary hover:bg-primary/90 rounded-xl"
              >
                Commence ta première séance
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
