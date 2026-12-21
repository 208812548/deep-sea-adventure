import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppState } from '../types'

interface StoreState extends AppState {
  setCurrentModule: (module: AppState['currentModule']) => void
  setCurrentDepth: (depth: number) => void
  navigateToExplorer: (depth: number) => void  // 导航到探索器的特定深度
  clearTargetDepth: () => void  // 清除目标深度
  discoverCreature: (creatureId: string) => void
  toggleFeature: (featureId: string) => void
  clearFeatures: () => void
  setQuizScore: (score: number) => void
  completeQuiz: () => void
  resetQuiz: () => void
  resetAll: () => void
}

const initialState: AppState = {
  currentModule: 'home',
  currentDepth: 0,
  targetDepth: null,
  discoveredCreatures: [],
  selectedFeatures: [],
  quizScore: 0,
  quizCompleted: false,
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      ...initialState,

      setCurrentModule: (module) => set({ currentModule: module }),

      setCurrentDepth: (depth) => set({ currentDepth: Math.max(0, Math.min(11000, depth)) }),

      navigateToExplorer: (depth) => set({
        currentModule: 'explorer',
        targetDepth: Math.max(0, Math.min(11000, depth))
      }),

      clearTargetDepth: () => set({ targetDepth: null }),

      discoverCreature: (creatureId) => set((state) => ({
        discoveredCreatures: state.discoveredCreatures.includes(creatureId)
          ? state.discoveredCreatures
          : [...state.discoveredCreatures, creatureId]
      })),

      toggleFeature: (featureId) => set((state) => ({
        selectedFeatures: state.selectedFeatures.includes(featureId)
          ? state.selectedFeatures.filter(id => id !== featureId)
          : state.selectedFeatures.length < 5
            ? [...state.selectedFeatures, featureId]
            : state.selectedFeatures
      })),

      clearFeatures: () => set({ selectedFeatures: [] }),

      setQuizScore: (score) => set({ quizScore: score }),

      completeQuiz: () => set({ quizCompleted: true }),

      resetQuiz: () => set({ quizScore: 0, quizCompleted: false }),

      resetAll: () => set(initialState),
    }),
    {
      name: 'deep-sea-adventure',
    }
  )
)
