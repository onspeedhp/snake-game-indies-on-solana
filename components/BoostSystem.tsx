import { useState, useEffect } from 'react';
import { ArenaGameService, GameState, GamePlayer } from '@/lib/arenaGameService';

interface BoostSystemProps {
  gameService: ArenaGameService;
  gameState: GameState;
}

export default function BoostSystem({ gameService, gameState }: BoostSystemProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<string>('');
  const [boostAmount, setBoostAmount] = useState<number>(50);
  const [boosterUsername, setBoosterUsername] = useState<string>('');
  const [isBoosting, setIsBoosting] = useState(false);
  const [boostHistory, setBoostHistory] = useState<any[]>([]);

  useEffect(() => {
    // Listen for boost events
    gameService.onPlayerBoostActivated = (data) => {
      setBoostHistory(prev => [data, ...prev.slice(0, 9)]); // Keep last 10 boosts
    };
  }, [gameService]);

  const handleBoostPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPlayer || !boosterUsername.trim()) {
      alert('Please select a player and enter booster username');
      return;
    }

    setIsBoosting(true);

    try {
      const result = await gameService.boostPlayer(
        gameState.gameId,
        selectedPlayer,
        boostAmount,
        boosterUsername
      );
      
      if (result.success && result.data) {
        alert(`Boost applied successfully! ${result.data.playerName} gained +${result.data.currentCyclePoints} points`);
        setBoosterUsername('');
      } else {
        alert(`Failed to boost player: ${result.error}`);
      }
    } catch (error) {
      alert('Failed to boost player');
    } finally {
      setIsBoosting(false);
    }
  };

  const getPlayerName = (playerId: string) => {
    const player = gameState.evaGameDetails.players.find(p => p.id === playerId);
    return player?.name || 'Unknown Player';
  };

  return (
    <div className="max-w-4xl mx-auto mt-8 p-6 bg-gray-800 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-6">Player Boost System</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Boost Form */}
        <div className="p-6 bg-gray-700 rounded-lg">
          <h3 className="text-xl font-semibold text-blue-400 mb-4">Boost Player</h3>
          
          <form onSubmit={handleBoostPlayer} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Select Player</label>
              <select
                value={selectedPlayer}
                onChange={(e) => setSelectedPlayer(e.target.value)}
                className="w-full p-3 bg-gray-600 text-white rounded border border-gray-500"
                required
              >
                <option value="">Choose a player</option>
                {gameState.evaGameDetails.players.map((player) => (
                  <option key={player.id} value={player.id}>
                    {player.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Boost Amount</label>
              <select
                value={boostAmount}
                onChange={(e) => setBoostAmount(Number(e.target.value))}
                className="w-full p-3 bg-gray-600 text-white rounded border border-gray-500"
              >
                <option value={25}>25 Points (25 Coins)</option>
                <option value={50}>50 Points (50 Coins)</option>
                <option value={100}>100 Points (100 Coins)</option>
                <option value={200}>200 Points (200 Coins)</option>
                <option value={500}>500 Points (500 Coins)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Booster Username</label>
              <input
                type="text"
                value={boosterUsername}
                onChange={(e) => setBoosterUsername(e.target.value)}
                className="w-full p-3 bg-gray-600 text-white rounded border border-gray-500"
                placeholder="Enter your username"
                required
              />
            </div>
            
            <button
              type="submit"
              disabled={isBoosting || !selectedPlayer}
              className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isBoosting ? 'Boosting...' : `Boost Player (+${boostAmount} points)`}
            </button>
          </form>
        </div>

        {/* Boost History */}
        <div className="p-6 bg-gray-700 rounded-lg">
          <h3 className="text-xl font-semibold text-green-400 mb-4">Recent Boosts</h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {boostHistory.length === 0 ? (
              <p className="text-gray-400 text-center py-4">No boosts yet</p>
            ) : (
              boostHistory.map((boost, index) => (
                <div key={index} className="p-3 bg-gray-600 rounded">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">{boost.playerName}</span>
                    <span className="text-green-400 font-bold">+{boost.boostAmount}</span>
                  </div>
                  <div className="text-sm text-gray-300 space-y-1">
                    <p>Booster: {boost.boosterUsername}</p>
                    <p>Total Points: {boost.playerTotalPoints}</p>
                    <p>Coins Spent: {boost.arenaCoinsSpent}</p>
                    <p>New Balance: {boost.newArenaCoinsBalance.toLocaleString()}</p>
                  </div>
                  <div className="text-xs text-gray-400 mt-2">
                    {new Date(boost.timestamp).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Players List */}
      <div className="mt-6 p-6 bg-gray-700 rounded-lg">
        <h3 className="text-xl font-semibold text-blue-400 mb-4">Current Players</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {gameState.evaGameDetails.players.map((player) => (
            <div key={player.id} className="p-4 bg-gray-600 rounded">
              <h4 className="text-white font-semibold mb-2">{player.name}</h4>
              <div className="text-sm text-gray-300 space-y-1">
                <p>ID: <span className="font-mono text-xs">{player.id}</span></p>
                <p>Joined: {new Date(player.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}