import { useState } from 'react'
import { VorldAuthService } from '../lib/auth/VorldAuthService'

export default function AuthDebug() {
  const [token, setToken] = useState('')
  const authService = new VorldAuthService()

  const handleSetToken = () => {
    if (token.trim()) {
      authService.setTokenForTesting(token.trim())
      authService.debugAuthStatus()
    }
  }

  const handleCheckStatus = () => {
    authService.debugAuthStatus()
  }

  const handleClearToken = () => {
    authService.clearAuthToken()
    authService.debugAuthStatus()
  }

  const handleTestProfile = async () => {
    try {
      console.log('🧪 Testing profile request...')
      const result = await authService.getProfile()
      console.log('📊 Profile result:', result)
    } catch (error) {
      console.error('❌ Profile test failed:', error)
    }
  }

  return (
    <div className="max-w-2xl mx-auto mt-8 p-6 bg-gray-800 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-6">Auth Debug Panel</h2>
      
      <div className="space-y-4">
        <div className="p-4 bg-gray-700 rounded">
          <h3 className="font-semibold text-white mb-2">Token Management</h3>
          <div className="space-y-2">
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter token for testing"
              className="w-full p-2 bg-gray-600 text-white rounded border border-gray-500"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSetToken}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Set Test Token
              </button>
              <button
                onClick={handleCheckStatus}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Check Status
              </button>
              <button
                onClick={handleClearToken}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Clear Token
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 bg-gray-700 rounded">
          <h3 className="font-semibold text-white mb-2">API Testing</h3>
          <button
            onClick={handleTestProfile}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            Test Profile Request
          </button>
        </div>

        <div className="p-4 bg-gray-700 rounded">
          <h3 className="font-semibold text-white mb-2">Instructions</h3>
          <p className="text-gray-300 text-sm">
            1. Check browser console for detailed logs<br/>
            2. Use "Set Test Token" to manually set a token<br/>
            3. Use "Test Profile Request" to test API calls<br/>
            4. All actions will log detailed information to console
          </p>
        </div>
      </div>
    </div>
  )
}
