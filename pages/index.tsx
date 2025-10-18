import { useState, useEffect } from 'react'
import SnakeGame from '../components/SnakeGame'
import EmailLogin from '../components/EmailLogin'
import UserProfile from '../components/UserProfile'
import AuthDebug from '../components/AuthDebug'
import ArenaGameInitializer from '../components/ArenaGameInitializer'
import ArenaGameDashboard from '../components/ArenaGameDashboard'
import ArenaSnakeIntegration from '../components/ArenaSnakeIntegration'
import { VorldAuthService } from '../lib/auth/VorldAuthService'
import { ArenaGameService, GameState } from '../lib/arenaGameService'
import styles from '../styles/Home.module.css'

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)
  const [showProfile, setShowProfile] = useState<boolean>(false)
  const [showDebug, setShowDebug] = useState<boolean>(false)
  const [showArenaGame, setShowArenaGame] = useState<boolean>(false)
  const [showArenaSnakeIntegration, setShowArenaSnakeIntegration] = useState<boolean>(false)
  const [arenaGameService, setArenaGameService] = useState<ArenaGameService | null>(null)
  const [arenaGameState, setArenaGameState] = useState<GameState | null>(null)
  const authService = new VorldAuthService()

  useEffect(() => {
    // Check if user is already authenticated
    const checkAuth = async () => {
      try {
        console.log('🔍 Checking authentication status on page load...')
        const isAuth = await authService.checkAuthStatus()
        setIsAuthenticated(isAuth)
        console.log('✅ Authentication check complete:', isAuth)
      } catch (error) {
        console.error('❌ Auth check failed:', error)
        authService.clearAuthToken()
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const handleLoginSuccess = () => {
    setIsAuthenticated(true)
  }

  const handleLogout = async () => {
    try {
      console.log('🚪 Logging out...')
      await authService.logout()
    } catch (error) {
      console.error('❌ Logout error:', error)
    } finally {
      authService.clearAuthToken()
      setIsAuthenticated(false)
      setShowProfile(false)
    }
  }

  const toggleProfile = () => {
    setShowProfile(!showProfile)
  }

  const toggleDebug = () => {
    setShowDebug(!showDebug)
  }

  const handleArenaGameInitialized = (gameService: ArenaGameService, gameState: GameState) => {
    setArenaGameService(gameService)
    setArenaGameState(gameState)
    setShowArenaGame(true)
  }

  const handleBackToSnakeGame = () => {
    if (arenaGameService) {
      arenaGameService.disconnect()
    }
    setArenaGameService(null)
    setArenaGameState(null)
    setShowArenaGame(false)
  }

  const handleStartArenaSnakeIntegration = () => {
    setShowArenaSnakeIntegration(true)
  }

  const handleBackFromArenaSnakeIntegration = () => {
    setShowArenaSnakeIntegration(false)
  }

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <EmailLogin onLoginSuccess={handleLoginSuccess} />
  }

  if (showDebug) {
    return <AuthDebug />
  }

  if (showProfile) {
    return <UserProfile onLogout={handleLogout} />
  }

  if (showArenaSnakeIntegration) {
    return (
      <ArenaSnakeIntegration
        userToken={authService.getAuthToken() || ''}
      />
    )
  }

  if (showArenaGame && arenaGameService && arenaGameState) {
    return (
      <ArenaGameDashboard
        gameService={arenaGameService}
        gameState={arenaGameState}
        onBack={handleBackToSnakeGame}
      />
    )
  }

  if (showArenaGame) {
    return (
      <ArenaGameInitializer
        onGameInitialized={handleArenaGameInitialized}
        userToken={authService.getAuthToken() || ''}
      />
    )
  }

  return (
    <div className={styles.appContainer}>
      <div className={styles.gameHeader}>
        <h1>Snake Game</h1>
        <div className={styles.headerButtons}>
          <button onClick={() => setShowArenaGame(true)} className={styles.debugBtn}>
            Arena Game
          </button>
          {arenaGameService && arenaGameState && (
            <button onClick={handleStartArenaSnakeIntegration} className={styles.arenaGameBtn}>
              Arena Snake
            </button>
          )}
          <button onClick={toggleDebug} className={styles.debugBtn}>
            Debug
          </button>
          <button onClick={toggleProfile} className={styles.profileBtn}>
            Profile
          </button>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </div>
      <SnakeGame />
    </div>
  )
}
