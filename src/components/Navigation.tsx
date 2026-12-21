import { useStore } from '../store'
import { Home, Waves, BookOpen, FlaskConical, Trophy, Fish } from 'lucide-react'
import './Navigation.css'

const navItems = [
  {
    id: 'home' as const,
    name: '首页',
    Icon: Home,
    description: '返回首页'
  },
  {
    id: 'explorer' as const,
    name: '深海探秘',
    Icon: Waves,
    description: '探索深海世界'
  },
  {
    id: 'collection' as const,
    name: '生物图鉴',
    Icon: BookOpen,
    description: '查看已发现的生物'
  },
  {
    id: 'lab' as const,
    name: '仿生实验室',
    Icon: FlaskConical,
    description: '设计你的潜水器'
  },
  {
    id: 'quiz' as const,
    name: '知识挑战',
    Icon: Trophy,
    description: '检验学习成果'
  }
]

function Navigation() {
  const { currentModule, setCurrentModule } = useStore()

  return (
    <nav className="navigation">
      <div className="nav-brand">
        <Fish className="nav-logo" size={24} />
        <h1 className="nav-title">深海探秘</h1>
      </div>

      <ul className="nav-items">
        {navItems.map((item) => (
          <li key={item.id}>
            <button
              className={`nav-item ${currentModule === item.id ? 'active' : ''}`}
              onClick={() => setCurrentModule(item.id)}
              title={item.description}
            >
              <item.Icon className="nav-icon" size={18} />
              <span className="nav-name">{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default Navigation
