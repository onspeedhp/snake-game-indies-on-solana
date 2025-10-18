import React, { useState } from 'react'
import { VorldAuthService } from '../lib/auth/VorldAuthService'
import { EmailLoginProps } from '../types'

export default function EmailLogin({ onLoginSuccess }: EmailLoginProps) {
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [otp, setOtp] = useState<string>('')
  const [showOtp, setShowOtp] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(false)

  const authService = new VorldAuthService()

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    console.log('🎮 EmailLogin: Starting login process')
    console.log('📧 Email:', email)

    try {
      // Password will be automatically hashed with SHA-256 in authService
      const result = await authService.loginWithEmail(email, password)

      console.log('📋 Login result:', result)

      if (result.success) {
        console.log('✅ Login successful!')
        if (result.data.requiresOTP) {
          console.log('🔐 OTP required, showing OTP form')
          setShowOtp(true)
        } else {
          console.log('🎉 Login complete, calling success callback')
          // Login successful, call the callback
          if (onLoginSuccess) {
            onLoginSuccess()
          }
        }
      } else {
        console.log('❌ Login failed:', result.error)
        alert(result.error)
      }
    } catch (error) {
      console.log('💥 Login exception:', error)
      alert('Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpVerification = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    console.log('🔐 EmailLogin: Starting OTP verification')
    console.log('📧 Email:', email, 'OTP:', otp)

    try {
      const result = await authService.verifyOTP(email, otp)

      console.log('📋 OTP verification result:', result)

      if (result.success) {
        console.log('✅ OTP verification successful!')
        // OTP verification successful, call the callback
        if (onLoginSuccess) {
          onLoginSuccess()
        }
      } else {
        console.log('❌ OTP verification failed:', result.error)
        alert(result.error)
      }
    } catch (error) {
      console.log('💥 OTP verification exception:', error)
      alert('OTP verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='max-w-md mx-auto mt-8 p-6 bg-gray-800'>
      {!showOtp ? (
        <form onSubmit={handleLogin}>
          <h2 className='text-2xl font-bold text-white mb-6'>Login</h2>
          <div className='mb-4'>
            <label className='block text-gray-300 mb-2'>Email</label>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full p-3 bg-gray-700 text-white rounded border border-gray-600'
              required
            />
          </div>
          <div className='mb-6'>
            <label className='block text-gray-300 mb-2'>Password</label>
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className='w-full p-3 bg-gray-700 text-white rounded border border-gray-600'
              required
            />
          </div>
          <button
            type='submit'
            disabled={loading}
            className='w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700 disabled:opacity-50'>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleOtpVerification}>
          <h2 className='text-2xl font-bold text-white mb-6'>Verify OTP</h2>
          <p className='text-gray-300 mb-4'>
            Enter the 6-digit code sent to your email
          </p>
          <div className='mb-6'>
            <input
              type='text'
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className='w-full p-3 bg-gray-700 text-white rounded border border-gray-600 text-center text-2xl tracking-widest'
              placeholder='000000'
              maxLength={6}
              required
            />
          </div>
          <button
            type='submit'
            disabled={loading}
            className='w-full bg-green-600 text-white p-3 rounded hover:bg-green-700 disabled:opacity-50'>
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>
      )}
    </div>
  )
}
