import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface ExerciseSet {
  id: string
  reps: number
  weight: number
  notes?: string
  completed: boolean
}

export interface Exercise {
  id: string
  name: string
  muscleGroup: string
  sets: ExerciseSet[]
}

export interface Workout {
  id: string
  name: string
  date: string
  exercises: Exercise[]
  duration?: number
  notes?: string
  completed: boolean
}

export interface ExerciseTemplate {
  name: string
  muscleGroup: string
  isProtected?: boolean
}

export interface WorkoutTemplate {
  id: string
  name: string
  exercises: { name: string; muscleGroup: string; sets: number }[]
  createdAt: string
  isProtected?: boolean
}

export interface ScheduledWorkout {
  id: string
  date: string // format YYYY-MM-DD
  templateId: string
  templateName: string
}

interface GymStore {
  workouts: Workout[]
  currentWorkout: Workout | null
  exerciseTemplates: ExerciseTemplate[]
  workoutTemplates: WorkoutTemplate[]
  scheduledWorkouts: ScheduledWorkout[]

  // Actions
  startWorkout: (name: string) => void
  startWorkoutFromTemplate: (templateId: string) => void
  endWorkout: () => void
  addExercise: (name: string, muscleGroup: string) => void
  removeExercise: (exerciseId: string) => void
  addSet: (exerciseId: string) => void
  removeSet: (exerciseId: string, setId: string) => void
  updateSet: (
    exerciseId: string,
    setId: string,
    data: Partial<ExerciseSet>
  ) => void
  toggleSetComplete: (exerciseId: string, setId: string) => void
  deleteWorkout: (workoutId: string) => void
  addExerciseTemplate: (name: string, muscleGroup: string, isProtected?: boolean) => void
  deleteExerciseTemplate: (name: string) => void
  
  // Workout template actions
  saveWorkoutAsTemplate: (name: string, exercises: { name: string; muscleGroup: string; sets: number }[], isProtected?: boolean) => void
  deleteWorkoutTemplate: (templateId: string) => void
  updateWorkoutTemplateSets: (templateId: string, exerciseIndex: number, sets: number) => void
  
  // Calendar actions
  scheduleWorkout: (date: string, templateId: string, templateName: string) => void
  unscheduleWorkout: (scheduledId: string) => void
  getScheduledWorkoutsForDate: (date: string) => ScheduledWorkout[]
}

const defaultExerciseTemplates: ExerciseTemplate[] = [
  // Pectoraux
  { name: "Développé couché", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Développé incliné haltères", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Développé incliné Smith", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Développé convergent", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Développé décliné", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Écarté à la poulie", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Écarté haltères", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Pec fly", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Pompes", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Dips pectoraux", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Presse pectorale", muscleGroup: "Pectoraux", isProtected: true },
  { name: "Pec deck", muscleGroup: "Pectoraux", isProtected: true },
  
  // Dos
  { name: "Soulevé de terre", muscleGroup: "Dos", isProtected: true },
  { name: "Tractions", muscleGroup: "Dos", isProtected: true },
  { name: "Tractions supination", muscleGroup: "Dos", isProtected: true },
  { name: "Rowing barre", muscleGroup: "Dos", isProtected: true },
  { name: "Tirage vertical", muscleGroup: "Dos", isProtected: true },
  { name: "Rowing haltère", muscleGroup: "Dos", isProtected: true },
  { name: "Tirage horizontal poulie", muscleGroup: "Dos", isProtected: true },
  { name: "Rowing T-bar", muscleGroup: "Dos", isProtected: true },
  { name: "Pull-over poulie", muscleGroup: "Dos", isProtected: true },
  { name: "Rack pulls", muscleGroup: "Dos", isProtected: true },
  
  // Jambes
  { name: "Squat", muscleGroup: "Jambes", isProtected: true },
  { name: "Squat avant", muscleGroup: "Jambes", isProtected: true },
  { name: "Presse à cuisses", muscleGroup: "Jambes", isProtected: true },
  { name: "Soulevé de terre roumain", muscleGroup: "Jambes", isProtected: true },
  { name: "Leg curl", muscleGroup: "Jambes", isProtected: true },
  { name: "Leg extension", muscleGroup: "Jambes", isProtected: true },
  { name: "Fentes bulgares", muscleGroup: "Jambes", isProtected: true },
  { name: "Fentes", muscleGroup: "Jambes", isProtected: true },
  { name: "Hip thrust", muscleGroup: "Jambes", isProtected: true },
  { name: "Mollets debout", muscleGroup: "Jambes", isProtected: true },
  { name: "Hack squat", muscleGroup: "Jambes", isProtected: true },
  { name: "Goblet squat", muscleGroup: "Jambes", isProtected: true },
  
  // Épaules
  { name: "Développé militaire", muscleGroup: "Épaules", isProtected: true },
  { name: "Développé militaire Smith", muscleGroup: "Épaules", isProtected: true },
  { name: "Développé épaules haltères", muscleGroup: "Épaules", isProtected: true },
  { name: "Élévations latérales", muscleGroup: "Épaules", isProtected: true },
  { name: "Élévations frontales", muscleGroup: "Épaules", isProtected: true },
  { name: "Face pull", muscleGroup: "Épaules", isProtected: true },
  { name: "Oiseau", muscleGroup: "Épaules", isProtected: true },
  { name: "Rear delt", muscleGroup: "Épaules", isProtected: true },
  { name: "Arnold press", muscleGroup: "Épaules", isProtected: true },
  { name: "Rowing menton", muscleGroup: "Épaules", isProtected: true },
  { name: "Élévations latérales poulie", muscleGroup: "Épaules", isProtected: true },
  { name: "Shrugs", muscleGroup: "Épaules", isProtected: true },
  
  // Bras
  { name: "Curl biceps", muscleGroup: "Bras", isProtected: true },
  { name: "Curl biceps assis", muscleGroup: "Bras", isProtected: true },
  { name: "Curl marteau", muscleGroup: "Bras", isProtected: true },
  { name: "Curl pupitre", muscleGroup: "Bras", isProtected: true },
  { name: "Curl concentré", muscleGroup: "Bras", isProtected: true },
  { name: "Curl poulie", muscleGroup: "Bras", isProtected: true },
  { name: "Triceps poulie haute", muscleGroup: "Bras", isProtected: true },
  { name: "Extension triceps poulie au-dessus", muscleGroup: "Bras", isProtected: true },
  { name: "Barre au front", muscleGroup: "Bras", isProtected: true },
  { name: "Dips triceps", muscleGroup: "Bras", isProtected: true },
  { name: "Extension triceps au-dessus", muscleGroup: "Bras", isProtected: true },
  { name: "Développé couché serré", muscleGroup: "Bras", isProtected: true },
  { name: "Pompes diamant", muscleGroup: "Bras", isProtected: true },
  
  // Abdos
  { name: "Planche", muscleGroup: "Abdos", isProtected: true },
  { name: "Crunch poulie", muscleGroup: "Abdos", isProtected: true },
  { name: "Relevé de jambes suspendu", muscleGroup: "Abdos", isProtected: true },
  { name: "Roue abdominale", muscleGroup: "Abdos", isProtected: true },
  { name: "Russian twist", muscleGroup: "Abdos", isProtected: true },
  { name: "Mountain climbers", muscleGroup: "Abdos", isProtected: true },
  { name: "Dead bug", muscleGroup: "Abdos", isProtected: true },
  { name: "Crunch vélo", muscleGroup: "Abdos", isProtected: true },
  { name: "Bûcheron", muscleGroup: "Abdos", isProtected: true },
  { name: "Planche latérale", muscleGroup: "Abdos", isProtected: true },
]

// Séances par défaut protégées
const defaultWorkoutTemplates: WorkoutTemplate[] = [
  {
    id: "default-pecs-dos",
    name: "Pecs - Dos",
    exercises: [
      { name: "Développé incliné Smith", muscleGroup: "Pectoraux", sets: 4 },
      { name: "Développé convergent", muscleGroup: "Pectoraux", sets: 4 },
      { name: "Pec fly", muscleGroup: "Pectoraux", sets: 4 },
      { name: "Tirage horizontal poulie", muscleGroup: "Dos", sets: 4 },
      { name: "Tirage vertical", muscleGroup: "Dos", sets: 4 },
      { name: "Pull-over poulie", muscleGroup: "Dos", sets: 4 },
    ],
    createdAt: "2020-01-01T00:00:00.000Z",
    isProtected: true,
  },
  {
    id: "default-bras-epaules",
    name: "Bras - Épaules",
    exercises: [
      { name: "Curl biceps assis", muscleGroup: "Bras", sets: 4 },
      { name: "Curl marteau", muscleGroup: "Bras", sets: 4 },
      { name: "Curl pupitre", muscleGroup: "Bras", sets: 4 },
      { name: "Extension triceps poulie au-dessus", muscleGroup: "Bras", sets: 4 },
      { name: "Dips triceps", muscleGroup: "Bras", sets: 4 },
      { name: "Développé militaire Smith", muscleGroup: "Épaules", sets: 4 },
      { name: "Élévations latérales", muscleGroup: "Épaules", sets: 4 },
      { name: "Rear delt", muscleGroup: "Épaules", sets: 4 },
    ],
    createdAt: "2020-01-01T00:00:00.000Z",
    isProtected: true,
  },
  {
    id: "default-jambes",
    name: "Jambes",
    exercises: [
      { name: "Hack squat", muscleGroup: "Jambes", sets: 4 },
      { name: "Leg extension", muscleGroup: "Jambes", sets: 4 },
      { name: "Leg curl", muscleGroup: "Jambes", sets: 4 },
    ],
    createdAt: "2020-01-01T00:00:00.000Z",
    isProtected: true,
  },
]

export const useGymStore = create<GymStore>()(
  persist(
    (set, get) => ({
      workouts: [],
      currentWorkout: null,
      exerciseTemplates: defaultExerciseTemplates,
      workoutTemplates: defaultWorkoutTemplates,
      scheduledWorkouts: [],

      startWorkout: (name: string) => {
        const newWorkout: Workout = {
          id: crypto.randomUUID(),
          name,
          date: new Date().toISOString(),
          exercises: [],
          completed: false,
        }
        set({ currentWorkout: newWorkout })
      },

      startWorkoutFromTemplate: (templateId: string) => {
        const { workoutTemplates } = get()
        const template = workoutTemplates.find((t) => t.id === templateId)
        if (!template) return

        const newWorkout: Workout = {
          id: crypto.randomUUID(),
          name: template.name,
          date: new Date().toISOString(),
          exercises: template.exercises.map((e) => ({
            id: crypto.randomUUID(),
            name: e.name,
            muscleGroup: e.muscleGroup,
            sets: Array.from({ length: e.sets }, () => ({
              id: crypto.randomUUID(),
              reps: 0,
              weight: 0,
              completed: false,
            })),
          })),
          completed: false,
        }
        set({ currentWorkout: newWorkout })
      },

      endWorkout: () => {
        const { currentWorkout, workouts } = get()
        if (currentWorkout) {
          const completedWorkout = {
            ...currentWorkout,
            completed: true,
            duration: Math.floor(
              (Date.now() - new Date(currentWorkout.date).getTime()) / 1000 / 60
            ),
          }
          set({
            workouts: [completedWorkout, ...workouts],
            currentWorkout: null,
          })
        }
      },

      addExercise: (name: string, muscleGroup: string) => {
        const { currentWorkout } = get()
        if (!currentWorkout) return

        const newExercise: Exercise = {
          id: crypto.randomUUID(),
          name,
          muscleGroup,
          sets: [
            {
              id: crypto.randomUUID(),
              reps: 0,
              weight: 0,
              completed: false,
            },
          ],
        }

        set({
          currentWorkout: {
            ...currentWorkout,
            exercises: [...currentWorkout.exercises, newExercise],
          },
        })
      },

      removeExercise: (exerciseId: string) => {
        const { currentWorkout } = get()
        if (!currentWorkout) return

        set({
          currentWorkout: {
            ...currentWorkout,
            exercises: currentWorkout.exercises.filter(
              (e) => e.id !== exerciseId
            ),
          },
        })
      },

      addSet: (exerciseId: string) => {
        const { currentWorkout } = get()
        if (!currentWorkout) return

        const exercise = currentWorkout.exercises.find(
          (e) => e.id === exerciseId
        )
        if (!exercise) return

        const lastSet = exercise.sets[exercise.sets.length - 1]
        const newSet: ExerciseSet = {
          id: crypto.randomUUID(),
          reps: lastSet?.reps || 0,
          weight: lastSet?.weight || 0,
          completed: false,
        }

        set({
          currentWorkout: {
            ...currentWorkout,
            exercises: currentWorkout.exercises.map((e) =>
              e.id === exerciseId ? { ...e, sets: [...e.sets, newSet] } : e
            ),
          },
        })
      },

      removeSet: (exerciseId: string, setId: string) => {
        const { currentWorkout } = get()
        if (!currentWorkout) return

        set({
          currentWorkout: {
            ...currentWorkout,
            exercises: currentWorkout.exercises.map((e) =>
              e.id === exerciseId
                ? { ...e, sets: e.sets.filter((s) => s.id !== setId) }
                : e
            ),
          },
        })
      },

      updateSet: (
        exerciseId: string,
        setId: string,
        data: Partial<ExerciseSet>
      ) => {
        const { currentWorkout } = get()
        if (!currentWorkout) return

        set({
          currentWorkout: {
            ...currentWorkout,
            exercises: currentWorkout.exercises.map((e) =>
              e.id === exerciseId
                ? {
                    ...e,
                    sets: e.sets.map((s) =>
                      s.id === setId ? { ...s, ...data } : s
                    ),
                  }
                : e
            ),
          },
        })
      },

      toggleSetComplete: (exerciseId: string, setId: string) => {
        const { currentWorkout } = get()
        if (!currentWorkout) return

        set({
          currentWorkout: {
            ...currentWorkout,
            exercises: currentWorkout.exercises.map((e) =>
              e.id === exerciseId
                ? {
                    ...e,
                    sets: e.sets.map((s) =>
                      s.id === setId ? { ...s, completed: !s.completed } : s
                    ),
                  }
                : e
            ),
          },
        })
      },

      deleteWorkout: (workoutId: string) => {
        set({
          workouts: get().workouts.filter((w) => w.id !== workoutId),
        })
      },

      addExerciseTemplate: (name: string, muscleGroup: string, isProtected?: boolean) => {
        const { exerciseTemplates } = get()
        if (!exerciseTemplates.find((t) => t.name === name)) {
          set({
            exerciseTemplates: [...exerciseTemplates, { name, muscleGroup, isProtected: isProtected ?? false }],
          })
        }
      },

      deleteExerciseTemplate: (name: string) => {
        const { exerciseTemplates } = get()
        const template = exerciseTemplates.find((t) => t.name === name)
        // Ne pas supprimer les exercices protégés
        if (template?.isProtected) return
        set({
          exerciseTemplates: exerciseTemplates.filter((t) => t.name !== name),
        })
      },

      saveWorkoutAsTemplate: (name: string, exercises: { name: string; muscleGroup: string; sets: number }[], isProtected?: boolean) => {
        const { workoutTemplates } = get()
        const newTemplate: WorkoutTemplate = {
          id: crypto.randomUUID(),
          name,
          exercises,
          createdAt: new Date().toISOString(),
          isProtected: isProtected ?? false,
        }
        set({ workoutTemplates: [...workoutTemplates, newTemplate] })
      },

      deleteWorkoutTemplate: (templateId: string) => {
        const { workoutTemplates } = get()
        const template = workoutTemplates.find((t) => t.id === templateId)
        // Ne pas supprimer les séances protégées
        if (template?.isProtected) return
        set({
          workoutTemplates: workoutTemplates.filter((t) => t.id !== templateId),
        })
      },

      updateWorkoutTemplateSets: (templateId: string, exerciseIndex: number, sets: number) => {
        const { workoutTemplates } = get()
        set({
          workoutTemplates: workoutTemplates.map((t) => {
            if (t.id !== templateId) return t
            const updatedExercises = [...t.exercises]
            if (updatedExercises[exerciseIndex]) {
              updatedExercises[exerciseIndex] = {
                ...updatedExercises[exerciseIndex],
                sets: Math.max(1, Math.min(10, sets)),
              }
            }
            return { ...t, exercises: updatedExercises }
          }),
        })
      },

      scheduleWorkout: (date: string, templateId: string, templateName: string) => {
        const { scheduledWorkouts } = get()
        const newScheduled: ScheduledWorkout = {
          id: crypto.randomUUID(),
          date,
          templateId,
          templateName,
        }
        set({ scheduledWorkouts: [...scheduledWorkouts, newScheduled] })
      },

      unscheduleWorkout: (scheduledId: string) => {
        set({
          scheduledWorkouts: get().scheduledWorkouts.filter((s) => s.id !== scheduledId),
        })
      },

      getScheduledWorkoutsForDate: (date: string) => {
        return get().scheduledWorkouts.filter((s) => s.date === date)
      },
    }),
    {
      name: "gym-tracker-storage",
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<GymStore> | undefined
        
        // Fusionner les exercices : garder les nouveaux exercices par défaut + les exercices personnalisés
        const customExercises = (persisted?.exerciseTemplates || []).filter(
          (e) => !e.isProtected && !defaultExerciseTemplates.find((d) => d.name === e.name)
        )
        const mergedExercises = [...defaultExerciseTemplates, ...customExercises]
        
        // Fusionner les séances : garder les séances par défaut + les séances personnalisées
        const customWorkouts = (persisted?.workoutTemplates || []).filter(
          (w) => !w.isProtected && !defaultWorkoutTemplates.find((d) => d.id === w.id)
        )
        const mergedWorkouts = [...defaultWorkoutTemplates, ...customWorkouts]
        
        return {
          ...currentState,
          ...persisted,
          exerciseTemplates: mergedExercises,
          workoutTemplates: mergedWorkouts,
        }
      },
    }
  )
)
