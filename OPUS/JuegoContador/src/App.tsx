import { useState, useRef, useCallback } from 'react'
import {
  Box,
  Button,
  Typography,
  Paper,
  LinearProgress,
  Container,
  Chip,
} from '@mui/material'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import TouchAppIcon from '@mui/icons-material/TouchApp'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import TimerIcon from '@mui/icons-material/Timer'
import './App.css'

const GAME_DURATION = 5 // seconds

type GamePhase = 'idle' | 'countdown' | 'playing' | 'finished'

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#7c4dff' },
    secondary: { main: '#ff4081' },
    background: { default: '#0f0f1a', paper: '#1a1a2e' },
  },
  typography: {
    fontFamily: "'Segoe UI', Roboto, sans-serif",
  },
})

function App() {
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [countdownText, setCountdownText] = useState('')
  const [clicks, setClicks] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [maxScore, setMaxScore] = useState(0)
  const [lastScore, setLastScore] = useState<number | null>(null)

  const clicksRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearAllTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const endGame = useCallback(() => {
    clearAllTimers()
    const finalClicks = clicksRef.current
    setLastScore(finalClicks)
    setMaxScore((prev) => Math.max(prev, finalClicks))
    setPhase('finished')
  }, [clearAllTimers])

  const startPlaying = useCallback(() => {
    clicksRef.current = 0
    setClicks(0)
    setTimeLeft(GAME_DURATION)
    setPhase('playing')

    const startTime = Date.now()
    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000
      const remaining = Math.max(GAME_DURATION - elapsed, 0)
      setTimeLeft(remaining)
      if (remaining <= 0) {
        endGame()
      }
    }, 50)
  }, [endGame])

  const handleStart = useCallback(() => {
    setPhase('countdown')
    setLastScore(null)
    setClicks(0)

    const messages = ['¡Preparados!', '¡Listos!', '¡Ya!']
    let i = 0
    setCountdownText(messages[0])

    const countdownInterval = setInterval(() => {
      i++
      if (i < messages.length) {
        setCountdownText(messages[i])
      }
      if (i >= messages.length) {
        clearInterval(countdownInterval)
        startPlaying()
      }
    }, 1000)
  }, [startPlaying])

  const handleClick = useCallback(() => {
    if (phase !== 'playing') return
    clicksRef.current += 1
    setClicks(clicksRef.current)
  }, [phase])

  const isStartDisabled = phase === 'countdown' || phase === 'playing'
  const isClickDisabled = phase !== 'playing'
  const progress = (timeLeft / GAME_DURATION) * 100

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Box className="game-container">
          {/* Header */}
          <Typography variant="h3" className="game-title">
            🎮 JuegoContador
          </Typography>
          <Typography variant="body1" sx={{ color: '#aaa', mb: 4 }}>
            ¡Clickeá lo más rápido que puedas en 5 segundos!
          </Typography>

          {/* Max Score */}
          <Paper className="score-panel" elevation={3}>
            <EmojiEventsIcon sx={{ fontSize: 36, color: '#ffd700' }} />
            <Box>
              <Typography variant="caption" sx={{ color: '#aaa' }}>
                Puntaje Máximo
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#ffd700' }}>
                {maxScore}
              </Typography>
            </Box>
          </Paper>

          {/* Countdown / Game Area */}
          <Paper className="game-area" elevation={2}>
            {phase === 'idle' && (
              <Typography variant="h5" sx={{ color: '#888' }}>
                Presioná <strong>Iniciar</strong> para comenzar
              </Typography>
            )}

            {phase === 'countdown' && (
              <Typography
                variant="h2"
                className="countdown-text"
                key={countdownText}
              >
                {countdownText}
              </Typography>
            )}

            {phase === 'playing' && (
              <Box className="playing-area">
                <Box className="stats-row">
                  <Chip
                    icon={<TimerIcon />}
                    label={`${Math.ceil(timeLeft)}s`}
                    color={timeLeft <= 2 ? 'error' : 'primary'}
                    variant="outlined"
                    sx={{ fontSize: '1.1rem', px: 1 }}
                  />
                  <Typography variant="h3" className="click-count">
                    {clicks}
                  </Typography>
                  <Chip
                    label="clicks"
                    variant="outlined"
                    sx={{ fontSize: '1rem', color: '#aaa' }}
                  />
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={progress}
                  className="time-bar"
                  color={timeLeft <= 2 ? 'error' : 'primary'}
                />
              </Box>
            )}

            {phase === 'finished' && (
              <Box className="finished-area">
                <Typography variant="h5" sx={{ mb: 1 }}>
                  ⏱️ ¡Tiempo!
                </Typography>
                <Typography variant="h2" sx={{ fontWeight: 800, color: '#7c4dff' }}>
                  {lastScore}
                </Typography>
                <Typography variant="body1" sx={{ color: '#aaa' }}>
                  clicks en {GAME_DURATION} segundos
                </Typography>
                {lastScore !== null && lastScore >= maxScore && lastScore > 0 && (
                  <Chip
                    label="🏆 ¡Nuevo récord!"
                    color="warning"
                    sx={{ mt: 2, fontSize: '1rem', fontWeight: 600 }}
                  />
                )}
              </Box>
            )}
          </Paper>

          {/* Action Buttons */}
          <Box className="buttons-row">
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayArrowIcon />}
              onClick={handleStart}
              disabled={isStartDisabled}
              className="btn-start"
            >
              {phase === 'finished' ? 'Jugar de nuevo' : 'Iniciar Juego'}
            </Button>

            <Button
              variant="contained"
              size="large"
              startIcon={<TouchAppIcon />}
              onClick={handleClick}
              disabled={isClickDisabled}
              className="btn-click"
              color="secondary"
            >
              ¡Click! {phase === 'playing' ? `(${clicks})` : ''}
            </Button>
          </Box>
        </Box>
      </Container>
    </ThemeProvider>
  )
}

export default App
