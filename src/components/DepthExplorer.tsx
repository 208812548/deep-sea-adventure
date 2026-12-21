import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'
import creaturesData from '../../data/creatures-cn.json'
import './DepthExplorer.css'

interface Creature {
  id: number
  name: string
  nameEn: string
  scientificName?: string
  image: string
  depth: number
  x: number
  y: number
  width: number
  height: number
  category?: string
  habitat?: string
  size?: string
  diet?: string
  range?: string
  relatives?: string
  description: string
  wikiUrl?: string
  wikiSource?: 'baidu' | 'wikipedia'
}

interface TextItem {
  depth: number
  text: string
  isZoneTitle?: boolean
}

// 非线性深度比例配置（模仿 neal.fun）
// 深海从200米开始，不同层比例不同
const DEPTH_SCALES = [
  { maxDepth: 1000, pixelsPerMeter: 15 },  // 暮光层: 15px/m (200-1000m)
  { maxDepth: 4000, pixelsPerMeter: 5 },   // 午夜层: 5px/m (1000-4000m)
  { maxDepth: 6000, pixelsPerMeter: 3 },   // 深渊层: 3px/m (4000-6000m)
  { maxDepth: 11000, pixelsPerMeter: 2 },  // 超深渊层: 2px/m (6000m以下)
]

// 海洋区域颜色配置 - 优化版：平滑过渡 + 自然色调
// 使用多个颜色节点实现连续插值，避免二元切换
const OCEAN_ZONE_COLORS = {
  // 暮光层 (200-1000m) - 青蓝色调为主，带有温暖的上层光线
  twilight: {
    colors: [
      { depth: 200, bg: '#2a6b9e', accent: '#4a9bc8' },   // 表层：明亮青蓝
      { depth: 400, bg: '#1e5a85', accent: '#3a85aa' },   // 浅层：温和蓝绿
      { depth: 600, bg: '#154a6e', accent: '#2a6a8a' },   // 中层：深青蓝
      { depth: 800, bg: '#0f3a55', accent: '#1e5570' },   // 深层：暗青色
      { depth: 1000, bg: '#0a2a40', accent: '#15404f' },  // 底层：过渡暗蓝
    ],
    atmosphereOpacity: [0.15, 0.12, 0.08, 0.05, 0.03],
    raysBase: 1,
    gradientAngle: 168
  },
  // 午夜层 (1000-4000m) - 逐渐加深，保留微弱蓝色
  midnight: {
    colors: [
      { depth: 1000, bg: '#0a2a40', accent: '#15404f' },  // 入口：延续暮光
      { depth: 1500, bg: '#081f32', accent: '#0f3345' },  // 上层：深海蓝
      { depth: 2000, bg: '#061825', accent: '#0a2535' },  // 中上：极深蓝
      { depth: 2500, bg: '#04121c', accent: '#081b28' },  // 中层：近乎黑蓝
      { depth: 3000, bg: '#030e16', accent: '#061420' },  // 中下：暗黑蓝
      { depth: 3500, bg: '#020a10', accent: '#040f18' },  // 下层：接近全黑
      { depth: 4000, bg: '#02080c', accent: '#030c12' },  // 底层：过渡
    ],
    atmosphereOpacity: [0.03, 0.025, 0.02, 0.015, 0.01, 0.005, 0.003],
    raysBase: 0,
    gradientAngle: 172
  },
  // 深渊层 (4000-6000m) - 极暗，微弱光芒
  abyssal: {
    colors: [
      { depth: 4000, bg: '#02080c', accent: '#030c12' },
      { depth: 5000, bg: '#01050a', accent: '#020810' },
      { depth: 6000, bg: '#010408', accent: '#01060c' },
    ],
    atmosphereOpacity: [0.003, 0.002, 0.001],
    raysBase: 0,
    gradientAngle: 176
  },
  // 超深渊层 (6000-11000m) - 完全黑暗
  hadal: {
    colors: [
      { depth: 6000, bg: '#010408', accent: '#01060c' },
      { depth: 8000, bg: '#010306', accent: '#010508' },
      { depth: 11000, bg: '#000204', accent: '#000306' },
    ],
    atmosphereOpacity: [0.001, 0.0005, 0],
    raysBase: 0,
    gradientAngle: 180
  }
}

// 线性插值函数
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

// 颜色插值 (hex)
const lerpColor = (color1: string, color2: string, t: number): string => {
  const hex = (c: string) => parseInt(c, 16)
  const r1 = hex(color1.slice(1, 3)), g1 = hex(color1.slice(3, 5)), b1 = hex(color1.slice(5, 7))
  const r2 = hex(color2.slice(1, 3)), g2 = hex(color2.slice(3, 5)), b2 = hex(color2.slice(5, 7))
  const r = Math.round(lerp(r1, r2, t)).toString(16).padStart(2, '0')
  const g = Math.round(lerp(g1, g2, t)).toString(16).padStart(2, '0')
  const b = Math.round(lerp(b1, b2, t)).toString(16).padStart(2, '0')
  return `#${r}${g}${b}`
}

// 根据深度获取插值后的颜色
const getInterpolatedColors = (depth: number) => {
  // 确定当前区域
  let zone: keyof typeof OCEAN_ZONE_COLORS
  if (depth < 1000) zone = 'twilight'
  else if (depth < 4000) zone = 'midnight'
  else if (depth < 6000) zone = 'abyssal'
  else zone = 'hadal'

  const zoneData = OCEAN_ZONE_COLORS[zone]
  const colors = zoneData.colors

  // 找到当前深度所在的颜色区间
  let idx = 0
  for (let i = 0; i < colors.length - 1; i++) {
    if (depth >= colors[i].depth && depth <= colors[i + 1].depth) {
      idx = i
      break
    }
    if (depth > colors[i + 1].depth) idx = i + 1
  }

  // 计算区间内的进度
  const nextIdx = Math.min(idx + 1, colors.length - 1)
  const rangeStart = colors[idx].depth
  const rangeEnd = colors[nextIdx].depth
  const progress = rangeEnd > rangeStart ? (depth - rangeStart) / (rangeEnd - rangeStart) : 0
  const smoothProgress = easeInOutCubic(Math.max(0, Math.min(1, progress)))

  // 插值颜色
  const bgColor = lerpColor(colors[idx].bg, colors[nextIdx].bg, smoothProgress)
  const accentColor = lerpColor(colors[idx].accent, colors[nextIdx].accent, smoothProgress)

  // 插值氛围透明度
  const atmOpacities = zoneData.atmosphereOpacity
  const atmIdx = Math.min(idx, atmOpacities.length - 1)
  const atmNextIdx = Math.min(nextIdx, atmOpacities.length - 1)
  const atmosphereOpacity = lerp(atmOpacities[atmIdx], atmOpacities[atmNextIdx], smoothProgress)

  // 计算光线透明度 (仅暮光层有光线)
  const raysOpacity = zone === 'twilight'
    ? zoneData.raysBase * (1 - Math.pow((depth - 200) / 800, 1.5))
    : 0

  // 渐变角度随深度微调
  const angle = zoneData.gradientAngle

  return { bgColor, accentColor, atmosphereOpacity, raysOpacity, angle }
}

// 缓动函数 - 平滑过渡
const easeInOutCubic = (t: number): number => {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2
}


// 深海起始深度
const MIN_DEPTH = 200

// 标题区域高度
const TITLE_SECTION_HEIGHT = 800

// 深度转像素位置（从200米开始）
function depthToPixel(depth: number): number {
  if (depth < MIN_DEPTH) return TITLE_SECTION_HEIGHT

  let pixel = TITLE_SECTION_HEIGHT
  let prevMaxDepth = MIN_DEPTH

  for (const scale of DEPTH_SCALES) {
    if (depth <= scale.maxDepth) {
      pixel += (depth - prevMaxDepth) * scale.pixelsPerMeter
      break
    } else {
      pixel += (scale.maxDepth - prevMaxDepth) * scale.pixelsPerMeter
      prevMaxDepth = scale.maxDepth
    }
  }

  return pixel
}

// 像素位置转深度（从200米开始）
function pixelToDepth(pixel: number): number {
  let remainingPixel = pixel - TITLE_SECTION_HEIGHT
  if (remainingPixel <= 0) return MIN_DEPTH

  let depth = MIN_DEPTH
  let prevMaxDepth = MIN_DEPTH

  for (const scale of DEPTH_SCALES) {
    const zonePixels = (scale.maxDepth - prevMaxDepth) * scale.pixelsPerMeter
    if (remainingPixel <= zonePixels) {
      depth = prevMaxDepth + remainingPixel / scale.pixelsPerMeter
      break
    } else {
      remainingPixel -= zonePixels
      depth = scale.maxDepth
      prevMaxDepth = scale.maxDepth
    }
  }

  return Math.round(depth)
}

// 计算总高度
function calculateTotalHeight(): number {
  return depthToPixel(11000) + 500 // 加上底部区域
}

// 生物详情弹窗 - 方案A：左右分栏式卡片
const CreatureModal: React.FC<{
  creature: Creature | null
  onClose: () => void
}> = ({ creature, onClose }) => {
  if (!creature) return null

  // 检查是否有详细信息（新格式）
  const hasDetailedInfo = creature.scientificName || creature.category

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className={`modal-content ${hasDetailedInfo ? 'modal-card' : ''}`}
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 30 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose}>×</button>

        {hasDetailedInfo ? (
          <>
            {/* 方案A：左右分栏式卡片布局 */}
            <div className="card-layout">
              {/* 左侧：图片区域 */}
              <div className="card-image-section">
                <img src={`/deep-sea-adventure/images/creatures/${creature.image}`} alt={creature.name} />
              </div>

              {/* 右侧：信息区域 */}
              <div className="card-info-section">
                <div className="card-header">
                  <h2 className="card-name">{creature.name}</h2>
                  <p className="card-name-en">{creature.nameEn}</p>
                  {creature.scientificName && (
                    <p className="card-scientific-name">{creature.scientificName}</p>
                  )}
                </div>

                <p className="card-description">{creature.description}</p>
              </div>
            </div>

            {/* 底部：属性标签网格 */}
            <div className="card-attributes">
              {creature.category && (
                <div className="attribute-item">
                  <span className="attribute-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                      <line x1="7" y1="7" x2="7.01" y2="7"/>
                    </svg>
                  </span>
                  <div className="attribute-content">
                    <span className="attribute-label">动物类型</span>
                    <span className="attribute-value">{creature.category}</span>
                  </div>
                </div>
              )}
              {creature.habitat && (
                <div className="attribute-item">
                  <span className="attribute-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 12c2-2.67 5.33-4 10-4s8 1.33 10 4"/>
                      <path d="M2 17c2-2.67 5.33-4 10-4s8 1.33 10 4"/>
                      <path d="M2 7c2-2.67 5.33-4 10-4s8 1.33 10 4"/>
                    </svg>
                  </span>
                  <div className="attribute-content">
                    <span className="attribute-label">栖息地</span>
                    <span className="attribute-value">{creature.habitat}</span>
                  </div>
                </div>
              )}
              {creature.size && (
                <div className="attribute-item">
                  <span className="attribute-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21.3 8.7l-8.6 8.6-4-4L2 20"/>
                      <path d="M21 3v6h-6"/>
                      <path d="M21 9l-6-6"/>
                    </svg>
                  </span>
                  <div className="attribute-content">
                    <span className="attribute-label">体型</span>
                    <span className="attribute-value">{creature.size}</span>
                  </div>
                </div>
              )}
              {creature.diet && (
                <div className="attribute-item">
                  <span className="attribute-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>
                      <path d="M7 2v20"/>
                      <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>
                    </svg>
                  </span>
                  <div className="attribute-content">
                    <span className="attribute-label">食性</span>
                    <span className="attribute-value">{creature.diet}</span>
                  </div>
                </div>
              )}
              {creature.range && (
                <div className="attribute-item">
                  <span className="attribute-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="2" y1="12" x2="22" y2="12"/>
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                    </svg>
                  </span>
                  <div className="attribute-content">
                    <span className="attribute-label">分布范围</span>
                    <span className="attribute-value">{creature.range}</span>
                  </div>
                </div>
              )}
              {creature.relatives && (
                <div className="attribute-item">
                  <span className="attribute-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="8" y1="6" x2="21" y2="6"/>
                      <line x1="8" y1="12" x2="21" y2="12"/>
                      <line x1="8" y1="18" x2="21" y2="18"/>
                      <line x1="3" y1="6" x2="3.01" y2="6"/>
                      <line x1="3" y1="12" x2="3.01" y2="12"/>
                      <line x1="3" y1="18" x2="3.01" y2="18"/>
                    </svg>
                  </span>
                  <div className="attribute-content">
                    <span className="attribute-label">近亲物种</span>
                    <span className="attribute-value">{creature.relatives}</span>
                  </div>
                </div>
              )}
            </div>

            {/* 底部栏：深度 + 百科链接 */}
            <div className="card-footer">
              <div className="footer-depth">
                <span className="depth-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22V8"/>
                    <path d="M5 12H2a10 10 0 0 0 20 0h-3"/>
                    <circle cx="12" cy="5" r="3"/>
                  </svg>
                </span>
                <span className="depth-text">{creature.depth} 米深</span>
              </div>
              {creature.wikiUrl && (
                <a
                  href={creature.wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="baike-link"
                >
                  查看详细信息（可能需VPN） →
                </a>
              )}
            </div>
          </>
        ) : (
          <>
            {/* 旧版简单布局（兼容未更新的数据） */}
            <div className="modal-image">
              <img src={`/deep-sea-adventure/images/creatures/${creature.image}`} alt={creature.name} />
            </div>
            <div className="modal-info">
              <h2 className="modal-name">{creature.name}</h2>
              <p className="modal-name-en">{creature.nameEn}</p>
              <div className="modal-depth">
                <span className="depth-badge">{creature.depth} 米深</span>
              </div>
              <p className="modal-description">{creature.description}</p>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}

// 单个生物组件
const CreatureItem: React.FC<{
  creature: Creature
  onClick: (creature: Creature) => void
}> = ({ creature, onClick }) => {
  const top = depthToPixel(creature.depth)
  // 使用视口宽度单位 vw，x: 1-8 映射到 10vw-90vw
  const left = ((creature.x - 1) / 7) * 80 + 10

  return (
    <motion.div
      className="creature-item"
      style={{
        top: `${top}px`,
        left: `${left}vw`,
        transform: 'translateX(-50%)',
      }}
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4 }}
      onClick={() => onClick(creature)}
      whileHover={{ scale: 1.08, zIndex: 10 }}
    >
      <img
        src={`/deep-sea-adventure/images/creatures/${creature.image}`}
        alt={creature.name}
        className="creature-image"
        style={{
          maxWidth: `${Math.max(150, creature.width * 130)}px`,
          maxHeight: `${Math.max(120, creature.height * 110)}px`,
        }}
      />
      <span className="creature-name">{creature.name}</span>
    </motion.div>
  )
}

// 区域标题
const ZoneTitle: React.FC<{ depth: number; name: string }> = ({ depth, name }) => {
  const top = depthToPixel(depth)
  return (
    <motion.div
      className="zone-title"
      style={{ top: `${top}px` }}
      initial={{ opacity: 0, y: -20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      {name}
    </motion.div>
  )
}

// 文本说明
const TextBlurb: React.FC<{ depth: number; text: string }> = ({ depth, text }) => {
  const top = depthToPixel(depth)
  return (
    <motion.div
      className="text-blurb"
      style={{ top: `${top}px` }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      {text}
    </motion.div>
  )
}

// 主组件
function DepthExplorer() {
  const [currentDepth, setCurrentDepth] = useState(MIN_DEPTH)
  const [selectedCreature, setSelectedCreature] = useState<Creature | null>(null)
  const { discoverCreature, targetDepth, clearTargetDepth } = useStore()

  const creatures = creaturesData.creatures as Creature[]
  const texts = creaturesData.texts as TextItem[]
  const zones = creaturesData.zones
  const maxDepth = 11000
  const totalHeight = calculateTotalHeight()

  // 点击生物时，发现它并显示详情
  const handleCreatureClick = (creature: Creature) => {
    discoverCreature(String(creature.id)) // 添加到图鉴
    setSelectedCreature(creature) // 显示详情弹窗
  }

  // 点击分层指示器跳转到对应深度
  const handleZoneClick = (targetDepth: number) => {
    const targetPixel = depthToPixel(targetDepth)
    const viewportHeight = window.innerHeight
    // 滚动到目标深度位于视口中心的位置
    const scrollTarget = targetPixel - viewportHeight / 2
    window.scrollTo({
      top: Math.max(0, scrollTarget),
      behavior: 'smooth'
    })
  }

  // 监听滚动更新深度
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY
      const viewportHeight = window.innerHeight
      // 深度指示器显示视口中心位置对应的深度
      const centerY = scrollY + viewportHeight / 2
      const depth = Math.max(MIN_DEPTH, Math.min(maxDepth, pixelToDepth(centerY)))
      setCurrentDepth(depth)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // 初始化
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // 监听目标深度变化，自动滚动到指定位置
  useEffect(() => {
    if (targetDepth !== null) {
      const targetPixel = depthToPixel(targetDepth)
      const viewportHeight = window.innerHeight
      const scrollTarget = targetPixel - viewportHeight / 2

      // 延迟执行以确保页面已渲染
      setTimeout(() => {
        window.scrollTo({
          top: Math.max(0, scrollTarget),
          behavior: 'smooth'
        })
        clearTargetDepth()
      }, 100)
    }
  }, [targetDepth, clearTargetDepth])

  // 获取当前区域
  const getCurrentZone = () => {
    for (const zone of zones) {
      if (currentDepth >= zone.range[0] && currentDepth < zone.range[1]) {
        return zone
      }
    }
    return zones[zones.length - 1]
  }

  const currentZone = getCurrentZone()

  // 计算背景样式 - 使用连续插值的自然色彩系统
  const getBackgroundStyles = () => {
    const { bgColor, accentColor, atmosphereOpacity, raysOpacity, angle } = getInterpolatedColors(currentDepth)

    // 生成多色渐变背景
    const baseGradient = `linear-gradient(${angle}deg, ${bgColor} 0%, ${accentColor} 50%, ${bgColor} 100%)`

    // 氛围层 - 从上方照射的微弱光芒
    const atmosphereGradient = `radial-gradient(ellipse at 50% -10%, rgba(100, 180, 255, ${atmosphereOpacity}) 0%, transparent 60%)`

    // 深度渐晕 - 随深度增强
    const vignetteIntensity = Math.min(0.3, (currentDepth - 200) / 10000 * 0.3)

    return {
      base: { background: baseGradient },
      atmosphere: { background: atmosphereGradient },
      raysOpacity,
      vignetteIntensity
    }
  }

  const backgroundStyles = getBackgroundStyles()

  return (
    <div className="depth-explorer">
      {/* 多层固定背景系统 */}
      <div className="ocean-background" style={backgroundStyles.base} />
      <div className="ocean-atmosphere" style={backgroundStyles.atmosphere} />
      <div className="ocean-rays" style={{ opacity: backgroundStyles.raysOpacity }} />

      {/* 深度指示器 */}
      <div className="depth-indicator">
        <span className="depth-value">{currentDepth.toLocaleString()}</span>
        <span className="depth-unit">METERS DEEP</span>
      </div>

      {/* 右侧分层指示器 */}
      <div className="zone-nav">
        {zones.map((zone) => {
          const isActive = currentDepth >= zone.range[0] && currentDepth < zone.range[1]
          const progress = isActive
            ? ((currentDepth - zone.range[0]) / (zone.range[1] - zone.range[0])) * 100
            : currentDepth >= zone.range[1] ? 100 : 0
          return (
            <div
              key={zone.id}
              className={`zone-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => handleZoneClick(zone.range[0])}
            >
              <div className="zone-nav-info">
                <div className="zone-nav-name">{zone.name}</div>
                <div className="zone-nav-range">
                  {zone.range[0]}-{zone.range[1] === 11000 ? '11000+' : zone.range[1]}m
                </div>
                <div className="zone-nav-progress">
                  <div
                    className="zone-nav-progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 区域指示器 */}
      {currentDepth >= MIN_DEPTH && (
        <div className="zone-indicator" style={{ borderColor: currentZone.color }}>
          {currentZone.name}
        </div>
      )}

      {/* 海洋内容 */}
      <div className="ocean-content" style={{ height: `${totalHeight}px` }}>
        {/* 粒子效果 */}
        <div className="particles-container">
          {Array.from({ length: 80 }).map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${8 + Math.random() * 12}s`,
                opacity: 0.3 + Math.random() * 0.4,
              }}
            />
          ))}
        </div>

        {/* 标题页 */}
        <div className="title-section">
          <h1 className="main-title">深海探秘</h1>
          <p className="subtitle">向下滚动探索深海世界</p>
        </div>

        {/* 区域标题 */}
        {texts.filter(t => t.isZoneTitle).map((t, i) => (
          <ZoneTitle key={`zone-${i}`} depth={t.depth} name={t.text} />
        ))}

        {/* 文本说明 */}
        {texts.filter(t => !t.isZoneTitle).map((t, i) => (
          <TextBlurb key={`text-${i}`} depth={t.depth} text={t.text} />
        ))}

        {/* 生物 */}
        {creatures.map((creature) => (
          <CreatureItem
            key={creature.id}
            creature={creature}
            onClick={handleCreatureClick}
          />
        ))}
      </div>

      {/* 底部 */}
      <div className="ocean-bottom">
        <h2>挑战者深渊</h2>
        <p>海洋最深处 — 10,924 米</p>
        <p className="thanks">1960年，Jacques Piccard 和 Don Walsh 成为首批到达此处的人类</p>
        <p className="credits">数据来源: neal.fun/deep-sea</p>
      </div>

      {/* 生物详情弹窗 */}
      <AnimatePresence>
        {selectedCreature && (
          <CreatureModal
            creature={selectedCreature}
            onClose={() => setSelectedCreature(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default DepthExplorer
