import { useState, useMemo, useEffect, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'
import Footer from './Footer'
import './KnowledgeQuiz.css'

// SVG图标组件
const Icons: Record<string, ReactNode> = {
  diamond: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 22 12 12 22 2 12"/>
    </svg>
  ),
  gold: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="7"/>
      <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"/>
    </svg>
  ),
  silver: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="7"/>
      <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"/>
    </svg>
  ),
  bronze: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="7"/>
      <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"/>
    </svg>
  ),
  book: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  ),
  fish: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.46-3.44 6-7 6-3.56 0-7.56-2.54-8.5-6Z"/>
      <path d="M18 12v.5"/>
      <path d="M2 12L6.5 9v6L2 12Z"/>
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  star: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  ),
  correct: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <path d="M9 12l2 2 4-4"/>
    </svg>
  ),
  wrong: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <path d="M9.09 9l6 6M15 9l-6 6"/>
    </svg>
  ),
  trophy: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
      <path d="M4 22h16"/>
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
    </svg>
  ),
  arrowRight: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"/>
      <polyline points="12 5 19 12 12 19"/>
    </svg>
  ),
  lightbulb: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6"/>
      <path d="M10 22h4"/>
      <path d="M12 2a7 7 0 0 0-4 12.9V17h8v-2.1A7 7 0 0 0 12 2z"/>
    </svg>
  )
}

interface Question {
  id: number
  question: string
  options: string[]
  correct: number
  explanation: string
  difficulty: 'easy' | 'medium' | 'hard'
}

const questions: Question[] = [
  {
    id: 1,
    question: '海洋的阳光层（透光层）大约延伸到多深？',
    options: ['50米', '200米', '500米', '1000米'],
    correct: 1,
    explanation: '阳光层从海面延伸到约200米深处，这是阳光能够穿透的最大深度，光合作用在这一层进行。',
    difficulty: 'easy'
  },
  {
    id: 2,
    question: '以下哪种深海生物能够自己发光？',
    options: ['大白鲨', '绿海龟', '鮟鱇鱼', '海豚'],
    correct: 2,
    explanation: '鮟鱇鱼头顶有一个发光器官（由含有发光细菌的"灯笼"构成），用来在黑暗的深海中吸引猎物。',
    difficulty: 'easy'
  },
  {
    id: 3,
    question: '马里亚纳海沟的最深点"挑战者深渊"大约有多深？',
    options: ['5000米', '8000米', '10916米', '15000米'],
    correct: 2,
    explanation: '挑战者深渊是地球海洋的最深点，深度约为10916米，比珠穆朗玛峰的高度还要深！',
    difficulty: 'medium'
  },
  {
    id: 4,
    question: '深海生物为什么很多是红色或黑色的？',
    options: [
      '为了吸收更多热量',
      '红色和黑色在深海中相当于隐身',
      '这些颜色能让它们游得更快',
      '深海的水是红色的'
    ],
    correct: 1,
    explanation: '在深海中，红色光线最先被水吸收，因此红色在深海中看起来是黑色的，成为一种天然伪装。',
    difficulty: 'medium'
  },
  {
    id: 5,
    question: '帝企鹅可以潜到多深的水下觅食？',
    options: ['50米', '200米', '530米', '1000米'],
    correct: 2,
    explanation: '帝企鹅是潜水最深的鸟类，可以下潜到530米深，并能屏住呼吸超过20分钟！',
    difficulty: 'medium'
  },
  {
    id: 6,
    question: '大王具足虫创造了什么惊人的记录？',
    options: [
      '世界上最大的甲壳类动物',
      '可以5年不进食',
      '能在沸水中生存',
      '能发出最响亮的声音'
    ],
    correct: 1,
    explanation: '大王具足虫是深海清道夫，在食物稀缺的深海环境中，它们可以进入极低代谢状态，有记录显示一只圈养的大王具足虫5年没有进食！',
    difficulty: 'hard'
  },
  {
    id: 7,
    question: '在10000米深的海底，水压大约是海面的多少倍？',
    options: ['100倍', '500倍', '1000倍', '2000倍'],
    correct: 2,
    explanation: '每下潜10米，水压增加约1个大气压。在10000米深处，压力约为1000个大气压，相当于1000头大象站在你身上！',
    difficulty: 'hard'
  },
  {
    id: 8,
    question: '以下哪种设计灵感来自深海生物？',
    options: [
      '飞机的机翼设计',
      '潜艇的声纳系统',
      '手机的触摸屏',
      '汽车的安全气囊'
    ],
    correct: 1,
    explanation: '潜艇的声纳系统灵感来自海豚和鲸鱼的回声定位能力，它们能发出声波并接收回声来"看见"周围的环境。',
    difficulty: 'easy'
  },
  {
    id: 9,
    question: '腔棘鱼为什么被称为"活化石"？',
    options: [
      '它的身体像化石一样硬',
      '它曾被认为在6500万年前灭绝，1938年才重新发现',
      '它只吃化石',
      '它生活在海底化石层附近'
    ],
    correct: 1,
    explanation: '腔棘鱼在化石记录中出现于4亿年前，科学家曾认为它在6500万年前与恐龙一起灭绝。1938年，一只活的腔棘鱼在南非被发现，震惊了科学界！',
    difficulty: 'hard'
  },
  {
    id: 10,
    question: '吸血鬼乌贼的名字来源是什么？',
    options: [
      '它会吸血',
      '它只在夜间活动',
      '它的外套膜像吸血鬼的斗篷',
      '它的牙齿像吸血鬼'
    ],
    correct: 2,
    explanation: '吸血鬼乌贼并不吸血！它的名字来源于它红棕色的身体和连接触手的膜，当它感到威胁时会翻转身体，像吸血鬼披着斗篷一样包裹自己。',
    difficulty: 'medium'
  }
]

function KnowledgeQuiz() {
  const { quizScore, setQuizScore, quizCompleted, completeQuiz, resetQuiz, setCurrentModule, discoveredCreatures } = useStore()
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(10).fill(null))

  // 组件初始化时，如果答题未完成，重置分数
  useEffect(() => {
    if (!quizCompleted && quizScore !== 0) {
      setQuizScore(0)
    }
  }, [])

  // 随机选择5道题
  const selectedQuestions = useMemo(() => {
    const shuffled = [...questions].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, 5)
  }, [])

  const question = selectedQuestions[currentQuestion]
  const isLastQuestion = currentQuestion === selectedQuestions.length - 1
  const isCorrect = selectedAnswer === question?.correct

  // 处理答案选择
  const handleSelectAnswer = (index: number) => {
    if (showExplanation) return
    setSelectedAnswer(index)
    setShowExplanation(true)

    const newAnswers = [...answers]
    newAnswers[currentQuestion] = index
    setAnswers(newAnswers)

    if (index === question.correct) {
      setQuizScore(quizScore + 1)
    }
  }

  // 下一题
  const handleNext = () => {
    if (isLastQuestion) {
      completeQuiz()
    } else {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    }
  }

  // 重新开始
  const handleRestart = () => {
    resetQuiz()
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
    setAnswers(new Array(10).fill(null))
  }

  // 获取证书等级
  const getCertificate = () => {
    const score = quizScore
    if (score === 5) return { level: '深海大师', icon: 'diamond', color: '#ffd700' }
    if (score >= 4) return { level: '深海科学家', icon: 'gold', color: '#00f3ff' }
    if (score >= 3) return { level: '深海探索者', icon: 'silver', color: '#4ecdc4' }
    if (score >= 2) return { level: '深海新手', icon: 'bronze', color: '#a8d8ea' }
    return { level: '继续加油', icon: 'book', color: '#ff6b35' }
  }

  // 完成界面
  if (quizCompleted) {
    const cert = getCertificate()
    return (
      <div className="quiz-page-wrapper">
        <div className="quiz-complete">
        <motion.div
          className="certificate"
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 15 }}
        >
          <div className="cert-header">
            <span className="cert-icon" style={{ color: cert.color }}>{Icons[cert.icon]}</span>
            <h1>深海探险证书</h1>
          </div>

          <div className="cert-body">
            <div className="cert-level" style={{ color: cert.color }}>
              {cert.level}
            </div>

            <div className="cert-score">
              <span className="score-value">{quizScore}</span>
              <span className="score-total">/ 5</span>
            </div>

            <p className="cert-message">
              {quizScore === 5 && '完美！你已经掌握了深海知识的精髓！'}
              {quizScore === 4 && '优秀！你对深海世界有很深的了解！'}
              {quizScore === 3 && '不错！你已经是一名合格的深海探索者！'}
              {quizScore === 2 && '继续努力！深海还有更多秘密等你发现！'}
              {quizScore < 2 && '加油！返回探索器发现更多生物，增长知识！'}
            </p>

            <div className="cert-stats">
              <div className="cert-stat">
                <span className="stat-icon">{Icons.fish}</span>
                <span className="stat-value">{discoveredCreatures.length}</span>
                <span className="stat-label">已发现生物</span>
              </div>
              <div className="cert-stat">
                <span className="stat-icon">{Icons.check}</span>
                <span className="stat-value">{quizScore}</span>
                <span className="stat-label">正确答案</span>
              </div>
              <div className="cert-stat">
                <span className="stat-icon">{Icons.calendar}</span>
                <span className="stat-value">{new Date().toLocaleDateString()}</span>
                <span className="stat-label">完成日期</span>
              </div>
            </div>
          </div>

          <div className="cert-footer">
            <p>深海奇遇记 · 官方认证</p>
          </div>
        </motion.div>

        <div className="complete-actions">
          <button className="action-btn primary" onClick={handleRestart}>
            再次挑战
          </button>
          <button className="action-btn" onClick={() => setCurrentModule('explorer')}>
            继续探索
          </button>
        </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="quiz-page-wrapper">
      <div className="knowledge-quiz">
      {/* 进度条 */}
      <div className="quiz-progress">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${((currentQuestion + 1) / selectedQuestions.length) * 100}%` }}
          />
        </div>
        <div className="progress-text">
          问题 {currentQuestion + 1} / {selectedQuestions.length}
        </div>
      </div>

      {/* 问题卡片 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          className="question-card"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
        >
          <div className="question-header">
            <span className={`difficulty ${question.difficulty}`}>
              {question.difficulty === 'easy' && <><span className="diff-stars"><span className="diff-star">{Icons.star}</span></span> 简单</>}
              {question.difficulty === 'medium' && <><span className="diff-stars"><span className="diff-star">{Icons.star}</span><span className="diff-star">{Icons.star}</span></span> 中等</>}
              {question.difficulty === 'hard' && <><span className="diff-stars"><span className="diff-star">{Icons.star}</span><span className="diff-star">{Icons.star}</span><span className="diff-star">{Icons.star}</span></span> 困难</>}
            </span>
          </div>

          <h2 className="question-text">{question.question}</h2>

          <div className="options-list">
            {question.options.map((option, index) => (
              <motion.button
                key={index}
                className={`option-btn ${
                  showExplanation
                    ? index === question.correct
                      ? 'correct'
                      : selectedAnswer === index
                        ? 'wrong'
                        : ''
                    : selectedAnswer === index
                      ? 'selected'
                      : ''
                }`}
                onClick={() => handleSelectAnswer(index)}
                disabled={showExplanation}
                whileHover={!showExplanation ? { scale: 1.02 } : {}}
                whileTap={!showExplanation ? { scale: 0.98 } : {}}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="option-text">{option}</span>
                {showExplanation && index === question.correct && (
                  <span className="option-icon">✓</span>
                )}
                {showExplanation && selectedAnswer === index && index !== question.correct && (
                  <span className="option-icon">✗</span>
                )}
              </motion.button>
            ))}
          </div>

          {/* 解释 */}
          <AnimatePresence>
            {showExplanation && (
              <motion.div
                className={`explanation ${isCorrect ? 'correct' : 'wrong'}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="explanation-header">
                  {isCorrect ? (
                    <>
                      <span className="result-icon">{Icons.correct}</span>
                      <span>回答正确！</span>
                    </>
                  ) : (
                    <>
                      <span className="result-icon">{Icons.lightbulb}</span>
                      <span>答错了，没关系！</span>
                    </>
                  )}
                </div>
                <p>{question.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 下一题按钮 */}
          {showExplanation && (
            <motion.button
              className="next-btn"
              onClick={handleNext}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isLastQuestion ? (
                <><span className="btn-icon">{Icons.trophy}</span> 查看结果</>
              ) : (
                <><span className="btn-icon">{Icons.arrowRight}</span> 下一题</>
              )}
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>

      {/* 当前得分 */}
      <div className="current-score">
        <span className="score-label">当前得分</span>
        <span className="score-value">{quizScore}</span>
      </div>
      </div>
      <Footer />
    </div>
  )
}

export default KnowledgeQuiz
