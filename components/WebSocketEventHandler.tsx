import { useState, useEffect } from 'react';
import { ArenaGameService, GameState } from '@/lib/arenaGameService';

interface WebSocketEventHandlerProps {
  gameService: ArenaGameService;
  gameState: GameState;
}

export default function WebSocketEventHandler({ gameService, gameState }: WebSocketEventHandlerProps) {
  const [events, setEvents] = useState<any[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [arenaActive, setArenaActive] = useState(false);
  const [boostData, setBoostData] = useState<any>(null);
  const [packageDrops, setPackageDrops] = useState<any[]>([]);
  const [gameEvents, setGameEvents] = useState<any[]>([]);

  useEffect(() => {
    // Set up all WebSocket event handlers
    gameService.onArenaCountdownStarted = (data) => {
      console.log('Arena countdown started:', data);
      setEvents(prev => [...prev, { type: 'arena_countdown_started', data, timestamp: new Date() }]);
    };

    gameService.onCountdownUpdate = (data) => {
      console.log('Countdown update:', data);
      setCountdown(data.secondsRemaining);
      setEvents(prev => [...prev, { type: 'countdown_update', data, timestamp: new Date() }]);
    };

    gameService.onArenaBegins = (data) => {
      console.log('Arena begins:', data);
      setArenaActive(true);
      setEvents(prev => [...prev, { type: 'arena_begins', data, timestamp: new Date() }]);
    };

    gameService.onPlayerBoostActivated = (data) => {
      console.log('Player boost activated:', data);
      setBoostData(data);
      setEvents(prev => [...prev, { type: 'player_boost_activated', data, timestamp: new Date() }]);
    };

    gameService.onBoostCycleUpdate = (data) => {
      console.log('Boost cycle update:', data);
      setEvents(prev => [...prev, { type: 'boost_cycle_update', data, timestamp: new Date() }]);
    };

    gameService.onBoostCycleComplete = (data) => {
      console.log('Boost cycle complete:', data);
      setEvents(prev => [...prev, { type: 'boost_cycle_complete', data, timestamp: new Date() }]);
    };

    gameService.onPackageDrop = (data) => {
      console.log('Package drop:', data);
      setPackageDrops(prev => [...prev, ...data.packages]);
      setEvents(prev => [...prev, { type: 'package_drop', data, timestamp: new Date() }]);
    };

    gameService.onImmediateItemDrop = (data) => {
      console.log('Immediate item drop:', data);
      setEvents(prev => [...prev, { type: 'immediate_item_drop', data, timestamp: new Date() }]);
    };

    gameService.onEventTriggered = (data) => {
      console.log('Event triggered:', data);
      setGameEvents(prev => [...prev, data.event]);
      setEvents(prev => [...prev, { type: 'event_triggered', data, timestamp: new Date() }]);
    };

    gameService.onPlayerJoined = (data) => {
      console.log('Player joined:', data);
      setEvents(prev => [...prev, { type: 'player_joined', data, timestamp: new Date() }]);
    };

    gameService.onGameCompleted = (data) => {
      console.log('Game completed:', data);
      setEvents(prev => [...prev, { type: 'game_completed', data, timestamp: new Date() }]);
    };

    gameService.onGameStopped = (data) => {
      console.log('Game stopped:', data);
      setEvents(prev => [...prev, { type: 'game_stopped', data, timestamp: new Date() }]);
    };
  }, [gameService]);

  const getEventColor = (eventType: string) => {
    switch (eventType) {
      case 'arena_countdown_started': return 'text-blue-400';
      case 'countdown_update': return 'text-blue-400';
      case 'arena_begins': return 'text-red-400';
      case 'player_boost_activated': return 'text-green-400';
      case 'boost_cycle_update': return 'text-blue-400';
      case 'boost_cycle_complete': return 'text-emerald-400';
      case 'package_drop': return 'text-blue-400';
      case 'immediate_item_drop': return 'text-blue-401';
      case 'event_triggered': return 'text-indigo-400';
      case 'player_joined': return 'text-cyan-400';
      case 'game_completed': return 'text-blue-400';
      case 'game_stopped': return 'text-gray-400';
      default: return 'text-gray-300';
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-8 p-6 bg-gray-800 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-6">WebSocket Event Monitor</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Status */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-4 bg-gray-700 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-400 mb-3">Game Status</h3>
            <div className="space-y-2">
              <p className="text-gray-300">Game ID: <span className="text-white font-mono">{gameState.gameId}</span></p>
              <p className="text-gray-300">Status: <span className="text-white">{gameState.status}</span></p>
              <p className="text-gray-300">Arena Active: <span className={arenaActive ? 'text-green-400' : 'text-red-400'}>{arenaActive ? 'Yes' : 'No'}</span></p>
              {countdown !== null && (
                <p className="text-gray-300">Countdown: <span className="text-blue-400 font-bold">{countdown}s</span></p>
              )}
            </div>
          </div>

          {/* Boost Data */}
          {boostData && (
            <div className="p-4 bg-gray-700 rounded-lg">
              <h3 className="text-lg font-semibold text-green-400 mb-3">Latest Boost</h3>
              <div className="space-y-2">
                <p className="text-gray-300">Player: <span className="text-white">{boostData.playerName}</span></p>
                <p className="text-gray-300">Amount: <span className="text-green-400">+{boostData.boostAmount}</span></p>
                <p className="text-gray-300">Total Points: <span className="text-white">{boostData.playerTotalPoints}</span></p>
                <p className="text-gray-300">Coins Spent: <span className="text-red-400">-{boostData.arenaCoinsSpent}</span></p>
              </div>
            </div>
          )}

          {/* Package Drops */}
          {packageDrops.length > 0 && (
            <div className="p-4 bg-gray-700 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-400 mb-3">Package Drops</h3>
              <div className="space-y-2">
                {packageDrops.slice(-3).map((pkg, index) => (
                  <div key={index} className="p-2 bg-gray-600 rounded">
                    <p className="text-white font-semibold">{pkg.name}</p>
                    <p className="text-sm text-gray-300">Type: {pkg.type}</p>
                    <p className="text-sm text-gray-300">Cost: {pkg.cost}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Event Log */}
        <div className="lg:col-span-2">
          <div className="p-4 bg-gray-700 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-400 mb-3">Real-time Events</h3>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {events.slice(-20).reverse().map((event, index) => (
                <div key={index} className="p-3 bg-gray-600 rounded flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`font-semibold ${getEventColor(event.type)}`}>
                        {event.type.replace(/_/g, ' ').toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-400">
                        {event.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-300">
                      <pre className="whitespace-pre-wrap text-xs">
                        {JSON.stringify(event.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}