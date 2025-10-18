import { useState, useEffect } from 'react';
import { ArenaGameService, GameState } from '@/lib/arenaGameService';
import SnakeGame from './SnakeGame';
import WebSocketEventHandler from './WebSocketEventHandler';
import BoostSystem from './BoostSystem';
import ItemDropSystem from './ItemDropSystem';
import ArenaGameInitializer from './ArenaGameInitializer';

interface ArenaSnakeIntegrationProps {
  userToken: string;
}

export default function ArenaSnakeIntegration({ userToken }: ArenaSnakeIntegrationProps) {
  const [gameService, setGameService] = useState<ArenaGameService | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isGameInitialized, setIsGameInitialized] = useState(false);
  const [arenaActive, setArenaActive] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [boostEffects, setBoostEffects] = useState<any[]>([]);

  const handleGameInitialized = (service: ArenaGameService, state: GameState) => {
    setGameService(service);
    setGameState(state);
    setIsGameInitialized(true);
  };

  useEffect(() => {
    if (!gameService) return;

    // Set up Arena event handlers
    gameService.onArenaCountdownStarted = (data) => {
      setCountdown(60);
    };

    gameService.onCountdownUpdate = (data) => {
      setCountdown(data.secondsRemaining);
    };

    gameService.onArenaBegins = (data) => {
      setArenaActive(true);
      setCountdown(null);
    };

    gameService.onPlayerBoostActivated = (data) => {
      // Add visual boost effect to the game
      setBoostEffects(prev => [...prev, {
        id: Date.now(),
        playerName: data.playerName,
        amount: data.boostAmount,
        timestamp: Date.now()
      }]);

      // Remove effect after 3 seconds
      setTimeout(() => {
        setBoostEffects(prev => prev.filter(effect => effect.id !== Date.now()));
      }, 3000);
    };

    gameService.onGameCompleted = (data) => {
      setArenaActive(false);
    };

    gameService.onGameStopped = (data) => {
      setArenaActive(false);
    };
  }, [gameService]);

  if (!isGameInitialized) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <ArenaGameInitializer 
          onGameInitialized={handleGameInitialized}
          userToken={userToken}
        />
      </div>
    );
  }

  if (!gameService || !gameState) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Failed to initialize game</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header with Arena Status */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-white">Arena Snake Game</h1>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${arenaActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-white">
                {arenaActive ? 'Arena Active' : 'Arena Inactive'}
              </span>
            </div>
            {countdown !== null && (
              <div className="text-blue-400 font-bold">
                Starting in {countdown}s
              </div>
            )}
          </div>
          <div className="text-sm text-gray-300">
            Game ID: {gameState.gameId}
          </div>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Snake Game */}
          <div className="xl:col-span-2">
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Snake Game</h2>
              <div className="relative">
                <SnakeGame 
                  arenaIntegration={{
                    onEventTriggered: (data) => {
                      console.log('Arena event triggered:', data);
                    },
                    onSpecialAppleEaten: (apple) => {
                      console.log('Special apple eaten:', apple);
                    }
                  }}
                />
                
                {/* Boost Effects Overlay */}
                {boostEffects.map((effect) => (
                  <div
                    key={effect.id}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none animate-pulse"
                    style={{
                      animation: 'boostEffect 3s ease-out forwards'
                    }}
                  >
                    <div className="text-green-400 font-bold text-2xl">
                      +{effect.amount} {effect.playerName}!
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Arena Controls */}
          <div className="xl:col-span-1 space-y-6">
            {/* Game Status */}
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-400 mb-3">Arena Status</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Status:</span>
                  <span className="text-white">{gameState.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Arena Active:</span>
                  <span className={arenaActive ? 'text-green-400' : 'text-red-400'}>
                    {arenaActive ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Players:</span>
                  <span className="text-white">{gameState.evaGameDetails.players.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Cycles:</span>
                  <span className="text-white">{gameState.evaGameDetails.numberOfCycles}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-400 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    const newUrl = prompt('Enter new stream URL:', 'https://twitch.tv/streamer');
                    if (newUrl && gameService) {
                      gameService.updateStreamUrl(gameState.gameId, newUrl, 'https://twitch.tv/streamer');
                    }
                  }}
                  className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
                >
                  Update Stream URL
                </button>
                <button
                  onClick={() => {
                    if (gameService) {
                      gameService.disconnect();
                      setIsGameInitialized(false);
                      setGameService(null);
                      setGameState(null);
                    }
                  }}
                  className="w-full bg-red-600 text-white p-2 rounded hover:bg-red-700"
                >
                  Disconnect Arena
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Arena Features */}
        <div className="mt-6 space-y-6">
          <WebSocketEventHandler 
            gameService={gameService}
            gameState={gameState}
          />
          
          <BoostSystem 
            gameService={gameService}
            gameState={gameState}
          />
          
          <ItemDropSystem 
            gameService={gameService}
            gameState={gameState}
          />
        </div>
      </div>

      {/* Boost Effect Animation Styles */}
      <style jsx>{`
        @keyframes boostEffect {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(0.5);
          }
          50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.2);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(1.5);
          }
        }
      `}</style>
    </div>
  );
}