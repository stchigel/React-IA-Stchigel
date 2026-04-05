import { useEffect, useState } from 'react'
import './App.css'

const COUNTDOWN_MESSAGES = ['Preparados', 'Listos', 'Ya'] as const
const GAME_DURATION = 5

type GamePhase = 'idle' | 'countdown' | 'playing'

function App() {
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [countdownStep, setCountdownStep] = useState<number | null>(null)
  const [statusMessage, setStatusMessage] = useState('Presiona iniciar para comenzar')
  const [currentScore, setCurrentScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)

  useEffect(() => {
    if (phase !== 'countdown' || countdownStep === null) {
      return
    }

    if (countdownStep === 0) {
      setStatusMessage(COUNTDOWN_MESSAGES[0])
    }

    if (countdownStep >= COUNTDOWN_MESSAGES.length - 1) {
      setPhase('playing')
      setTimeLeft(GAME_DURATION)
      setStatusMessage(COUNTDOWN_MESSAGES[COUNTDOWN_MESSAGES.length - 1])
      return
    }

    const timeoutId = window.setTimeout(() => {
      const nextStep = countdownStep + 1
      setCountdownStep(nextStep)
      setStatusMessage(COUNTDOWN_MESSAGES[nextStep])
    }, 1000)

    return () => window.clearTimeout(timeoutId)
  }, [countdownStep, phase])

  useEffect(() => {
    if (phase !== 'playing') {
      return
    }

    if (timeLeft <= 0) {
      setHighScore((previousHighScore) =>
        currentScore > previousHighScore ? currentScore : previousHighScore,
      )
      setPhase('idle')
      setCountdownStep(null)
      setStatusMessage('Tiempo terminado')
      return
    }

    const timeoutId = window.setTimeout(() => {
      setTimeLeft((previousTimeLeft) => previousTimeLeft - 1)
    }, 1000)

    return () => window.clearTimeout(timeoutId)
  }, [phase, timeLeft])

  const startGame = () => {
    if (phase !== 'idle') {
      return
    }

    setCurrentScore(0)
    setTimeLeft(GAME_DURATION)
    setCountdownStep(0)
    setStatusMessage(COUNTDOWN_MESSAGES[0])
    setPhase('countdown')
  }

  const handleScore = () => {
    if (phase !== 'playing') {
      return
    }

    setCurrentScore((previousScore) => previousScore + 1)
  }

  const isGameRunning = phase === 'playing'
  const canStartGame = phase === 'idle'
  const headline =
    phase === 'countdown'
      ? 'Cuenta regresiva'
      : isGameRunning
        ? 'Haz clic tan rápido como puedas'
        : '¿Listo para romper tu récord?'
  const helperText =
    phase === 'countdown'
      ? 'Espera la señal para habilitar el botón de juego.'
      : isGameRunning
        ? 'El tiempo corre durante 5 segundos. Cada clic suma un punto.'
        : 'Inicia una nueva ronda y supera tu mejor marca.'
  const progressWidth = `${(timeLeft / GAME_DURATION) * 100}%`

  return (
    <main className="app-shell">
      <section className="game-card">
        <div className="game-copy">
          <p className="eyebrow">JuegoContador</p>
          <h1>{headline}</h1>
          <p className="subtitle">{helperText}</p>
        </div>

        <section className="score-grid" aria-label="Marcadores del juego">
          <article className="score-panel accent-panel">
            <span className="score-label">Puntaje actual</span>
            <strong className="score-value">{currentScore}</strong>
          </article>
          <article className="score-panel">
            <span className="score-label">Puntaje máximo</span>
            <strong className="score-value">{highScore}</strong>
          </article>
          <article className="score-panel timer-panel">
            <div className="timer-header">
              <span className="score-label">Tiempo restante</span>
              <strong className="timer-value">{isGameRunning ? timeLeft : 0}s</strong>
            </div>
            <div className="timer-track" aria-hidden="true">
              <div className="timer-fill" style={{ width: isGameRunning ? progressWidth : '0%' }} />
            </div>
          </article>
        </section>

        <section className="status-board" aria-live="polite">
          <span className={`status-badge ${isGameRunning ? 'is-live' : ''}`}>
            {phase === 'countdown' ? 'Cuenta regresiva' : isGameRunning ? 'En juego' : 'En espera'}
          </span>
          <strong className="status-message">{statusMessage}</strong>
        </section>

        <section className="controls" aria-label="Controles del juego">
          <button className="primary-button" onClick={startGame} disabled={!canStartGame}>
            Iniciar juego
          </button>
          <button className="secondary-button" onClick={handleScore} disabled={!isGameRunning}>
            ¡Click!
          </button>
        </section>
      </section>
    </main>
  )
}

export default App
