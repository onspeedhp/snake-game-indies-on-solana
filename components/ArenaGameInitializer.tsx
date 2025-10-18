import { useState } from 'react';
import { ArenaGameService, GameState } from '@/lib/arenaGameService';

interface ArenaGameInitializerProps {
  onGameInitialized: (gameService: ArenaGameService, gameState: GameState) => void;
  userToken: string;
}

export default function ArenaGameInitializer({ onGameInitialized, userToken }: ArenaGameInitializerProps) {
  const [streamUrl, setStreamUrl] = useState<string>('');
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string>('');
  const [gameService] = useState(() => new ArenaGameService());

  const handleInitializeGame = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!streamUrl.trim()) {
      setError('Please enter a stream URL');
      return;
    }

    setIsInitializing(true);
    setError('');

    try {
      const result = await gameService.initializeGame(streamUrl, userToken);
      
      if (result.success && result.data) {
        onGameInitialized(gameService, result.data);
      } else {
        setError(result.error || 'Failed to initialize game');
      }
    } catch (error) {
      setError('Failed to initialize game');
    } finally {
      setIsInitializing(false);
    }
  };

  const quickInitialize = async (url: string) => {
    setStreamUrl(url);
    setIsInitializing(true);
    setError('');

    try {
      const result = await gameService.initializeGame(url, userToken);
      
      if (result.success && result.data) {
        onGameInitialized(gameService, result.data);
      } else {
        setError(result.error || 'Failed to initialize game');
      }
    } catch (error) {
      setError('Failed to initialize game');
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-8 p-6 bg-gray-800 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-6">Initialize Arena Arcade Game</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual Stream URL Input */}
        <div className="p-6 bg-gray-700 rounded-lg">
          <h3 className="text-xl font-semibold text-blue-400 mb-4">Custom Stream URL</h3>
          
          <form onSubmit={handleInitializeGame} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Stream URL</label>
              <input
                type="url"
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                className="w-full p-3 bg-gray-600 text-white rounded border border-gray-500"
                placeholder="https://twitch.tv/your_channel_name"
                required
              />
            </div>
            
            <button
              type="submit"
              disabled={isInitializing}
              className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isInitializing ? 'Initializing...' : 'Initialize Game'}
            </button>
          </form>
        </div>

        {/* Quick Initialize Options */}
        <div className="p-6 bg-gray-700 rounded-lg">
          <h3 className="text-xl font-semibold text-green-400 mb-4">Quick Initialize</h3>
          
          <div className="space-y-3">
            <button
              onClick={() => quickInitialize('https://twitch.tv/streamer')}
              disabled={isInitializing}
              className="w-full bg-green-600 text-white p-3 rounded hover:bg-green-700 disabled:opacity-50"
            >
              Twitch Stream
            </button>
            
            <button
              onClick={() => quickInitialize('https://youtube.com/watch?v=example')}
              disabled={isInitializing}
              className="w-full bg-red-600 text-white p-3 rounded hover:bg-red-700 disabled:opacity-50"
            >
              YouTube Stream
            </button>
            
            <button
              onClick={() => quickInitialize('https://kick.com/streamer')}
              disabled={isInitializing}
              className="w-full bg-purple-600 text-white p-3 rounded hover:bg-purple-700 disabled:opacity-50"
            >
              Kick Stream
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mt-4 p-4 bg-red-900 border border-red-700 rounded text-red-200">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-blue-900 border border-blue-700 rounded text-blue-200">
        <h4 className="font-semibold mb-2">Instructions:</h4>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>Enter your streaming platform URL (Twitch, YouTube, Kick, etc.)</li>
          <li>The game will create a unique session with WebSocket connection</li>
          <li>Viewers can boost players and drop items in real-time</li>
          <li>Stream URL can be updated during gameplay</li>
        </ul>
      </div>
    </div>
  );
}