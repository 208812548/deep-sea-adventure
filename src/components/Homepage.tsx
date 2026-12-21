import { motion } from 'framer-motion'
import { useStore } from '../store'
import './Homepage.css'

function Homepage() {
  const { setCurrentModule } = useStore()

  const handleStartExplore = () => {
    setCurrentModule('explorer')
  }

  const stats = [
    {
      value: '95%',
      label: '未探索',
      description: '海洋深处仍有95%未被人类探索'
    },
    {
      value: '11km',
      label: '马里亚纳海沟',
      description: '地球上最深的地方，深度超过珠穆朗玛峰的高度'
    },
    {
      value: '90%',
      label: '生物发光',
      description: '深海生物中约90%具有生物发光能力'
    },
    {
      value: '4°C',
      label: '恒温环境',
      description: '深海温度常年保持在接近冰点'
    }
  ]

  const bioluminescenceReasons = [
    '吸引猎物 - 像鮟鱇鱼的发光诱饵',
    '吓退捕食者 - 突然的闪光可以迷惑敌人',
    '伪装 - 反照明可以消除身体轮廓',
    '寻找配偶 - 特定的发光模式用于求偶'
  ]

  const environmentFeatures = [
    { label: '压力', value: '每下潜10米增加1个大气压' },
    { label: '光线', value: '200米以下几乎完全黑暗' },
    { label: '温度', value: '接近冰点，约1-4°C' },
    { label: '食物', value: '主要依赖从上层沉降的有机物' }
  ]

  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero-section">
        {/* 背景图片层 */}
        <div className="hero-background">
          <div className="hero-bg-image" />
          <div className="hero-bg-overlay" />
        </div>

        {/* Hero 内容 */}
        <div className="hero-content">
          <motion.div
            className="hero-badge"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span>探索海洋深处的奥秘</span>
          </motion.div>

          <motion.h1
            className="hero-title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="title-main">深海世界</span>
            <span className="title-sub">神秘生物探索</span>
          </motion.h1>

          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            在光线无法到达的深渊中，隐藏着地球上最奇异、最神秘的生命形态。让我们一起潜入黑暗的海洋深处，探索那些令人惊叹的生物发光世界。
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <button className="btn-primary" onClick={handleStartExplore}>
              开始探索
            </button>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section">
        <div className="about-container">
          <motion.div
            className="about-header"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="section-title">关于深海世界</h2>
            <p className="section-description">
              深海是指海洋中阳光无法到达的区域，通常是水深200米以下的区域。这里的环境极端恶劣，但却孕育着令人难以置信的生命多样性。
            </p>
          </motion.div>

          {/* 统计卡片 */}
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="stat-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
                <div className="stat-description">{stat.description}</div>
              </motion.div>
            ))}
          </div>

          {/* 信息面板 */}
          <div className="info-panels">
            <motion.div
              className="info-panel bioluminescence-panel"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h3>为什么深海生物会发光？</h3>
              <p className="panel-intro">
                生物发光是深海生物最神奇的适应能力之一。在永恒黑暗的环境中，生物通过化学反应产生光亮，用于多种生存目的：
              </p>
              <ul className="reasons-list">
                {bioluminescenceReasons.map((reason, index) => (
                  <li key={index}>
                    <span className="bullet">•</span>
                    {reason}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              className="info-panel environment-panel"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h3>深海环境特点</h3>
              <div className="environment-table">
                {environmentFeatures.map((feature, index) => (
                  <div key={index} className="env-row">
                    <span className="env-label">{feature.label}</span>
                    <span className="env-value">{feature.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="homepage-footer">
        <div className="footer-content">
          <h3 className="footer-title">深海生物科普</h3>
          <p className="footer-slogan">
            探索未知，敬畏自然。保护海洋，守护地球上最后的神秘领域。
          </p>
          <p className="footer-copyright">
            © 2026 深海探索 · 科普教育网站
          </p>
        </div>
      </footer>
    </div>
  )
}

export default Homepage
