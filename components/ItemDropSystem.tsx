import { useState, useEffect } from 'react';
import { ArenaGameService, GameState } from '@/lib/arenaGameService';

interface ItemDropSystemProps {
  gameService: ArenaGameService;
  gameState: GameState;
}

interface Item {
  id: string;
  name: string;
  description: string;
  cost: number;
  type: string;
  image: string;
}

export default function ItemDropSystem({ gameService, gameState }: ItemDropSystemProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedItem, setSelectedItem] = useState<string>('');
  const [targetPlayer, setTargetPlayer] = useState<string>('');
  const [isDropping, setIsDropping] = useState(false);
  const [dropHistory, setDropHistory] = useState<any[]>([]);

  useEffect(() => {
    loadItemsCatalog();
    
    // Listen for item drop events
    gameService.onImmediateItemDrop = (data) => {
      setDropHistory(prev => [data, ...prev.slice(0, 9)]); // Keep last 10 drops
    };
  }, [gameService]);

  const loadItemsCatalog = async () => {
    try {
      const result = await gameService.getItemsCatalog();
      if (result.success && result.data) {
        setItems(result.data.items || []);
      }
    } catch (error) {
      console.error('Failed to load items catalog:', error);
    }
  };

  const handleDropItem = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedItem || !targetPlayer) {
      alert('Please select an item and target player');
      return;
    }

    setIsDropping(true);

    try {
      const result = await gameService.dropImmediateItem(
        gameState.gameId,
        selectedItem,
        targetPlayer
      );
      
      if (result.success && result.data) {
        alert(`Item dropped successfully! ${result.data.itemName} sent to player`);
        setSelectedItem('');
        setTargetPlayer('');
      } else {
        alert(`Failed to drop item: ${result.error}`);
      }
    } catch (error) {
      alert('Failed to drop item');
    } finally {
      setIsDropping(false);
    }
  };

  const getPlayerName = (playerId: string) => {
    const player = gameState.evaGameDetails.players.find(p => p.id === playerId);
    return player?.name || 'Unknown Player';
  };

  const getItemName = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    return item?.name || 'Unknown Item';
  };

  return (
    <div className="max-w-6xl mx-auto mt-8 p-6 bg-gray-800 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-6">Item Drop System</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Item Drop Form */}
        <div className="p-6 bg-gray-700 rounded-lg">
          <h3 className="text-xl font-semibold text-blue-400 mb-4">Drop Item</h3>
          
          <form onSubmit={handleDropItem} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Select Item</label>
              <select
                value={selectedItem}
                onChange={(e) => setSelectedItem(e.target.value)}
                className="w-full p-3 bg-gray-600 text-white rounded border border-gray-500"
                required
              >
                <option value="">Choose an item</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (Cost: {item.cost})
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 mb-2">Target Player</label>
              <select
                value={targetPlayer}
                onChange={(e) => setTargetPlayer(e.target.value)}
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
            
            <button
              type="submit"
              disabled={isDropping || !selectedItem || !targetPlayer}
              className="w-full bg-emerald-600 text-white p-3 rounded hover:bg-emerald-700 disabled:opacity-50"
            >
              {isDropping ? 'Dropping...' : 'Drop Item'}
            </button>
          </form>
        </div>

        {/* Items Catalog */}
        <div className="p-6 bg-gray-700 rounded-lg">
          <h3 className="text-xl font-semibold text-green-400 mb-4">Items Catalog</h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <p className="text-gray-400 text-center py-4">Loading items...</p>
            ) : (
              items.map((item) => (
                <div key={item.id} className="p-3 bg-gray-600 rounded">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">{item.name}</span>
                    <span className="text-blue-400 font-bold">{item.cost} coins</span>
                  </div>
                  <p className="text-sm text-gray-300 mb-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">Type: {item.type}</span>
                    <span className="text-xs text-gray-400">ID: {item.id}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Drop History */}
        <div className="p-6 bg-gray-700 rounded-lg">
          <h3 className="text-xl font-semibold text-blue-400 mb-4">Drop History</h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {dropHistory.length === 0 ? (
              <p className="text-gray-400 text-center py-4">No drops yet</p>
            ) : (
              dropHistory.map((drop, index) => (
                <div key={index} className="p-3 bg-gray-600 rounded">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">{drop.itemName}</span>
                    <span className="text-red-400 font-bold">-{drop.cost}</span>
                  </div>
                  <div className="text-sm text-gray-300 space-y-1">
                    <p>Target: {getPlayerName(drop.targetPlayer)}</p>
                    <p>New Balance: {drop.newBalance.toLocaleString()}</p>
                  </div>
                  <div className="text-xs text-gray-400 mt-2">
                    {new Date(drop.timestamp).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}