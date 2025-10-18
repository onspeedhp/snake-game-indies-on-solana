import { useState, useEffect } from 'react'
import { VorldAuthService } from '../lib/auth/VorldAuthService'

interface UserProfile {
  id: string
  email: string
  username: string
  verified: boolean
  authMethods: string[]
  totalConnectedAccounts: number
  states: {
    developer: string
    gameDeveloper: string
  }
}

interface UserProfileProps {
  onLogout: () => void
}

export default function UserProfile({ onLogout }: UserProfileProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const authService = new VorldAuthService()

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      console.log('🔄 Loading user profile...')
      const result = await authService.getProfile()

      if (result.success) {
        console.log('✅ Profile loaded successfully:', result.data)
        // Handle nested data structure: result.data.data.profile
        const profileData = result.data.data?.profile || result.data.profile
        if (profileData) {
          setProfile(profileData)
          setError(null)
        } else {
          console.error('❌ No profile data found in response')
          setError('No profile data found')
        }
      } else {
        console.error('❌ Failed to load profile:', result.error)
        setError(result.error || 'Failed to load profile')
      }
    } catch (error) {
      console.error('❌ Profile loading failed:', error)
      setError('Profile loading failed')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      console.log('🚪 Logging out...')
      await authService.logout()
      onLogout()
    } catch (error) {
      console.error('❌ Logout failed:', error)
      // Force logout even if API call fails
      onLogout()
    }
  }

  if (loading) {
    return (
      <div className='max-w-2xl mx-auto mt-8 p-6 bg-gray-800 rounded-lg'>
        <div className='animate-pulse'>
          <div className='h-8 bg-gray-700 rounded mb-4'></div>
          <div className='h-4 bg-gray-700 rounded mb-2'></div>
          <div className='h-4 bg-gray-700 rounded mb-2'></div>
          <div className='h-4 bg-gray-700 rounded'></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className='max-w-2xl mx-auto mt-8 p-6 bg-gray-800 rounded-lg'>
        <div className='text-center'>
          <p className='text-red-400 mb-4'>{error}</p>
          <button
            onClick={loadProfile}
            className='px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'>
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className='max-w-2xl mx-auto mt-8 p-6 bg-gray-800 rounded-lg'>
        <p className='text-red-400'>Failed to load profile</p>
      </div>
    )
  }

  return (
    <div className='max-w-2xl mx-auto mt-8 p-6 bg-gray-800 rounded-lg'>
      <div className='flex justify-between items-center mb-6'>
        <h2 className='text-2xl font-bold text-white'>User Profile</h2>
        <button
          onClick={handleLogout}
          className='px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700'>
          Logout
        </button>
      </div>

      <div className='space-y-4'>
        <div className='p-4 bg-gray-700 rounded'>
          <h3 className='font-semibold text-white mb-2'>Basic Information</h3>
          <p className='text-gray-300'>Username: {profile.username}</p>
          <p className='text-gray-300'>
            Email: {profile.email || 'Not provided'}
          </p>
          <p className='text-gray-300'>
            Verified: {profile.verified ? 'Yes' : 'No'}
          </p>
        </div>

        <div className='p-4 bg-gray-700 rounded'>
          <h3 className='font-semibold text-white mb-2'>Connected Accounts</h3>
          <p className='text-gray-300'>
            Total Accounts: {profile.totalConnectedAccounts}
          </p>
          <div className='flex flex-wrap gap-2 mt-2'>
            {profile.authMethods.map((method) => (
              <span
                key={method}
                className='px-3 py-1 bg-blue-600 text-white rounded-full text-sm'>
                {method.toUpperCase()}
              </span>
            ))}
          </div>
        </div>

        <div className='p-4 bg-gray-700 rounded'>
          <h3 className='font-semibold text-white mb-2'>Account Status</h3>
          <p className='text-gray-300'>
            Developer:{' '}
            {profile.states.developer === 'enabled' ? 'Enabled' : 'Disabled'}
          </p>
          <p className='text-gray-300'>
            Game Developer:{' '}
            {profile.states.gameDeveloper === 'enabled'
              ? 'Enabled'
              : 'Disabled'}
          </p>
        </div>
      </div>
    </div>
  )
}
