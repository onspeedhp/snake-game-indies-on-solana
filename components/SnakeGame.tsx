import React from 'react'
import GameOver from './GameOver'
import { GameState, Position } from '../types'

interface SpecialApple {
  position: Position
  points: number
  color: string
  type: 'arena' | 'magic'
  timestamp: number
  duration: number
}

interface SnakeGameProps {
  snakeColor?: string
  appleColor?: string
  percentageWidth?: number
  percentageHeight?: number
  startSnakeSize?: number
  gameLoopTimeout?: number
  arenaIntegration?: {
    onEventTriggered?: (data: any) => void
    onSpecialAppleEaten?: (apple: SpecialApple) => void
  }
}

interface SnakeGameState extends GameState {
  specialApples: SpecialApple[]
  arenaEvents: any[]
}

class SnakeGame extends React.Component<SnakeGameProps, SnakeGameState> {
  constructor(props: SnakeGameProps) {
    super(props)

    this.handleKeyDown = this.handleKeyDown.bind(this)

    this.state = {
      width: 0,
      height: 0,
      blockWidth: 0,
      blockHeight: 0,
      gameLoopTimeout: 150,
      timeoutId: 0,
      startSnakeSize: 0,
      snake: [],
      apple: { Xpos: 0, Ypos: 0 },
      food: { Xpos: 0, Ypos: 0 },
      direction: 'right',
      directionChanged: false,
      isGameOver: false,
      gameOver: false,
      paused: false,
      snakeColor: this.props.snakeColor || this.getRandomColor(),
      appleColor: this.props.appleColor || this.getRandomColor(),
      score: 0,
      highScore: Number(localStorage.getItem('snakeHighScore')) || 0,
      newHighScore: false,
      specialApples: [],
      arenaEvents: [],
    }
  }

  componentDidMount() {
    this.initGame()
    window.addEventListener('keydown', this.handleKeyDown)
    this.gameLoop()
  }

  initGame() {
    // Game size initialization
    let percentageWidth = this.props.percentageWidth || 70
    const gameBoard = document.getElementById('GameBoard')
    if (!gameBoard || !gameBoard.parentElement) return

    let width = gameBoard.parentElement.offsetWidth * (percentageWidth / 100)
    width -= width % 40
    if (width < 40) width = 40
    let height = (width / 3) * 2
    let blockWidth = width / 40
    let blockHeight = height / 30

    // snake initialization
    const startSnakeSize = this.props.startSnakeSize || 6
    const snake: Position[] = []
    let headCol = Math.floor(this.COLS / 2)
    let headRow = Math.floor(this.ROWS / 2)
    snake.push({ Xpos: headCol, Ypos: headRow })
    for (let i = 1; i < startSnakeSize; i++) {
      headCol -= 1
      snake.push({ Xpos: headCol, Ypos: headRow })
    }

    this.setState(
      { width, height, blockWidth, blockHeight, startSnakeSize, snake },
      () => this.generateNewApple()
    )
  }

  private readonly COLS = 40 // số cột
  private readonly ROWS = 30 // số hàng

  gameLoop() {
    const timeoutId = setTimeout(() => {
      if (!this.state.isGameOver) {
        this.moveSnake()

        // ✅ nếu vừa chết trong moveSnake thì đừng xử lý tiếp
        if (this.state.isGameOver) {
          this.setState({ directionChanged: false })
          this.gameLoop()
          return
        }

        this.tryToEatSnake()
        this.tryToEatApple()
        this.checkSpecialAppleCollision()
        this.setState({ directionChanged: false })
      }
      this.gameLoop()
    }, this.state.gameLoopTimeout)

    this.setState({ timeoutId })
  }

  componentWillUnmount() {
    clearTimeout(this.state.timeoutId)
    window.removeEventListener('keydown', this.handleKeyDown)
  }

  resetGame = () => {
    const { startSnakeSize } = this.state

    // reset snake (grid)
    const snake: Position[] = []
    let headCol = Math.floor(this.COLS / 2)
    let headRow = Math.floor(this.ROWS / 2)
    snake.push({ Xpos: headCol, Ypos: headRow })
    for (let i = 1; i < startSnakeSize; i++) {
      headCol -= 1
      snake.push({ Xpos: headCol, Ypos: headRow })
    }

    this.setState(
      {
        snake,
        direction: 'right',
        directionChanged: false,
        isGameOver: false,
        gameLoopTimeout: 150,
        snakeColor: this.getRandomColor(),
        appleColor: this.getRandomColor(),
        score: 0,
        newHighScore: false,
        specialApples: [],
        arenaEvents: [],
      },
      () => this.generateNewApple()
    )
  }

  gameOver() {
    this.setState({
      isGameOver: true,
      gameOver: true,
    })
  }

  getRandomColor() {
    let hexa = '0123456789ABCDEF'
    let color = '#'
    for (let i = 0; i < 6; i++) color += hexa[Math.floor(Math.random() * 16)]
    return color
  }

  moveSnake() {
    let snake = this.state.snake
    let previousPartX = this.state.snake[0].Xpos
    let previousPartY = this.state.snake[0].Ypos
    let tmpPartX = previousPartX
    let tmpPartY = previousPartY
    this.moveHead()
    for (let i = 1; i < snake.length; i++) {
      tmpPartX = snake[i].Xpos
      tmpPartY = snake[i].Ypos
      snake[i].Xpos = previousPartX
      snake[i].Ypos = previousPartY
      previousPartX = tmpPartX
      previousPartY = tmpPartY
    }
    this.setState({ snake })
  }

  tryToEatApple() {
    const { snake, apple, gameLoopTimeout } = this.state

    // Ăn khi trùng ô (sau khi đã snap/grid)
    if (this.posEq(snake[0], apple)) {
      console.log('🍎 Apple eaten!')

      // Nối thêm 1 đốt bằng cách nhân bản đuôi (ổn định hơn)
      this.addNewSegment()

      // Cập nhật điểm & tốc độ (đơn giản, chính xác high score)
      let score = this.state.score + 1
      let highScore = this.state.highScore
      let newHighScore = this.state.newHighScore
      if (score > highScore) {
        highScore = score
        localStorage.setItem('snakeHighScore', String(highScore))
        newHighScore = true
      }

      let newTimeout = gameLoopTimeout
      if (newTimeout > 80) newTimeout -= 2

      this.setState(
        { score, highScore, newHighScore, gameLoopTimeout: newTimeout },
        () => this.generateNewApple()
      )
    }
  }

  tryToEatSnake() {
    const [head, ...body] = this.state.snake
    if (body.some((p) => this.posEq(head, p))) {
      this.gameOver() // (tuỳ bạn: gọi gameOver cho nhất quán)
    }
  }

  isAppleOnSnake(appleXpos: number, appleYpos: number): boolean {
    const pos = { Xpos: appleXpos, Ypos: appleYpos }
    return this.state.snake.some((p) => this.posEq(p, pos))
  }

  moveHead() {
    switch (this.state.direction) {
      case 'left':
        this.moveHeadLeft()
        break
      case 'up':
        this.moveHeadUp()
        break
      case 'right':
        this.moveHeadRight()
        break
      default:
        this.moveHeadDown()
    }
  }
  private readonly EPS = 0.01
  moveHeadLeft() {
    const snake = this.state.snake
    const next = snake[0].Xpos - 1
    if (next < 0) return this.gameOver()
    snake[0].Xpos = next
    this.setState({ snake })
  }

  moveHeadUp() {
    const snake = this.state.snake
    const next = snake[0].Ypos - 1
    if (next < 0) return this.gameOver()
    snake[0].Ypos = next
    this.setState({ snake })
  }

  moveHeadRight() {
    const snake = this.state.snake
    const next = snake[0].Xpos + 1
    if (next >= this.COLS) return this.gameOver()
    snake[0].Xpos = next
    this.setState({ snake })
  }

  moveHeadDown() {
    const snake = this.state.snake
    const next = snake[0].Ypos + 1
    if (next >= this.ROWS) return this.gameOver()
    snake[0].Ypos = next
    this.setState({ snake })
  }

  handleKeyDown(event: KeyboardEvent): void {
    // if spacebar is pressed to run a new game
    if (this.state.isGameOver && event.keyCode === 32) {
      this.resetGame()
      return
    }

    if (this.state.directionChanged) return

    switch (event.keyCode) {
      case 37:
      case 65:
        this.goLeft()
        break
      case 38:
      case 87:
        this.goUp()
        break
      case 39:
      case 68:
        this.goRight()
        break
      case 40:
      case 83:
        this.goDown()
        break
      default:
    }
    this.setState({ directionChanged: true })
  }

  goLeft() {
    let newDirection = this.state.direction === 'right' ? 'right' : 'left'
    this.setState({ direction: newDirection })
  }

  goUp() {
    let newDirection = this.state.direction === 'down' ? 'down' : 'up'
    this.setState({ direction: newDirection })
  }

  goRight() {
    let newDirection = this.state.direction === 'left' ? 'left' : 'right'
    this.setState({ direction: newDirection })
  }

  goDown() {
    let newDirection = this.state.direction === 'up' ? 'up' : 'down'
    this.setState({ direction: newDirection })
  }

  render() {
    // Game over
    if (this.state.isGameOver) {
      return (
        <GameOver
          width={this.state.width}
          height={this.state.height}
          highScore={this.state.highScore}
          newHighScore={this.state.newHighScore}
          score={this.state.score}
          onRestart={this.resetGame}
        />
      )
    }

    return (
      <div
        id='GameBoard'
        style={{
          width: this.state.width,
          height: this.state.height,
          borderWidth: this.state.width / 50,
          position: 'relative', // để con .Block bám tọa độ trong sân
          overflow: 'hidden', // tránh “thò” ra ngoài
          boxSizing: 'content-box', // ✨ quan trọng: border KHÔNG ăn vào width/height
        }}>
        {this.state.snake.map((snakePart, index) => {
          return (
            <div
              key={index}
              className='Block'
              style={{
                position: 'absolute', // ✨ thêm dòng này
                width: this.state.blockWidth,
                height: this.state.blockHeight,
                left: snakePart.Xpos * this.state.blockWidth,
                top: snakePart.Ypos * this.state.blockHeight,
                background: this.state.snakeColor,
              }}
            />
          )
        })}
        <div
          className='Block'
          style={{
            position: 'absolute', // ✨ thêm dòng này
            width: this.state.blockWidth,
            height: this.state.blockHeight,
            left: this.state.apple.Xpos * this.state.blockWidth,
            top: this.state.apple.Ypos * this.state.blockHeight,
            background: this.state.appleColor,
          }}
        />
        {/* Render special apples */}
        {this.state.specialApples.map((specialApple, index) => (
          <div
            key={`special-${index}`}
            className='Block'
            style={{
              position: 'absolute',
              width: this.state.blockWidth,
              height: this.state.blockHeight,
              left: specialApple.position.Xpos * this.state.blockWidth,
              top: specialApple.position.Ypos * this.state.blockHeight,
              background: specialApple.color,
              border: '2px solid #fff',
              borderRadius: '50%',
              boxShadow: '0 0 10px rgba(255, 255, 255, 0.5)',
            }}
          />
        ))}
        <div id='Score' style={{ fontSize: this.state.width / 20 }}>
          HIGH-SCORE: {this.state.highScore}&ensp;&ensp;&ensp;&ensp;SCORE:{' '}
          {this.state.score}
        </div>
      </div>
    )
  }

  // Arena Integration Methods
  handleArenaEvent = (eventData: any) => {
    console.log('🎯 Arena Event received in Snake Game:', eventData)

    if (eventData.eventName === 'Drop apple') {
      this.spawnSpecialApple('arena', 2, '#ff6b6b', 10000) // 2 points, red color, 10 seconds
    }

    this.setState((prevState) => ({
      arenaEvents: [eventData, ...prevState.arenaEvents.slice(0, 9)],
    }))
  }

  handleMagicAppleDrop = (itemData: any) => {
    console.log('✨ Magic Apple received in Snake Game:', itemData)

    if (itemData.itemName === 'Magic Apple') {
      this.spawnSpecialApple('magic', 5, '#9b59b6', 15000) // 5 points, purple color, 15 seconds
    }
  }

  spawnSpecialApple = (
    type: 'arena' | 'magic',
    points: number,
    color: string,
    duration: number
  ) => {
    let newPosition = this.generateRandomPosition()

    // ✅ dùng helper chung để không đè rắn / táo thường / táo đặc biệt
    while (
      this.isCellOccupied(newPosition) ||
      this.posEq(newPosition, this.state.apple)
    ) {
      newPosition = this.generateRandomPosition()
    }

    const specialApple: SpecialApple = {
      position: newPosition,
      points,
      color,
      type,
      timestamp: Date.now(),
      duration,
    }

    this.setState((prev) => ({
      specialApples: [...prev.specialApples, specialApple],
    }))

    setTimeout(() => {
      this.setState((prev) => ({
        specialApples: prev.specialApples.filter(
          (a) => a.timestamp !== specialApple.timestamp
        ),
      }))
    }, duration)

    console.log(
      `🍎 Spawned ${type} apple at (${newPosition.Xpos}, ${newPosition.Ypos}) for ${points} points`
    )
  }

  checkSpecialAppleCollision = () => {
    const head = this.state.snake[0]

    this.state.specialApples.forEach((specialApple, index) => {
      if (this.posEq(head, specialApple.position)) {
        console.log(
          `🍎 Ate ${specialApple.type} apple for ${specialApple.points} points!`
        )

        // Điểm & high score
        let score = this.state.score + specialApple.points
        let highScore = this.state.highScore
        let newHighScore = this.state.newHighScore
        if (score > highScore) {
          highScore = score
          localStorage.setItem('snakeHighScore', String(highScore))
          newHighScore = true
        }

        this.setState({
          score,
          highScore,
          newHighScore,
          specialApples: this.state.specialApples.filter((_, i) => i !== index),
        })

        // Nối đuôi + tạo táo mới
        this.addNewSegment()
        this.generateNewApple()

        // Notify arena integration
        this.props.arenaIntegration?.onSpecialAppleEaten?.(specialApple)
      }
    })
  }

  addNewSegment = () => {
    const snake = [...this.state.snake]
    const tail = snake[snake.length - 1]
    const newSegment = { ...tail }
    snake.push(newSegment)
    this.setState({ snake })
  }

  posEq = (a: Position, b: Position) => a.Xpos === b.Xpos && a.Ypos === b.Ypos

  generateRandomPosition = (): Position => {
    const col = Math.floor(Math.random() * this.COLS)
    const row = Math.floor(Math.random() * this.ROWS)
    return { Xpos: col, Ypos: row }
  }

  isCellOccupied = (pos: Position) => {
    const onSnake = this.state.snake.some((p) => this.posEq(p, pos))
    const onSpecial = this.state.specialApples.some((a) =>
      this.posEq(a.position, pos)
    )
    return onSnake || onSpecial
  }

  generateNewApple = () => {
    let p = this.generateRandomPosition()
    while (this.isCellOccupied(p)) {
      p = this.generateRandomPosition()
    }
    this.setState({ apple: p })
  }
}

export default SnakeGame
