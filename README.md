# Snake Game - Next.js TypeScript

A modern Snake game built with Next.js, TypeScript, and React featuring email authentication.

## Features

- 🐍 Classic Snake Game with smooth gameplay
- 🔐 Email/Password Authentication with OTP support
- 🎮 Responsive design for all devices
- ⚡ Next.js 15 with TypeScript
- 🎨 Modern UI/UX design
- 🔒 Secure authentication with SHA-256 hashing

## Tech Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **UI**: React 19
- **Styling**: CSS Modules + Global CSS
- **Authentication**: Custom service with axios
- **State Management**: React Hooks

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd react-simple-snake
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Create .env.local file
NEXT_PUBLIC_AUTH_SERVER_URL=http://localhost:3001/api
NEXT_PUBLIC_VORLD_APP_ID=your_app_id_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Project Structure

```
├── src/
│   ├── components/          # React components
│   │   ├── SnakeGame.tsx   # Main game component
│   │   ├── EmailLogin.tsx  # Authentication component
│   │   └── GameOver.tsx    # Game over screen
│   ├── lib/
│   │   └── auth/
│   │       └── VorldAuthService.ts  # Authentication service
│   ├── pages/              # Next.js pages
│   │   ├── _app.tsx        # App wrapper
│   │   └── index.tsx       # Home page
│   ├── styles/             # CSS styles
│   │   ├── globals.css     # Global styles
│   │   └── Home.module.css # Page-specific styles
│   └── types/              # TypeScript interfaces
│       └── index.ts        # Type definitions
├── next.config.js          # Next.js configuration
├── tsconfig.json           # TypeScript configuration
└── package.json            # Dependencies
```

## Game Controls

- **Arrow Keys** or **WASD** - Move the snake
- **Space** - Pause/Resume game
- **R** - Restart game

## Authentication

The game includes a complete authentication system:

- Email/Password login with SHA-256 hashing
- OTP (One-Time Password) verification support
- Token-based session management
- Automatic logout on token expiry

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_AUTH_SERVER_URL` | Authentication API URL | `http://localhost:3001/api` |
| `NEXT_PUBLIC_VORLD_APP_ID` | Vorld App ID | `` |

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Connect to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically

### Other Platforms

```bash
npm run build
npm run start
```

## Development

### TypeScript

The project uses TypeScript for type safety. All components and utilities are fully typed.

### Styling

- Global styles in `src/styles/globals.css`
- Component-specific styles using CSS Modules
- Responsive design with mobile-first approach

### Authentication Flow

1. User enters email/password
2. Password is hashed with SHA-256
3. API call to authentication server
4. OTP verification if required
5. Token storage in cookies
6. Game access granted

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Author

Created by [Mael Drapier](https://github.com/MaelDrapier)
