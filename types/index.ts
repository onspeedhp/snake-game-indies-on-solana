// Authentication types
export interface AuthResponse {
  success: boolean
  data?: any
  error?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  username: string
}

export interface OTPData {
  email: string
  otp: string
}

// Component props
export interface EmailLoginProps {
  onLoginSuccess: () => void
}

export interface GameOverProps {
  score: number
  onRestart: () => void
  width: number
  height: number
  newHighScore?: boolean
  highScore: number
}

// Game types
export interface Position {
  Xpos: number
  Ypos: number
}

export interface GameState {
  snake: Position[]
  food: Position
  direction: string
  gameOver: boolean
  score: number
  paused: boolean
  width: number
  height: number
  blockWidth: number
  blockHeight: number
  isGameOver: boolean
  highScore: number
  newHighScore: boolean
  gameLoopTimeout: number
  timeoutId: NodeJS.Timeout | number
  startSnakeSize: number
  apple: Position
  directionChanged: boolean
  snakeColor: string
  appleColor: string
}
