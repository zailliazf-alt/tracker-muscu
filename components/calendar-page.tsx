"use client"

import { useState, useMemo } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Calendar as CalendarIcon,
  Dumbbell,
  Play,
} from "lucide-react"
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, addYears, subYears } from "date-fns"
import { fr } from "date-fns/locale"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useGymStore } from "@/lib/store"
import { cn } from "@/lib/utils"

const MIN_DATE = new Date(2020, 0, 1) // 1er janvier 2020

export function CalendarPage() {
  const {
    workoutTemplates,
    scheduledWorkouts,
    scheduleWorkout,
    unscheduleWorkout,
    startWorkoutFromTemplate,
  } = useGymStore()

  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("")

  // Générer les jours du mois actuel
  const daysInMonth = useMemo(() => {
    const start = startOfMonth(currentDate)
    const end = endOfMonth(currentDate)
    return eachDayOfInterval({ start, end })
  }, [currentDate])

  // Obtenir le premier jour de la semaine du mois
  const firstDayOfWeek = useMemo(() => {
    const start = startOfMonth(currentDate)
    return start.getDay() === 0 ? 6 : start.getDay() - 1 // Lundi = 0
  }, [currentDate])

  // Navigation
  const goToPreviousMonth = () => {
    const newDate = subMonths(currentDate, 1)
    if (newDate >= MIN_DATE) {
      setCurrentDate(newDate)
    }
  }

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1))
  }

  const goToPreviousYear = () => {
    const newDate = subYears(currentDate, 1)
    if (newDate >= MIN_DATE) {
      setCurrentDate(newDate)
    }
  }

  const goToNextYear = () => {
    setCurrentDate(addYears(currentDate, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  // Vérifier les séances planifiées pour une date
  const getScheduledForDate = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd")
    return scheduledWorkouts.filter((s) => s.date === dateStr)
  }

  // Gérer la sélection d'une date
  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
    setDialogOpen(true)
    setSelectedTemplateId("")
  }

  // Planifier une séance
  const handleScheduleWorkout = () => {
    if (selectedDate && selectedTemplateId) {
      const template = workoutTemplates.find((t) => t.id === selectedTemplateId)
      if (template) {
        const dateStr = format(selectedDate, "yyyy-MM-dd")
        scheduleWorkout(dateStr, selectedTemplateId, template.name)
        setSelectedTemplateId("")
      }
    }
  }

  // Démarrer une séance planifiée
  const handleStartScheduled = (templateId: string) => {
    startWorkoutFromTemplate(templateId)
    setDialogOpen(false)
  }

  const weekDays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]

  const scheduledForSelectedDate = selectedDate ? getScheduledForDate(selectedDate) : []

  return (
    <div className="space-y-5 pb-4">
      {/* En-tête */}
      <div className="pt-1">
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Calendrier</h2>
        <p className="text-muted-foreground text-sm">Planifie tes séances</p>
      </div>

      {/* Navigation calendrier */}
      <Card className="bg-card border-border/50">
        <CardContent className="p-4">
          {/* Année */}
          <div className="flex items-center justify-between mb-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={goToPreviousYear}
              disabled={currentDate.getFullYear() <= 2020}
            >
              <ChevronLeft className="h-4 w-4" />
              <ChevronLeft className="h-4 w-4 -ml-3" />
            </Button>
            <span className="text-sm font-semibold text-foreground">
              {format(currentDate, "yyyy")}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={goToNextYear}
            >
              <ChevronRight className="h-4 w-4" />
              <ChevronRight className="h-4 w-4 -ml-3" />
            </Button>
          </div>

          {/* Mois */}
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={goToPreviousMonth}
              disabled={currentDate <= MIN_DATE}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground capitalize">
                {format(currentDate, "MMMM", { locale: fr })}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs border-border/50 text-muted-foreground hover:text-foreground rounded-lg"
                onClick={goToToday}
              >
                {"Aujourd'hui"}
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={goToNextMonth}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Jours de la semaine */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-muted-foreground py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Grille des jours */}
          <div className="grid grid-cols-7 gap-1">
            {/* Cases vides avant le premier jour */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}

            {/* Jours du mois */}
            {daysInMonth.map((day) => {
              const scheduled = getScheduledForDate(day)
              const hasScheduled = scheduled.length > 0
              const isCurrentDay = isToday(day)

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => handleDateClick(day)}
                  className={cn(
                    "aspect-square rounded-xl flex flex-col items-center justify-center relative transition-colors",
                    "hover:bg-secondary/80",
                    isCurrentDay && "bg-primary/10 border border-primary/30",
                    !isSameMonth(day, currentDate) && "opacity-30"
                  )}
                >
                  <span
                    className={cn(
                      "text-sm font-medium",
                      isCurrentDay ? "text-primary" : "text-foreground"
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  {hasScheduled && (
                    <div className="flex gap-0.5 mt-0.5">
                      {scheduled.slice(0, 3).map((_, i) => (
                        <div
                          key={i}
                          className="w-1 h-1 rounded-full bg-primary"
                        />
                      ))}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Légende */}
      <div className="flex items-center gap-4 px-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-xs text-muted-foreground">Séance planifiée</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-lg bg-primary/10 border border-primary/30" />
          <span className="text-xs text-muted-foreground">{"Aujourd'hui"}</span>
        </div>
      </div>

      {/* Prochaines séances planifiées */}
      {scheduledWorkouts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
            Prochaines séances
          </h3>
          <div className="space-y-2">
            {scheduledWorkouts
              .filter((s) => new Date(s.date) >= new Date(format(new Date(), "yyyy-MM-dd")))
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .slice(0, 5)
              .map((scheduled) => (
                <Card key={scheduled.id} className="bg-card border-border/50">
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-primary/10">
                        <Dumbbell className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          {scheduled.templateName}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {format(new Date(scheduled.date), "EEEE d MMMM", { locale: fr })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => unscheduleWorkout(scheduled.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        className="h-8 bg-primary hover:bg-primary/90 rounded-lg"
                        onClick={() => handleStartScheduled(scheduled.templateId)}
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Go
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      )}

      {/* Dialog pour ajouter/voir les séances d'un jour */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border/50 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-foreground text-lg capitalize">
              {selectedDate && format(selectedDate, "EEEE d MMMM yyyy", { locale: fr })}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            {/* Séances planifiées pour ce jour */}
            {scheduledForSelectedDate.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Séances planifiées</p>
                {scheduledForSelectedDate.map((scheduled) => (
                  <div
                    key={scheduled.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Dumbbell className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium text-foreground text-sm">
                        {scheduled.templateName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => unscheduleWorkout(scheduled.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        className="h-8 bg-primary hover:bg-primary/90 rounded-lg"
                        onClick={() => handleStartScheduled(scheduled.templateId)}
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Go
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Ajouter une séance */}
            {workoutTemplates.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">
                  Ajouter une séance
                </p>
                <Select
                  value={selectedTemplateId}
                  onValueChange={setSelectedTemplateId}
                >
                  <SelectTrigger className="bg-secondary border-border/50 text-foreground rounded-xl h-11">
                    <SelectValue placeholder="Choisir une séance..." />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border/50 rounded-xl">
                    {workoutTemplates.map((template) => (
                      <SelectItem
                        key={template.id}
                        value={template.id}
                        className="text-foreground hover:bg-secondary focus:bg-secondary rounded-lg"
                      >
                        <div className="flex items-center gap-2">
                          <Dumbbell className="h-4 w-4 text-primary" />
                          <span>{template.name}</span>
                          <Badge
                            variant="secondary"
                            className="bg-secondary/80 text-muted-foreground text-[10px] ml-2"
                          >
                            {template.exercises.length} exo
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleScheduleWorkout}
                  disabled={!selectedTemplateId}
                  className="w-full bg-primary hover:bg-primary/90 rounded-xl h-11"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Planifier cette séance
                </Button>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="p-4 rounded-2xl bg-primary/10 w-fit mx-auto mb-4">
                  <CalendarIcon className="h-6 w-6 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  Aucun modèle de séance
                </p>
                <p className="text-xs text-muted-foreground">
                  Crée d&apos;abord des modèles de séance dans l&apos;onglet Entraînements
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
