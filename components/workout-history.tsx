"use client"

import { format } from "date-fns"
import { fr } from "date-fns/locale"
import {
  Calendar,
  Clock,
  Dumbbell,
  Trash2,
  ChevronDown,
  ChevronUp,
  History,
} from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useGymStore } from "@/lib/store"

export function WorkoutHistory() {
  const { workouts, deleteWorkout } = useGymStore()
  const [expandedWorkouts, setExpandedWorkouts] = useState<Set<string>>(
    new Set()
  )

  const toggleWorkout = (id: string) => {
    setExpandedWorkouts((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const translateMuscleGroup = (group: string) => {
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
    return translations[group] || group
  }

  if (workouts.length === 0) {
    return (
      <Card className="bg-card border-border/50 border-dashed">
        <CardContent className="py-10 text-center">
          <div className="p-4 rounded-2xl bg-primary/10 w-fit mx-auto mb-4">
            <History className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">
            Aucun historique
          </h3>
          <p className="text-muted-foreground text-sm">
            Termine ton premier entraînement pour le voir ici
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-2">
      {workouts.map((workout) => {
        const totalVolume = workout.exercises.reduce(
          (acc, e) =>
            acc +
            e.sets
              .filter((s) => s.completed)
              .reduce((sAcc, s) => sAcc + s.weight * s.reps, 0),
          0
        )
        const totalSets = workout.exercises.reduce(
          (acc, e) => acc + e.sets.filter((s) => s.completed).length,
          0
        )
        const isExpanded = expandedWorkouts.has(workout.id)

        return (
          <Card
            key={workout.id}
            className="bg-card border-border/50 overflow-hidden"
          >
            <CardHeader
              className="cursor-pointer hover:bg-secondary/30 transition-colors py-4"
              onClick={() => toggleWorkout(workout.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h3 className="text-base font-semibold text-foreground truncate">
                      {workout.name}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(workout.date), "d MMM", { locale: fr })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {workout.duration || 0} min
                    </span>
                    <span className="flex items-center gap-1">
                      <Dumbbell className="h-3 w-3" />
                      {totalSets} série{totalSets > 1 ? "s" : ""}
                    </span>
                    <span className="text-primary font-semibold">
                      {totalVolume.toLocaleString()} kg
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 ml-2">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-card border-border/50 rounded-2xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-foreground">
                          Supprimer cet entraînement ?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-muted-foreground">
                          Cette action est irréversible. Cet entraînement sera définitivement supprimé de ton historique.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="bg-secondary border-border/50 text-foreground hover:bg-secondary/80 rounded-xl">
                          Annuler
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteWorkout(workout.id)}
                          className="bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-xl"
                        >
                          Supprimer
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </div>
            </CardHeader>
            {isExpanded && (
              <CardContent className="pt-0 border-t border-border/50">
                <div className="space-y-4 pt-4">
                  {workout.exercises.map((exercise) => (
                    <div key={exercise.id}>
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-foreground text-sm">
                          {exercise.name}
                        </h4>
                        <Badge
                          variant="secondary"
                          className="bg-secondary/80 text-muted-foreground text-[10px] font-medium rounded-md"
                        >
                          {translateMuscleGroup(exercise.muscleGroup)}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="text-muted-foreground font-semibold uppercase tracking-wider">
                          Série
                        </div>
                        <div className="text-muted-foreground font-semibold text-center uppercase tracking-wider">
                          Poids
                        </div>
                        <div className="text-muted-foreground font-semibold text-center uppercase tracking-wider">
                          Reps
                        </div>
                        {exercise.sets
                          .filter((s) => s.completed)
                          .map((set, i) => (
                            <>
                              <div
                                key={`${set.id}-num`}
                                className="text-foreground py-1"
                              >
                                {i + 1}
                              </div>
                              <div
                                key={`${set.id}-weight`}
                                className="text-foreground text-center py-1 tabular-nums"
                              >
                                {set.weight} kg
                              </div>
                              <div
                                key={`${set.id}-reps`}
                                className="text-foreground text-center py-1 tabular-nums"
                              >
                                {set.reps}
                              </div>
                            </>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>
        )
      })}
    </div>
  )
}
