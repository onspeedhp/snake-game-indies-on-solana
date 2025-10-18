import { useState } from 'react';
import { ArenaGameService, GameState } from '../lib/arenaGameService';
import WebSocketEventHandler from './WebSocketEventHandler';
import BoostSystem from './BoostSystem';
import ItemDropSystem from './ItemDropSystem';

interface ArenaGameDashboardProps {
  gameService: ArenaGameService;
  gameState: GameState;
  onBack: () => void;
}

export default function ArenaGameDashboard({ gameService, gameState, onBack }: ArenaGameDashboardProps) {
  const [activeTab, setActiveTab] = useState<'events' | 'boost' | 'items'>('events');

  const tabs = [
    { id: 'events', label: 'Events Monitor', icon: '📡' },
    { id: 'boost', label: 'Boost System', icon: '⚡' },
    { id: 'items', label: 'Item Drops', icon: '🎁' },
  ];

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-white">Arena Arcade Game</h1>
              <span className="ml-4 px-3 py-1 bg-blue-600 text-white text-sm rounded-full">
                {gameState.gameId}
              </span>
            </div>
            <button
              onClick={onBack}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Back to Snake Game
            </button>
          </div>
        </div>
      </div>

      {/* Game Status Bar */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-400">Game Status</p>
              <p className="text-lg font-semibold text-white capitalize">{gameState.status}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">Arena Active</p>
              <p className={`text-lg font-semibold ${gameState.arenaActive ? 'text-green-400' : 'text-red-400'}`}>
                {gameState.arenaActive ? 'Yes' : 'No'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">Players</p>
              <p className="text-lg font-semibold text-white">{gameState.evaGameDetails.players.length}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">Expires</p>
              <p className="text-lg font-semibold text-white">
                {new Date(gameState.expiresAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'events' && (
          <WebSocketEventHandler gameService={gameService} gameState={gameState} />
        )}
        
        {activeTab === 'boost' && (
          <BoostSystem gameService={gameService} gameState={gameState} />
        )}
        
        {activeTab === 'items' && (
          <ItemDropSystem gameService={gameService} gameState={gameState} />
        )}
      </div>
    </div>
  );
}
