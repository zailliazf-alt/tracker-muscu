"use client"

import { useMemo, useState } from "react"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Area,
  AreaChart,
} from "recharts"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { TrendingUp, BarChart3, Dumbbell, Activity } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useGymStore } from "@/lib/store"

export function ProgressCharts() {
  const { workouts } = useGymStore()
  const [selectedExercise, setSelectedExercise] = useState<string>("")

  // Obtenir tous les exercices uniques
  const allExercises = useMemo(() => {
    const exercises = new Set<string>()
    workouts.forEach((w) => {
      w.exercises.forEach((e) => {
        exercises.add(e.name)
      })
    })
    return Array.from(exercises).sort()
  }, [workouts])

  // Définir l'exercice par défaut
  useMemo(() => {
    if (allExercises.length > 0 && !selectedExercise) {
      setSelectedExercise(allExercises[0])
    }
  }, [allExercises, selectedExercise])

  // Données volume dans le temps
  const volumeData = useMemo(() => {
    return workouts
      .slice()
      .reverse()
      .map((workout) => {
        const volume = workout.exercises.reduce(
          (acc, e) =>
            acc +
            e.sets
              .filter((s) => s.completed)
              .reduce((sAcc, s) => sAcc + s.weight * s.reps, 0),
          0
        )
        return {
          date: format(new Date(workout.date), "d MMM", { locale: fr }),
          volume,
          name: workout.name,
        }
      })
  }, [workouts])

  // Données progression exercice (poids max par session)
  const exerciseProgressData = useMemo(() => {
    if (!selectedExercise) return []

    return workouts
      .slice()
      .reverse()
      .filter((w) => w.exercises.some((e) => e.name === selectedExercise))
      .map((workout) => {
        const exercise = workout.exercises.find(
          (e) => e.name === selectedExercise
        )
        const maxWeight = exercise
          ? Math.max(
              ...exercise.sets.filter((s) => s.completed).map((s) => s.weight),
              0
            )
          : 0
        const totalVolume = exercise
          ? exercise.sets
              .filter((s) => s.completed)
              .reduce((acc, s) => acc + s.weight * s.reps, 0)
          : 0

        return {
          date: format(new Date(workout.date), "d MMM", { locale: fr }),
          maxWeight,
          volume: totalVolume,
        }
      })
  }, [workouts, selectedExercise])

  // Distribution par groupe musculaire
  const muscleGroupData = useMemo(() => {
    const groups: Record<string, number> = {}
    const translations: Record<string, string> = {
      "Chest": "Pectoraux",
      "Back": "Dos",
      "Legs": "Jambes",
      "Shoulders": "Épaules",
      "Arms": "Bras",
      "Core": "Abdos",
      "Pectoraux": "Pectoraux",
      "Dos": "Dos",
      "Jambes": "Jambes",
      "Épaules": "Épaules",
      "Bras": "Bras",
      "Abdos": "Abdos"
    }
    workouts.forEach((w) => {
      w.exercises.forEach((e) => {
        const sets = e.sets.filter((s) => s.completed).length
        const translatedGroup = translations[e.muscleGroup] || e.muscleGroup
        groups[translatedGroup] = (groups[translatedGroup] || 0) + sets
      })
    })
    return Object.entries(groups)
      .map(([name, sets]) => ({ name, sets }))
      .sort((a, b) => b.sets - a.sets)
  }, [workouts])

  if (workouts.length === 0) {
    return (
      <div className="space-y-5 pb-4">
        <div className="pt-1">
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Progrès</h2>
          <p className="text-muted-foreground text-sm">Suis ton évolution</p>
        </div>
        
        <Card className="bg-card border-border/50 border-dashed">
          <CardContent className="py-12 text-center">
            <div className="p-4 rounded-2xl bg-primary/10 w-fit mx-auto mb-4">
              <Activity className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Pas encore de données
            </h3>
            <p className="text-muted-foreground text-sm">
              Termine des entraînements pour voir tes graphiques de progression
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-5 pb-4">
      {/* En-tête */}
      <div className="pt-1">
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Progrès</h2>
        <p className="text-muted-foreground text-sm">Suis ton évolution</p>
      </div>

      {/* Volume dans le temps */}
      <Card className="bg-card border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-foreground text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Volume total
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  opacity={0.3}
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                  dx={-10}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                    fontSize: "12px",
                  }}
                  labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
                  formatter={(value: number) => [
                    `${value.toLocaleString()} kg`,
                    "Volume",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="volume"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fill="url(#volumeGradient)"
                  dot={{ fill: "var(--primary)", strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5, fill: "var(--primary)", stroke: "var(--background)", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Progression exercice */}
      {allExercises.length > 0 && (
        <Card className="bg-card border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <CardTitle className="text-foreground text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-accent" />
                Progression exercice
              </CardTitle>
              <Select
                value={selectedExercise}
                onValueChange={setSelectedExercise}
              >
                <SelectTrigger className="w-40 bg-secondary border-border/50 text-foreground rounded-xl h-9 text-sm">
                  <SelectValue placeholder="Choisir exercice" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/50 rounded-xl">
                  {allExercises.map((exercise) => (
                    <SelectItem
                      key={exercise}
                      value={exercise}
                      className="text-foreground hover:bg-secondary focus:bg-secondary rounded-lg text-sm"
                    >
                      {exercise}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {exerciseProgressData.length > 0 ? (
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={exerciseProgressData}>
                    <defs>
                      <linearGradient id="exerciseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      opacity={0.3}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      stroke="var(--muted-foreground)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis
                      stroke="var(--muted-foreground)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}kg`}
                      dx={-10}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "12px",
                        color: "var(--foreground)",
                        fontSize: "12px",
                      }}
                      labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
                      formatter={(value: number, name: string) => [
                        `${value} kg`,
                        name === "maxWeight" ? "Poids max" : "Volume",
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="maxWeight"
                      stroke="var(--accent)"
                      strokeWidth={2}
                      fill="url(#exerciseGradient)"
                      dot={{ fill: "var(--accent)", strokeWidth: 0, r: 3 }}
                      activeDot={{ r: 5, fill: "var(--accent)", stroke: "var(--background)", strokeWidth: 2 }}
                      name="maxWeight"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">
                Pas de données pour cet exercice
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Distribution groupes musculaires */}
      <Card className="bg-card border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-foreground text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-chart-3" />
            Séries par groupe musculaire
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={muscleGroupData} layout="vertical" barCategoryGap={8}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  opacity={0.3}
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={70}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                    fontSize: "12px",
                  }}
                  labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
                  formatter={(value: number) => [`${value} séries`, "Total"]}
                />
                <Bar
                  dataKey="sets"
                  fill="var(--chart-3)"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
