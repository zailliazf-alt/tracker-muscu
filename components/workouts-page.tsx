"use client"

import { useState } from "react"
import {
  Plus,
  Play,
  Trash2,
  Dumbbell,
  X,
  Search,
  Minus,
  ChevronDown,
  ChevronUp,
  FolderPlus,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useGymStore } from "@/lib/store"
import { cn } from "@/lib/utils"

interface WorkoutExercise {
  name: string
  muscleGroup: string
  sets: number
}

export function WorkoutsPage() {
  const {
    workoutTemplates,
    exerciseTemplates,
    startWorkoutFromTemplate,
    saveWorkoutAsTemplate,
    deleteWorkoutTemplate,
    updateWorkoutTemplateSets,
    addExerciseTemplate,
    deleteExerciseTemplate,
    startWorkout,
  } = useGymStore()

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [addExerciseDialogOpen, setAddExerciseDialogOpen] = useState(false)
  const [customExerciseDialogOpen, setCustomExerciseDialogOpen] = useState(false)
  const [quickStartDialogOpen, setQuickStartDialogOpen] = useState(false)

  const [workoutName, setWorkoutName] = useState("")
  const [quickStartName, setQuickStartName] = useState("")
  const [selectedExercises, setSelectedExercises] = useState<WorkoutExercise[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null)

  const [customExerciseName, setCustomExerciseName] = useState("")
  const [customExerciseMuscle, setCustomExerciseMuscle] = useState("")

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

  const muscleGroups = ["Pectoraux", "Dos", "Jambes", "Épaules", "Bras", "Abdos"]
  const muscleGroupsMapping: Record<string, string> = {
    "Pectoraux": "Pectoraux",
    "Dos": "Dos", 
    "Jambes": "Jambes",
    "Épaules": "Épaules",
    "Bras": "Bras",
    "Abdos": "Abdos"
  }

  const handleAddExercise = (name: string, muscleGroup: string) => {
    setSelectedExercises([...selectedExercises, { name, muscleGroup, sets: 3 }])
    setAddExerciseDialogOpen(false)
    setSearchQuery("")
  }

  const handleRemoveExercise = (index: number) => {
    setSelectedExercises(selectedExercises.filter((_, i) => i !== index))
  }

  const handleUpdateSets = (index: number, sets: number) => {
    const updated = [...selectedExercises]
    updated[index].sets = Math.max(1, Math.min(10, sets))
    setSelectedExercises(updated)
  }

  const handleSaveTemplate = () => {
    if (workoutName.trim() && selectedExercises.length > 0) {
      saveWorkoutAsTemplate(workoutName.trim(), selectedExercises)
      setWorkoutName("")
      setSelectedExercises([])
      setCreateDialogOpen(false)
    }
  }

  const handleQuickStart = () => {
    if (quickStartName.trim()) {
      startWorkout(quickStartName.trim())
      setQuickStartName("")
      setQuickStartDialogOpen(false)
    }
  }

  const handleAddCustomExercise = () => {
    if (customExerciseName.trim() && customExerciseMuscle) {
      const englishMuscleGroup = muscleGroupsMapping[customExerciseMuscle] || customExerciseMuscle
      addExerciseTemplate(customExerciseName.trim(), englishMuscleGroup)
      handleAddExercise(customExerciseName.trim(), englishMuscleGroup)
      setCustomExerciseName("")
      setCustomExerciseMuscle("")
      setCustomExerciseDialogOpen(false)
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

  return (
    <div className="space-y-5 pb-4">
      {/* En-tête */}
      <div className="pt-1">
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Entraînements</h2>
        <p className="text-muted-foreground text-sm">Crée et gère tes séances</p>
      </div>

      {/* Actions rapides */}
      <div className="flex gap-3">
        <Dialog open={quickStartDialogOpen} onOpenChange={setQuickStartDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex-1 gap-2 bg-primary hover:bg-primary/90 rounded-xl h-12 text-primary-foreground font-semibold">
              <Play className="h-4 w-4" />
              Démarrer
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border/50 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-foreground text-lg">Démarrer un entraînement vide</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="quick-start-name" className="text-foreground text-sm">
                  Nom de la séance
                </Label>
                <Input
                  id="quick-start-name"
                  placeholder="ex: Push Day, Leg Day..."
                  value={quickStartName}
                  onChange={(e) => setQuickStartName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleQuickStart()
                  }}
                  className="bg-secondary border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl h-12"
                />
              </div>
              <Button
                onClick={handleQuickStart}
                className="w-full bg-primary hover:bg-primary/90 rounded-xl h-12 font-semibold"
                disabled={!quickStartName.trim()}
              >
                <Play className="h-4 w-4 mr-2" />
                Commencer
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="flex-1 gap-2 border-border/50 text-foreground hover:bg-secondary rounded-xl h-12 font-semibold">
              <FolderPlus className="h-4 w-4" />
              Créer
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border/50 max-h-[85vh] overflow-hidden flex flex-col rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-foreground text-lg">Créer un modèle de séance</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4 overflow-y-auto flex-1">
              <div className="space-y-2">
                <Label htmlFor="workout-name" className="text-foreground text-sm">
                  Nom de la séance
                </Label>
                <Input
                  id="workout-name"
                  placeholder="ex: Pecs & Triceps"
                  value={workoutName}
                  onChange={(e) => setWorkoutName(e.target.value)}
                  className="bg-secondary border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl h-12"
                />
              </div>

              {/* Exercices sélectionnés */}
              <div className="space-y-2">
                <Label className="text-foreground text-sm">Exercices ({selectedExercises.length})</Label>
                {selectedExercises.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedExercises.map((exercise, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-xl bg-secondary/50"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate text-sm">{exercise.name}</p>
                          <p className="text-xs text-muted-foreground">{translateMuscleGroup(exercise.muscleGroup)}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 border-border/50 rounded-lg"
                            onClick={() => handleUpdateSets(index, exercise.sets - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-sm font-semibold text-foreground w-6 text-center tabular-nums">
                            {exercise.sets}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 border-border/50 rounded-lg"
                            onClick={() => handleUpdateSets(index, exercise.sets + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive ml-1"
                            onClick={() => handleRemoveExercise(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    Aucun exercice ajouté
                  </p>
                )}
              </div>

              {/* Bouton ajouter exercice */}
              <Dialog open={addExerciseDialogOpen} onOpenChange={setAddExerciseDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full border-dashed border-border/50 text-muted-foreground hover:text-foreground rounded-xl h-11"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter un exercice
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border/50 max-h-[70vh] overflow-hidden flex flex-col rounded-2xl">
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
                                                onClick={() => handleAddExercise(template.name, template.muscleGroup)}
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

              {/* Bouton sauvegarder */}
              <Button
                onClick={handleSaveTemplate}
                className="w-full bg-primary hover:bg-primary/90 rounded-xl h-12 font-semibold"
                disabled={!workoutName.trim() || selectedExercises.length === 0}
              >
                Sauvegarder le modèle
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Séances sauvegardées */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Mes séances</h3>

        {workoutTemplates.length === 0 ? (
          <Card className="bg-card border-border/50 border-dashed">
            <CardContent className="py-10 text-center">
              <div className="p-4 rounded-2xl bg-primary/10 w-fit mx-auto mb-4">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">Aucune séance sauvegardée</h3>
              <p className="text-sm text-muted-foreground mb-5">
                Crée un modèle de séance pour démarrer rapidement
              </p>
              <Button
                onClick={() => setCreateDialogOpen(true)}
                variant="outline"
                className="border-border/50 text-foreground hover:bg-secondary rounded-xl"
              >
                <Plus className="h-4 w-4 mr-2" />
                Créer ta première séance
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {workoutTemplates.map((template) => (
              <Card key={template.id} className="bg-card border-border/50 overflow-hidden">
                <CardHeader
                  className="cursor-pointer hover:bg-secondary/30 transition-colors py-4"
                  onClick={() =>
                    setExpandedTemplate(
                      expandedTemplate === template.id ? null : template.id
                    )
                  }
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-foreground text-base font-semibold">
                        {template.name}
                      </CardTitle>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {template.exercises.slice(0, 3).map((e, i) => (
                          <Badge
                            key={i}
                            variant="secondary"
                            className="bg-secondary/80 text-muted-foreground text-[10px] font-medium rounded-md"
                          >
                            {e.name}
                          </Badge>
                        ))}
                        {template.exercises.length > 3 && (
                          <Badge
                            variant="secondary"
                            className="bg-secondary/80 text-muted-foreground text-[10px] font-medium rounded-md"
                          >
                            +{template.exercises.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      {expandedTemplate === template.id ? (
                        <ChevronUp className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </CardHeader>
                {expandedTemplate === template.id && (
                  <CardContent className="pt-0 border-t border-border/50">
                    <div className="space-y-2 py-3">
                      {template.exercises.map((exercise, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-sm py-1"
                        >
                          <span className="text-foreground">{exercise.name}</span>
                          <div className="flex items-center gap-1.5">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6 border-border/50 rounded-md"
                              onClick={(e) => {
                                e.stopPropagation()
                                updateWorkoutTemplateSets(template.id, i, exercise.sets - 1)
                              }}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="text-sm font-semibold text-foreground w-5 text-center tabular-nums">
                              {exercise.sets}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6 border-border/50 rounded-md"
                              onClick={(e) => {
                                e.stopPropagation()
                                updateWorkoutTemplateSets(template.id, i, exercise.sets + 1)
                              }}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-3 border-t border-border/50">
                      <Button
                        className="flex-1 bg-primary hover:bg-primary/90 rounded-xl h-10"
                        onClick={() => startWorkoutFromTemplate(template.id)}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Commencer
                      </Button>
                      {!template.isProtected && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-10 w-10 border-border/50 text-muted-foreground hover:text-destructive rounded-xl"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-card border-border/50 rounded-2xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-foreground">
                                Supprimer cette séance ?
                              </AlertDialogTitle>
                              <AlertDialogDescription className="text-muted-foreground">
                                Cette action est irréversible. Ce modèle de séance sera définitivement supprimé.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="bg-secondary border-border/50 text-foreground hover:bg-secondary/80 rounded-xl">
                                Annuler
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteWorkoutTemplate(template.id)}
                                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-xl"
                              >
                                Supprimer
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
