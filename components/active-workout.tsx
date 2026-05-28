"use client"

import { useState, useEffect } from "react"
import {
  Plus,
  X,
  Check,
  Trash2,
  Clock,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Search,
  Flame,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { Badge } from "@/components/ui/badge"
import { useGymStore } from "@/lib/store"
import { cn } from "@/lib/utils"

export function ActiveWorkout() {
  const {
    currentWorkout,
    endWorkout,
    addExercise,
    removeExercise,
    addSet,
    removeSet,
    updateSet,
    toggleSetComplete,
    exerciseTemplates,
    addExerciseTemplate,
    deleteExerciseTemplate,
  } = useGymStore()

  const [elapsedTime, setElapsedTime] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [customExerciseDialogOpen, setCustomExerciseDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedExercises, setExpandedExercises] = useState<Set<string>>(
    new Set()
  )

  const [customExerciseName, setCustomExerciseName] = useState("")
  const [customExerciseMuscle, setCustomExerciseMuscle] = useState("")
  const muscleGroups = ["Pectoraux", "Dos", "Jambes", "Épaules", "Bras", "Abdos"]
  const muscleGroupsMapping: Record<string, string> = {
    "Pectoraux": "Pectoraux",
    "Dos": "Dos", 
    "Jambes": "Jambes",
    "Épaules": "Épaules",
    "Bras": "Bras",
    "Abdos": "Abdos"
  }

  useEffect(() => {
    if (!currentWorkout) return

    const interval = setInterval(() => {
      const start = new Date(currentWorkout.date).getTime()
      const now = Date.now()
      setElapsedTime(Math.floor((now - start) / 1000))
    }, 1000)

    return () => clearInterval(interval)
  }, [currentWorkout])

  useEffect(() => {
    if (currentWorkout) {
      setExpandedExercises(new Set(currentWorkout.exercises.map((e) => e.id)))
    }
  }, [currentWorkout?.exercises.length])

  if (!currentWorkout) return null

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const filteredTemplates = exerciseTemplates.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const groupedTemplates = filteredTemplates.reduce(
    (acc, template) => {
      if (!acc[template.muscleGroup]) {
        acc[template.muscleGroup] = []
      }
      acc[template.muscleGroup].push(template)
      return acc
    },
    {} as Record<string, typeof exerciseTemplates>
  )

  const toggleExercise = (id: string) => {
    setExpandedExercises((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleAddCustomExercise = () => {
    if (customExerciseName.trim() && customExerciseMuscle) {
      const englishMuscleGroup = muscleGroupsMapping[customExerciseMuscle] || customExerciseMuscle
      addExerciseTemplate(customExerciseName.trim(), englishMuscleGroup)
      addExercise(customExerciseName.trim(), englishMuscleGroup)
      setCustomExerciseName("")
      setCustomExerciseMuscle("")
      setCustomExerciseDialogOpen(false)
      setDialogOpen(false)
    }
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

  const totalSets = currentWorkout.exercises.reduce(
    (acc, e) => acc + e.sets.length,
    0
  )
  const completedSets = currentWorkout.exercises.reduce(
    (acc, e) => acc + e.sets.filter((s) => s.completed).length,
    0
  )

  return (
    <div className="min-h-screen bg-background">
      {/* En-tête */}
      <header className="bg-background/80 backdrop-blur-xl sticky top-0 z-50 border-b border-border/30">
        <div className="container mx-auto px-4 py-4 max-w-md">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-foreground tracking-tight">
                {currentWorkout.name}
              </h1>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                <span className="flex items-center gap-1 font-medium text-primary">
                  <Clock className="h-3.5 w-3.5" />
                  {formatTime(elapsedTime)}
                </span>
                <span className="text-muted-foreground">
                  {completedSets}/{totalSets} séries
                </span>
              </div>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 rounded-xl h-10 px-5 font-semibold">
                  <Check className="h-4 w-4 mr-2" />
                  Terminer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-card border-border/50 rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-foreground">
                    Terminer l&apos;entraînement ?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-muted-foreground">
                    Ton entraînement sera sauvegardé avec {completedSets} séries complétées en {formatTime(elapsedTime)}.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-secondary border-border/50 text-foreground hover:bg-secondary/80 rounded-xl">
                    Annuler
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={endWorkout}
                    className="bg-primary hover:bg-primary/90 rounded-xl"
                  >
                    Terminer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-4 max-w-md space-y-3">
        {/* Exercices */}
        {currentWorkout.exercises.map((exercise, exerciseIndex) => (
          <Card key={exercise.id} className="bg-card border-border/50 overflow-hidden">
            <CardHeader
              className="cursor-pointer hover:bg-secondary/30 transition-colors py-3"
              onClick={() => toggleExercise(exercise.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                    {exerciseIndex + 1}
                  </div>
                  <div>
                    <CardTitle className="text-foreground text-base font-semibold">
                      {exercise.name}
                    </CardTitle>
                    <Badge
                      variant="secondary"
                      className="mt-1 bg-secondary/80 text-muted-foreground text-[10px] font-medium rounded-md"
                    >
                      {translateMuscleGroup(exercise.muscleGroup)}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {exercise.sets.filter((s) => s.completed).length}/
                    {exercise.sets.length}
                  </span>
                  {expandedExercises.has(exercise.id) ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </div>
            </CardHeader>
            {expandedExercises.has(exercise.id) && (
              <CardContent className="pt-0 pb-4">
                {/* En-têtes des séries */}
                <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-1.5 mb-2 px-1 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                  <span className="w-7 text-center">Série</span>
                  <span className="text-center">kg</span>
                  <span className="text-center">Reps</span>
                  <span className="w-9"></span>
                  <span className="w-9"></span>
                </div>

                {/* Séries */}
                <div className="space-y-1.5">
                  {exercise.sets.map((set, setIndex) => (
                    <div
                      key={set.id}
                      className={cn(
                        "grid grid-cols-[auto_1fr_1fr_auto_auto] gap-1.5 items-center p-1.5 rounded-xl transition-colors",
                        set.completed
                          ? "bg-chart-3/10 border border-chart-3/20"
                          : "bg-secondary/50"
                      )}
                    >
                      <span className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center text-xs font-semibold text-foreground">
                        {setIndex + 1}
                      </span>
                      <Input
                        type="number"
                        value={set.weight || ""}
                        onChange={(e) =>
                          updateSet(exercise.id, set.id, {
                            weight: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="h-9 text-center bg-background border-border/50 text-foreground rounded-lg text-sm tabular-nums"
                        placeholder="0"
                      />
                      <Input
                        type="number"
                        value={set.reps || ""}
                        onChange={(e) =>
                          updateSet(exercise.id, set.id, {
                            reps: parseInt(e.target.value) || 0,
                          })
                        }
                        className="h-9 text-center bg-background border-border/50 text-foreground rounded-lg text-sm tabular-nums"
                        placeholder="0"
                      />
                      <Button
                        size="icon"
                        variant={set.completed ? "default" : "outline"}
                        className={cn(
                          "h-9 w-9 rounded-lg",
                          set.completed
                            ? "bg-chart-3 hover:bg-chart-3/90 text-background"
                            : "border-border/50 text-muted-foreground hover:text-foreground"
                        )}
                        onClick={() => toggleSetComplete(exercise.id, set.id)}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-9 w-9 rounded-lg text-muted-foreground hover:text-destructive"
                        onClick={() => removeSet(exercise.id, set.id)}
                        disabled={exercise.sets.length <= 1}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Ajouter série / Supprimer exercice */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border/50 text-foreground hover:bg-secondary rounded-lg text-xs h-8"
                    onClick={() => addSet(exercise.id)}
                  >
                    <Plus className="h-3.5 w-3.5 mr-1.5" />
                    Ajouter série
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg text-xs h-8"
                    onClick={() => removeExercise(exercise.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Supprimer
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        ))}

        {/* Bouton ajouter exercice */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="w-full h-12 border-dashed border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/50 hover:bg-secondary/50 rounded-xl"
            >
              <Plus className="h-5 w-5 mr-2" />
              Ajouter un exercice
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border/50 max-h-[80vh] overflow-hidden flex flex-col rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-foreground text-lg">Ajouter un exercice</DialogTitle>
            </DialogHeader>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un exercice..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-secondary border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl h-11"
              />
            </div>
            <div className="overflow-y-auto flex-1 -mx-6 px-6 mt-2">
              {Object.entries(groupedTemplates).map(([group, templates]) => (
                <div key={group} className="mb-4">
                  <h3 className="text-xs font-semibold text-muted-foreground mb-2 sticky top-0 bg-card py-1 uppercase tracking-wider">
                    {translateMuscleGroup(group)}
                  </h3>
                      <div className="space-y-0.5">
                        {templates.map((template) => (
                          <div
                            key={template.name}
                            className="flex items-center group"
                          >
                            <Button
                              variant="ghost"
                              className="flex-1 justify-start text-foreground hover:bg-secondary rounded-xl h-10"
                              onClick={() => {
                                addExercise(template.name, template.muscleGroup)
                                setDialogOpen(false)
                                setSearchQuery("")
                              }}
                            >
                              <Dumbbell className="h-4 w-4 mr-3 text-primary" />
                              <span className="text-sm">{template.name}</span>
                            </Button>
                            {!template.isProtected && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  deleteExerciseTemplate(template.name)
                                }}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                </div>
              ))}
            </div>
            {/* Ajouter exercice personnalisé */}
            <Dialog open={customExerciseDialogOpen} onOpenChange={setCustomExerciseDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full mt-2 border-dashed border-border/50 text-muted-foreground hover:text-foreground rounded-xl h-11"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un exercice personnalisé
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border/50 rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-foreground text-lg">Ajouter un exercice personnalisé</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label className="text-foreground text-sm">Nom de l&apos;exercice</Label>
                    <Input
                      placeholder="ex: Cable Crossover"
                      value={customExerciseName}
                      onChange={(e) => setCustomExerciseName(e.target.value)}
                      className="bg-secondary border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-foreground text-sm">Groupe musculaire</Label>
                    <div className="flex flex-wrap gap-2">
                      {muscleGroups.map((group) => (
                        <Button
                          key={group}
                          variant={customExerciseMuscle === group ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCustomExerciseMuscle(group)}
                          className={cn(
                            "rounded-xl",
                            customExerciseMuscle === group
                              ? "bg-primary hover:bg-primary/90"
                              : "border-border/50 text-foreground hover:bg-secondary"
                          )}
                        >
                          {group}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <Button
                    onClick={handleAddCustomExercise}
                    className="w-full bg-primary hover:bg-primary/90 rounded-xl h-11"
                    disabled={!customExerciseName.trim() || !customExerciseMuscle}
                  >
                    Ajouter l&apos;exercice
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </DialogContent>
        </Dialog>

        {currentWorkout.exercises.length === 0 && (
          <Card className="bg-card border-border/50 border-dashed">
            <CardContent className="py-10 text-center">
              <div className="p-4 rounded-2xl bg-primary/10 w-fit mx-auto mb-4">
                <Flame className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-1">
                Prêt à t&apos;entraîner ?
              </h3>
              <p className="text-muted-foreground text-sm mb-4">
                Ajoute ton premier exercice pour commencer
              </p>
              <Button
                onClick={() => setDialogOpen(true)}
                className="bg-primary hover:bg-primary/90 rounded-xl"
              >
                <Plus className="h-4 w-4 mr-2" />
                Ajouter un exercice
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
