import Navigation from './components/Navigation'
import Homepage from './components/Homepage'
import DepthExplorer from './components/DepthExplorer'
import CreatureCollection from './components/CreatureCollection'
import BionicsLab from './components/BionicsLab'
import KnowledgeQuiz from './components/KnowledgeQuiz'
import { useStore } from './store'
import './styles/App.css'

function App() {
  const { currentModule } = useStore()

  const renderModule = () => {
    switch (currentModule) {
      case 'home':
        return <Homepage />
      case 'explorer':
        return <DepthExplorer />
      case 'collection':
        return <CreatureCollection />
      case 'lab':
        return <BionicsLab />
      case 'quiz':
        return <KnowledgeQuiz />
      default:
        return <Homepage />
    }
  }

  // 首页不显示导航栏
  const showNavigation = currentModule !== 'home'

  return (
    <div className="app">
      {showNavigation && <Navigation />}
      <main className="main-content">
        {renderModule()}
      </main>
    </div>
  )
}

export default App
