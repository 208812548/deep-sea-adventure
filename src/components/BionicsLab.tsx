import { useState, useMemo, Suspense, useRef, useEffect, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { useStore } from '../store'
import Footer from './Footer'
import './BionicsLab.css'

// 特征图标组件
const FeatureIcons: Record<string, ReactNode> = {
  bioluminescence: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6"/>
      <path d="M10 22h4"/>
      <path d="M12 2v1"/>
      <path d="M12 5a4 4 0 0 1 4 4c0 2-1.5 3.5-2 4.5-.5 1-.5 2-.5 2.5h-3c0-.5 0-1.5-.5-2.5S8 11 8 9a4 4 0 0 1 4-4z"/>
    </svg>
  ),
  pressure_resistance: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  streamlined_body: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12c1.5-3 4.5-5 10-5s8.5 2 10 5c-1.5 3-4.5 5-10 5s-8.5-2-10-5z"/>
      <path d="M22 12l-3-2v4l3-2z"/>
      <circle cx="8" cy="12" r="1"/>
    </svg>
  ),
  large_mouth: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12c0-4 4-8 8-8s8 4 8 8"/>
      <path d="M4 12c0 4 4 8 8 8s8-4 8-8"/>
      <path d="M8 12h8"/>
      <path d="M9 9v0"/>
      <path d="M15 9v0"/>
    </svg>
  ),
  flexible_body: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 12c-2-2.5-4-4-6-4"/>
      <path d="M12 12c2-2.5 4-4 6-4"/>
      <path d="M12 12c-2 2.5-4 4-6 4"/>
      <path d="M12 12c2 2.5 4 4 6 4"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  echolocation: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12a10 10 0 0 1 10-10"/>
      <path d="M2 12a14 14 0 0 1 14-10"/>
      <path d="M2 12a18 18 0 0 1 18-8"/>
      <circle cx="2" cy="12" r="2"/>
    </svg>
  ),
  camouflage: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/>
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 5v-.5"/>
      <path d="M12 19v.5"/>
    </svg>
  ),
  low_metabolism: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="7" width="12" height="14" rx="2"/>
      <path d="M10 3h4v4h-4z"/>
      <path d="M10 13h4"/>
      <path d="M12 13v4"/>
    </svg>
  )
}

// 性能图标组件
const PerformanceIcons: Record<string, ReactNode> = {
  pressure: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  navigation: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="3 11 22 2 13 21 11 13 3 11"/>
    </svg>
  ),
  efficiency: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  ),
  stealth: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )
}

// 仿生特征配置
const bionicsFeatures = [
  {
    id: "bioluminescence",
    name: "生物发光",
    description: "利用化学反应产生光线，在黑暗深海中照明或诱捕猎物",
    creatures: ["66", "44", "74", "75", "89"]
  },
  {
    id: "pressure_resistance",
    name: "抗压结构",
    description: "特殊的身体结构使生物能承受数百倍大气压",
    creatures: ["84", "70", "122", "38", "112"]
  },
  {
    id: "streamlined_body",
    name: "流线型身体",
    description: "减少水阻力，提高游泳效率",
    creatures: ["38", "48", "50", "43", "39"]
  },
  {
    id: "large_mouth",
    name: "巨口吞食",
    description: "可吞下比自己大的猎物，最大化捕食效率",
    creatures: ["66", "75", "99", "92", "93"]
  },
  {
    id: "flexible_body",
    name: "柔性身体",
    description: "没有骨骼的软体结构，可以穿过狭小空间",
    creatures: ["57", "108", "95", "46"]
  },
  {
    id: "echolocation",
    name: "回声定位",
    description: "发出声波并接收回声来感知环境",
    creatures: ["63", "39", "65", "81"]
  },
  {
    id: "camouflage",
    name: "伪装能力",
    description: "通过变色或透明身体来隐藏自己",
    creatures: ["57", "87", "74", "46"]
  },
  {
    id: "low_metabolism",
    name: "低代谢率",
    description: "极低的能量消耗，可以长时间不进食",
    creatures: ["84", "70", "85", "64"]
  }
]

// 协同效应配置
const synergies: Record<string, { features: string[], name: string, bonus: string }> = {
  'stealth': {
    features: ['bioluminescence', 'camouflage'],
    name: '光学隐身',
    bonus: '潜水器可在深海中隐匿行踪，更容易观察稀有生物'
  },
  'efficient_dive': {
    features: ['pressure_resistance', 'streamlined_body'],
    name: '高效深潜',
    bonus: '减少能耗的同时承受更大压力，深潜效率提升50%'
  },
  'hunter': {
    features: ['bioluminescence', 'large_mouth'],
    name: '深海猎手',
    bonus: '利用发光诱饵吸引猎物，采样成功率大幅提升'
  },
  'endurance': {
    features: ['low_metabolism', 'pressure_resistance'],
    name: '长续航',
    bonus: '极低能耗配合抗压设计，任务时长延长3倍'
  },
  'adaptive': {
    features: ['flexible_body', 'camouflage'],
    name: '自适应',
    bonus: '可穿越复杂地形，适应各种环境'
  }
}

// 3D生物模型配置
const bioModels = [
  {
    id: 'great_white_shark',
    name: '大白鲨',
    nameEn: 'Great White Shark',
    file: '/deep-sea-adventure/3d/great_white_shark.glb',
    description: '海洋中最著名的顶级掠食者，流线型身体是水动力学的完美设计。',
    depth: '0-1200m',
    features: ['流线型身体', '强大咬合力', '敏锐感知']
  }
]

// 3D模型组件
function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} scale={1.5} position={[0, -0.5, 0]} />
}

// 3D查看器组件
function ModelViewer({ modelUrl }: { modelUrl: string }) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return <LoadError />
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {isLoading && <LoadingSpinner />}
      <Canvas
        camera={{ position: [3, 2, 5], fov: 50 }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
        onCreated={() => setIsLoading(false)}
        onError={() => setHasError(true)}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <pointLight position={[-5, -5, -5]} intensity={0.3} />
        <Suspense fallback={null}>
          <Model url={modelUrl} />
        </Suspense>
        <OrbitControls
          autoRotate
          autoRotateSpeed={1}
          enablePan={false}
          minDistance={2}
          maxDistance={10}
        />
      </Canvas>
    </div>
  )
}

// 加载中组件
function LoadingSpinner() {
  return (
    <div className="model-loading">
      <div className="loading-spinner"></div>
      <p>加载3D模型中...</p>
    </div>
  )
}

// 加载失败组件
function LoadError() {
  return (
    <div className="model-loading">
      <div className="error-icon">⚠️</div>
      <p>3D模型加载失败</p>
      <p className="error-hint">请刷新页面重试</p>
    </div>
  )
}

function BionicsLab() {
  const { selectedFeatures, toggleFeature, clearFeatures } = useStore()
  const [showResult, setShowResult] = useState(false)
  const [activeTab, setActiveTab] = useState<'features' | '3d'>('features')
  const [selectedBio, setSelectedBio] = useState(bioModels[0])
  const [modelLoaded, setModelLoaded] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const viewerRef = useRef<HTMLDivElement>(null)

  // 全屏切换
  const toggleFullscreen = () => {
    if (!viewerRef.current) return

    if (!document.fullscreenElement) {
      viewerRef.current.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  // 监听全屏变化
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  // 获取激活的协同效应
  const activeSynergies = useMemo(() => {
    return Object.entries(synergies)
      .filter(([_, synergy]) =>
        synergy.features.every(f => selectedFeatures.includes(f))
      )
      .map(([id, synergy]) => ({ id, ...synergy }))
  }, [selectedFeatures])

  // 计算潜水器性能
  const performance = useMemo(() => {
    let pressure = 0
    let navigation = 0
    let efficiency = 0
    let stealth = 0

    selectedFeatures.forEach(featureId => {
      switch (featureId) {
        case 'bioluminescence':
          navigation += 25
          stealth += 10
          break
        case 'pressure_resistance':
          pressure += 40
          break
        case 'streamlined_body':
          efficiency += 30
          navigation += 15
          break
        case 'large_mouth':
          pressure += 10
          break
        case 'flexible_body':
          navigation += 20
          efficiency += 10
          break
        case 'echolocation':
          navigation += 35
          break
        case 'camouflage':
          stealth += 40
          break
        case 'low_metabolism':
          efficiency += 40
          break
      }
    })

    // 协同加成
    activeSynergies.forEach(synergy => {
      switch (synergy.id) {
        case 'stealth':
          stealth += 30
          break
        case 'efficient_dive':
          pressure += 20
          efficiency += 20
          break
        case 'hunter':
          navigation += 15
          break
        case 'endurance':
          efficiency += 25
          break
        case 'adaptive':
          navigation += 20
          stealth += 15
          break
      }
    })

    return {
      pressure: Math.min(100, pressure),
      navigation: Math.min(100, navigation),
      efficiency: Math.min(100, efficiency),
      stealth: Math.min(100, stealth)
    }
  }, [selectedFeatures, activeSynergies])

  const isFeatureUnlocked = (_feature: typeof bionicsFeatures[0]) => {
    return true
  }

  const getGrade = () => {
    const total = performance.pressure + performance.navigation + performance.efficiency + performance.stealth
    const average = total / 4
    if (average >= 80) return { grade: 'S', label: '传奇级', color: '#ffd700' }
    if (average >= 60) return { grade: 'A', label: '优秀', color: '#00f3ff' }
    if (average >= 40) return { grade: 'B', label: '良好', color: '#4ecdc4' }
    if (average >= 20) return { grade: 'C', label: '合格', color: '#a8d8ea' }
    return { grade: 'D', label: '需改进', color: '#ff6b35' }
  }

  // 切换Tab时预加载模型
  const handleTabChange = (tab: 'features' | '3d') => {
    setActiveTab(tab)
    if (tab === '3d' && !modelLoaded) {
      setModelLoaded(true)
    }
  }

  return (
    <div className="bionics-lab-wrapper">
      <div className="bionics-lab">
        {/* 左侧面板 */}
        <aside className="features-panel">
          {/* Tab切换器 */}
          <div className="panel-tabs">
            <button
              className={`tab-btn ${activeTab === 'features' ? 'active' : ''}`}
              onClick={() => handleTabChange('features')}
            >
              <span className="tab-icon">🧬</span>
              <span className="tab-text">特征库</span>
            </button>
            <button
              className={`tab-btn ${activeTab === '3d' ? 'active' : ''}`}
              onClick={() => handleTabChange('3d')}
            >
              <span className="tab-icon">🐋</span>
              <span className="tab-text">生物3D</span>
            </button>
            <div className={`tab-indicator ${activeTab === '3d' ? 'right' : ''}`}></div>
          </div>

          {/* Tab内容区 */}
          <AnimatePresence mode="wait">
            {activeTab === 'features' ? (
              <motion.div
                key="features"
                className="tab-content"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="panel-header">
                  <h2>仿生特征库</h2>
                  <p>选择最多5个特征来设计你的潜水器</p>
                </div>

                <div className="features-list">
                  {bionicsFeatures.map(feature => {
                    const isUnlocked = isFeatureUnlocked(feature)
                    const isSelected = selectedFeatures.includes(feature.id)

                    return (
                      <motion.button
                        key={feature.id}
                        className={`feature-card ${isSelected ? 'selected' : ''} ${!isUnlocked ? 'locked' : ''}`}
                        onClick={() => isUnlocked && toggleFeature(feature.id)}
                        whileHover={isUnlocked ? { scale: 1.02 } : {}}
                        whileTap={isUnlocked ? { scale: 0.98 } : {}}
                        disabled={!isUnlocked}
                      >
                        <div className="feature-icon">{FeatureIcons[feature.id]}</div>
                        <div className="feature-info">
                          <h3>{feature.name}</h3>
                          <p>{isUnlocked ? feature.description : '探索更多生物以解锁'}</p>
                        </div>
                        {isSelected && <span className="check-mark">✓</span>}
                        {!isUnlocked && (
                          <span className="lock-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                            </svg>
                          </span>
                        )}
                      </motion.button>
                    )
                  })}
                </div>

                <div className="panel-footer">
                  <span>已选择 {selectedFeatures.length}/5</span>
                  <button
                    className="clear-btn"
                    onClick={clearFeatures}
                    disabled={selectedFeatures.length === 0}
                  >
                    清空选择
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="3d"
                className="tab-content"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="panel-header">
                  <h2>3D生物预览</h2>
                  <p>探索深海生物的3D模型</p>
                </div>

                <div className="bio-list">
                  {bioModels.map(bio => (
                    <motion.button
                      key={bio.id}
                      className={`bio-card ${selectedBio.id === bio.id ? 'selected' : ''}`}
                      onClick={() => setSelectedBio(bio)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="bio-icon">🦈</div>
                      <div className="bio-info">
                        <h3>{bio.name}</h3>
                        <span className="bio-name-en">{bio.nameEn}</span>
                        <span className="bio-depth">深度: {bio.depth}</span>
                      </div>
                      {selectedBio.id === bio.id && <span className="check-mark">✓</span>}
                    </motion.button>
                  ))}
                </div>

                <div className="bio-details">
                  <h4>生物特征</h4>
                  <div className="bio-features-tags">
                    {selectedBio.features.map((f, i) => (
                      <span key={i} className="bio-feature-tag">{f}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>

        {/* 右侧面板 */}
        <main className="design-panel">
          <AnimatePresence mode="wait">
            {activeTab === 'features' ? (
              <motion.div
                key="design"
                className="submersible-preview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="preview-title">
                  <h2>潜水器设计台</h2>
                </div>

                {/* 潜水器可视化 */}
                <div className="submersible-visual">
                  <motion.div
                    className="submersible-body"
                    animate={{
                      y: [0, -10, 0],
                      filter: selectedFeatures.includes('bioluminescence')
                        ? 'drop-shadow(0 0 20px #00f3ff)'
                        : 'none'
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <div className="sub-hull" style={{
                      borderRadius: selectedFeatures.includes('streamlined_body') ? '50%' : '20%'
                    }}>
                      {selectedFeatures.includes('bioluminescence') && (
                        <div className="sub-light animate-glow" />
                      )}
                    </div>

                    {selectedFeatures.includes('large_mouth') && (
                      <div className="sub-mouth">
                        <span>采样口</span>
                      </div>
                    )}

                    {selectedFeatures.includes('echolocation') && (
                      <div className="sub-sonar">
                        <div className="sonar-wave" />
                        <div className="sonar-wave" style={{ animationDelay: '0.5s' }} />
                        <div className="sonar-wave" style={{ animationDelay: '1s' }} />
                      </div>
                    )}

                    {selectedFeatures.includes('flexible_body') && (
                      <div className="sub-arm">
                        <div className="arm-segment" />
                        <div className="arm-segment" />
                        <div className="arm-claw" />
                      </div>
                    )}

                    {selectedFeatures.includes('pressure_resistance') && (
                      <div className="sub-armor">
                        <span>强化外壳</span>
                      </div>
                    )}
                  </motion.div>

                  {selectedFeatures.length === 0 && (
                    <div className="placeholder-text">
                      选择仿生特征开始设计
                    </div>
                  )}
                </div>

                {/* 已选特征 */}
                <div className="selected-features">
                  <h3>已应用特征</h3>
                  <div className="features-tags">
                    {selectedFeatures.length === 0 ? (
                      <span className="no-features">暂无选择</span>
                    ) : (
                      selectedFeatures.map(featureId => {
                        const feature = bionicsFeatures.find(f => f.id === featureId)
                        return feature ? (
                          <motion.span
                            key={featureId}
                            className="selected-tag"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                          >
                            <span className="tag-icon">{FeatureIcons[featureId]}</span>
                            {feature.name}
                            <button onClick={() => toggleFeature(featureId)}>✕</button>
                          </motion.span>
                        ) : null
                      })
                    )}
                  </div>
                </div>

                {/* 协同效应 */}
                <AnimatePresence>
                  {activeSynergies.length > 0 && (
                    <motion.div
                      className="synergies-panel"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <h3>协同效应激活</h3>
                      {activeSynergies.map(synergy => (
                        <div key={synergy.id} className="synergy-item">
                          <span className="synergy-name">{synergy.name}</span>
                          <span className="synergy-bonus">{synergy.bonus}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 性能指标 */}
                <div className="performance-panel">
                  <h3>性能指标</h3>
                  <div className="performance-meters">
                    <div className="meter">
                      <div className="meter-header">
                        <span className="meter-label"><span className="meter-icon">{PerformanceIcons.pressure}</span>抗压能力</span>
                        <span className="meter-value">{performance.pressure}%</span>
                      </div>
                      <div className="meter-bar">
                        <motion.div
                          className="meter-fill pressure"
                          initial={{ width: 0, opacity: 0 }}
                          animate={{ width: `${performance.pressure}%`, opacity: performance.pressure > 0 ? 1 : 0 }}
                        />
                      </div>
                    </div>

                    <div className="meter">
                      <div className="meter-header">
                        <span className="meter-label"><span className="meter-icon">{PerformanceIcons.navigation}</span>机动性</span>
                        <span className="meter-value">{performance.navigation}%</span>
                      </div>
                      <div className="meter-bar">
                        <motion.div
                          className="meter-fill navigation"
                          initial={{ width: 0, opacity: 0 }}
                          animate={{ width: `${performance.navigation}%`, opacity: performance.navigation > 0 ? 1 : 0 }}
                        />
                      </div>
                    </div>

                    <div className="meter">
                      <div className="meter-header">
                        <span className="meter-label"><span className="meter-icon">{PerformanceIcons.efficiency}</span>能源效率</span>
                        <span className="meter-value">{performance.efficiency}%</span>
                      </div>
                      <div className="meter-bar">
                        <motion.div
                          className="meter-fill efficiency"
                          initial={{ width: 0, opacity: 0 }}
                          animate={{ width: `${performance.efficiency}%`, opacity: performance.efficiency > 0 ? 1 : 0 }}
                        />
                      </div>
                    </div>

                    <div className="meter">
                      <div className="meter-header">
                        <span className="meter-label"><span className="meter-icon">{PerformanceIcons.stealth}</span>隐蔽能力</span>
                        <span className="meter-value">{performance.stealth}%</span>
                      </div>
                      <div className="meter-bar">
                        <motion.div
                          className="meter-fill stealth"
                          initial={{ width: 0, opacity: 0 }}
                          animate={{ width: `${performance.stealth}%`, opacity: performance.stealth > 0 ? 1 : 0 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 完成设计按钮 */}
                <button
                  className="complete-btn"
                  onClick={() => setShowResult(true)}
                  disabled={selectedFeatures.length < 2}
                >
                  完成设计并查看评估
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="3d-viewer"
                className="model-viewer-container"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="viewer-header">
                  <h2>{selectedBio.name}</h2>
                  <span className="viewer-subtitle">{selectedBio.nameEn}</span>
                </div>

                <div className="viewer-canvas" ref={viewerRef}>
                  <button className="fullscreen-btn" onClick={toggleFullscreen} title={isFullscreen ? '退出全屏' : '全屏查看'}>
                    {isFullscreen ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
                      </svg>
                    )}
                  </button>
                  {modelLoaded ? (
                    <ModelViewer modelUrl={selectedBio.file} />
                  ) : (
                    <LoadingSpinner />
                  )}
                  <div className="viewer-controls-hint">
                    <span>拖拽旋转</span>
                    <span>滚轮缩放</span>
                  </div>
                </div>

                <div className="viewer-info">
                  <div className="info-card">
                    <h4>生物简介</h4>
                    <p>{selectedBio.description}</p>
                  </div>
                  <div className="info-card">
                    <h4>栖息深度</h4>
                    <p className="depth-value">{selectedBio.depth}</p>
                  </div>
                  <div className="info-card">
                    <h4>仿生启发</h4>
                    <div className="inspiration-tags">
                      {selectedBio.features.map((f, i) => (
                        <span key={i} className="inspiration-tag">{f}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* 设计结果弹窗 */}
        <AnimatePresence>
          {showResult && (
            <motion.div
              className="result-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowResult(false)}
            >
              <motion.div
                className="result-modal"
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 50 }}
                onClick={(e) => e.stopPropagation()}
              >
                <h2>设计评估报告</h2>

                <div className="grade-display" style={{ color: getGrade().color }}>
                  <span className="grade-letter">{getGrade().grade}</span>
                  <span className="grade-label">{getGrade().label}</span>
                </div>

                <div className="result-stats">
                  <div className="result-stat">
                    <span className="stat-icon">{PerformanceIcons.pressure}</span>
                    <span className="stat-name">抗压</span>
                    <div className="stat-bar">
                      <div style={{ width: `${performance.pressure}%`, background: '#ff6b35' }} />
                    </div>
                    <span className="stat-percent">{performance.pressure}%</span>
                  </div>
                  <div className="result-stat">
                    <span className="stat-icon">{PerformanceIcons.navigation}</span>
                    <span className="stat-name">机动</span>
                    <div className="stat-bar">
                      <div style={{ width: `${performance.navigation}%`, background: '#00f3ff' }} />
                    </div>
                    <span className="stat-percent">{performance.navigation}%</span>
                  </div>
                  <div className="result-stat">
                    <span className="stat-icon">{PerformanceIcons.efficiency}</span>
                    <span className="stat-name">效率</span>
                    <div className="stat-bar">
                      <div style={{ width: `${performance.efficiency}%`, background: '#4ecdc4' }} />
                    </div>
                    <span className="stat-percent">{performance.efficiency}%</span>
                  </div>
                  <div className="result-stat">
                    <span className="stat-icon">{PerformanceIcons.stealth}</span>
                    <span className="stat-name">隐蔽</span>
                    <div className="stat-bar">
                      <div style={{ width: `${performance.stealth}%`, background: '#b366ff' }} />
                    </div>
                    <span className="stat-percent">{performance.stealth}%</span>
                  </div>
                </div>

                {activeSynergies.length > 0 && (
                  <div className="result-synergies">
                    <h3>激活的协同效应</h3>
                    {activeSynergies.map(synergy => (
                      <div key={synergy.id} className="result-synergy">
                        <span className="synergy-star">
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                          </svg>
                        </span>
                        {synergy.name}
                      </div>
                    ))}
                  </div>
                )}

                <div className="result-comment">
                  <h3>专家点评</h3>
                  <p>
                    {getGrade().grade === 'S' && '卓越的设计！这艘潜水器综合了多种仿生特征，具备探索最深海沟的能力。'}
                    {getGrade().grade === 'A' && '优秀的设计！仿生特征搭配合理，能够胜任大多数深海任务。'}
                    {getGrade().grade === 'B' && '不错的设计！建议尝试更多特征组合以激活协同效应。'}
                    {getGrade().grade === 'C' && '基础设计！还有很大提升空间，探索更多生物获取更多仿生灵感。'}
                    {getGrade().grade === 'D' && '需要更多特征！返回探索器发现更多生物，获取仿生灵感。'}
                  </p>
                </div>

                <button
                  className="close-result-btn"
                  onClick={() => setShowResult(false)}
                >
                  继续设计
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 页脚 */}
      <Footer />
    </div>
  )
}

export default BionicsLab
