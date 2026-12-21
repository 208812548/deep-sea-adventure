// 海洋分层
export interface OceanZone {
  id: string
  name: string
  nameEn: string
  depthRange: [number, number]
  description: string
  characteristics: {
    light: string
    temperature: string
    pressure: string
  }
  color: string
}

// 深海生物
export interface Creature {
  id: string
  name: string
  nameEn: string
  scientificName: string | null
  depth: number
  zone: string
  rarity: 1 | 2 | 3 | 4 | 5
  image: string
  description: string
  features: string[]
  bionics: string[]
  size: string | null
  isLandmark?: boolean
}

// 地标
export interface Landmark {
  id: string
  name: string
  nameEn: string
  depth: number
  description: string
}

// 仿生特征
export interface BionicFeature {
  id: string
  name: string
  nameEn: string
  icon: string
  description: string
  creatures: string[]
  application: string
}

// 深海数据
export interface DeepSeaData {
  oceanZones: OceanZone[]
  creatures: Creature[]
  landmarks: Landmark[]
  bionicsFeatures: BionicFeature[]
}

// 应用状态
export interface AppState {
  currentModule: 'home' | 'explorer' | 'collection' | 'lab' | 'quiz'
  currentDepth: number
  targetDepth: number | null  // 目标深度，用于从其他模块跳转到探索器的特定位置
  discoveredCreatures: string[]
  selectedFeatures: string[]
  quizScore: number
  quizCompleted: boolean
}

// 导航项
export interface NavItem {
  id: AppState['currentModule']
  name: string
  icon: string
  description: string
}
