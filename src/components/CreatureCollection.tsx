import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'
import creaturesData from '../../data/creatures-cn.json'
import Footer from './Footer'
import './CreatureCollection.css'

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

interface Zone {
  id: string
  name: string
  nameEn: string
  range: [number, number]
  color: string
}

const creatures = creaturesData.creatures as Creature[]
const zones = creaturesData.zones as Zone[]

// 根据深度获取区域
function getZoneByDepth(depth: number): Zone {
  for (const zone of zones) {
    if (depth >= zone.range[0] && depth < zone.range[1]) {
      return zone
    }
  }
  return zones[zones.length - 1]
}

function CreatureCollection() {
  const { navigateToExplorer } = useStore()
  const [selectedZone, setSelectedZone] = useState<string>('all')
  const [selectedCreature, setSelectedCreature] = useState<Creature | null>(null)
  const [sortBy, setSortBy] = useState<'depth' | 'name'>('depth')

  // 过滤和排序生物
  const filteredCreatures = useMemo(() => {
    let result = [...creatures]

    if (selectedZone !== 'all') {
      result = result.filter(c => {
        const zone = getZoneByDepth(c.depth)
        return zone.id === selectedZone
      })
    }

    switch (sortBy) {
      case 'depth':
        result.sort((a, b) => a.depth - b.depth)
        break
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name))
        break
    }

    return result
  }, [selectedZone, sortBy])

  // 统计数据
  const stats = useMemo(() => {
    const total = creatures.length
    const byZone = zones.map(zone => ({
      ...zone,
      total: creatures.filter(c => {
        const z = getZoneByDepth(c.depth)
        return z.id === zone.id
      }).length
    }))
    return { total, byZone }
  }, [])

  return (
    <div className="creature-collection-wrapper">
      <div className="creature-collection">
      {/* 侧边栏 */}
      <aside className="collection-sidebar">
        <div className="sidebar-header">
          <h2>深海生物图鉴</h2>
          <div className="total-count">
            <span className="count-value">{stats.total}</span>
            <span className="count-label">种生物</span>
          </div>
        </div>

        <div className="zone-filters">
          <button
            className={`zone-filter ${selectedZone === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedZone('all')}
          >
            <span className="filter-name">全部</span>
            <span className="filter-count">{stats.total}</span>
          </button>
          {stats.byZone.map(zone => (
            <button
              key={zone.id}
              className={`zone-filter ${selectedZone === zone.id ? 'active' : ''}`}
              onClick={() => setSelectedZone(zone.id)}
              style={{ borderLeftColor: zone.color }}
            >
              <span className="filter-name">{zone.name}</span>
              <span className="filter-count">{zone.total}</span>
            </button>
          ))}
        </div>

        <div className="sort-options">
          <span>排序方式</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'depth' | 'name')}>
            <option value="depth">按深度</option>
            <option value="name">按名称</option>
          </select>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="collection-main">
        <div className="creatures-grid">
          {filteredCreatures.map(creature => {
            const zone = getZoneByDepth(creature.depth)
            return (
              <motion.div
                key={creature.id}
                className="creature-card discovered"
                whileHover={{ scale: 1.05, y: -5 }}
                onClick={() => setSelectedCreature(creature)}
                layout
              >
                <div className="card-glow" />
                <div className="card-image">
                  <img
                    src={`/deep-sea-adventure/images/creatures/${creature.image}`}
                    alt={creature.name}
                  />
                </div>
                <h3 className="card-name">{creature.name}</h3>
                <p className="card-name-en">{creature.nameEn}</p>
                <div className="card-info">
                  <span className="card-depth">{creature.depth}m</span>
                  <span className="card-zone" style={{ color: zone.color }}>
                    {zone.name}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </main>

      {/* 详情弹窗 - 卡片样式 */}
      <AnimatePresence>
        {selectedCreature && (
          <motion.div
            className="detail-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCreature(null)}
          >
            {(() => {
              const hasDetailedInfo = selectedCreature.scientificName || selectedCreature.category
              return (
                <motion.div
                  className={`detail-modal ${hasDetailedInfo ? 'modal-card' : ''}`}
                  initial={{ scale: 0.9, opacity: 0, y: 30 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0, y: 30 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="modal-close"
                    onClick={() => setSelectedCreature(null)}
                  >
                    ×
                  </button>

                  {hasDetailedInfo ? (
                    <>
                      {/* 方案A：左右分栏式卡片布局 */}
                      <div className="card-layout">
                        {/* 左侧：图片区域 */}
                        <div className="card-image-section">
                          <img src={`/deep-sea-adventure/images/creatures/${selectedCreature.image}`} alt={selectedCreature.name} />
                        </div>

                        {/* 右侧：信息区域 */}
                        <div className="card-info-section">
                          <div className="card-header">
                            <h2 className="card-name">{selectedCreature.name}</h2>
                            <p className="card-name-en">{selectedCreature.nameEn}</p>
                            {selectedCreature.scientificName && (
                              <p className="card-scientific-name">{selectedCreature.scientificName}</p>
                            )}
                          </div>

                          <p className="card-description">{selectedCreature.description}</p>
                        </div>
                      </div>

                      {/* 底部：属性标签网格 */}
                      <div className="card-attributes">
                        {selectedCreature.category && (
                          <div className="attribute-item">
                            <span className="attribute-icon">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                                <line x1="7" y1="7" x2="7.01" y2="7"/>
                              </svg>
                            </span>
                            <div className="attribute-content">
                              <span className="attribute-label">动物类型</span>
                              <span className="attribute-value">{selectedCreature.category}</span>
                            </div>
                          </div>
                        )}
                        {selectedCreature.habitat && (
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
                              <span className="attribute-value">{selectedCreature.habitat}</span>
                            </div>
                          </div>
                        )}
                        {selectedCreature.size && (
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
                              <span className="attribute-value">{selectedCreature.size}</span>
                            </div>
                          </div>
                        )}
                        {selectedCreature.diet && (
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
                              <span className="attribute-value">{selectedCreature.diet}</span>
                            </div>
                          </div>
                        )}
                        {selectedCreature.range && (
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
                              <span className="attribute-value">{selectedCreature.range}</span>
                            </div>
                          </div>
                        )}
                        {selectedCreature.relatives && (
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
                              <span className="attribute-value">{selectedCreature.relatives}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 底部栏：深度 + 百度百科链接 + 跳转按钮 */}
                      <div className="card-footer">
                        <div className="footer-depth">
                          <span className="depth-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 22V8"/>
                              <path d="M5 12H2a10 10 0 0 0 20 0h-3"/>
                              <circle cx="12" cy="5" r="3"/>
                            </svg>
                          </span>
                          <span className="depth-text">{selectedCreature.depth} 米深</span>
                        </div>
                        <div className="footer-actions">
                          {selectedCreature.wikiUrl && (
                            <a
                              href={selectedCreature.wikiUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="baike-link"
                            >
                              查看详细信息（可能需VPN） →
                            </a>
                          )}
                          <button
                            className="explore-btn"
                            onClick={() => {
                              const depth = selectedCreature.depth
                              setSelectedCreature(null)
                              navigateToExplorer(depth)
                            }}
                          >
                            前往深海探索 →
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* 旧版简单布局（兼容未更新的数据） */}
                      <div className="modal-header">
                        <div className="modal-image">
                          <img
                            src={`/deep-sea-adventure/images/creatures/${selectedCreature.image}`}
                            alt={selectedCreature.name}
                          />
                        </div>
                        <div className="modal-title">
                          <h2>{selectedCreature.name}</h2>
                          <p className="title-en">{selectedCreature.nameEn}</p>
                        </div>
                      </div>

                      <div className="modal-stats">
                        <div className="stat-item">
                          <span className="stat-label">栖息深度</span>
                          <span className="stat-value">{selectedCreature.depth}m</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">所属区域</span>
                          <span className="stat-value">
                            {getZoneByDepth(selectedCreature.depth).name}
                          </span>
                        </div>
                      </div>

                      <p className="modal-description">{selectedCreature.description}</p>

                      <button
                        className="explore-more-btn"
                        onClick={() => {
                          const depth = selectedCreature.depth
                          setSelectedCreature(null)
                          navigateToExplorer(depth)
                        }}
                      >
                        前往深海探索 {selectedCreature.depth}m
                      </button>
                    </>
                  )}
                </motion.div>
              )
            })()}
          </motion.div>
        )}
      </AnimatePresence>
      </div>

      {/* 页脚 */}
      <Footer />
    </div>
  )
}

export default CreatureCollection
