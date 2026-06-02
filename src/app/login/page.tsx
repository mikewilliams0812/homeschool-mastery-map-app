'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PinInput } from '@/components/auth/PinInput'

function Logo() {
  return (
    <div className="flex flex-col items-center gap-3 mb-8">
      <div className="w-16 h-16 rounded-2xl bg-[#3D6B4F] flex items-center justify-center shadow-lg">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M6 16L12 22L26 8" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#3D3935]">Mastery Map</h1>
        <p className="text-sm text-[#8A827B] mt-1">Your family's learning journey</p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [pin, setPin] = useState('')
  const [familyName, setFamilyName] = useState('')
  const [state, setState] = useState('IN')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!username.trim()) { setError('Enter your username'); return }
    if (pin.length < 4) { setError('Enter your 4-digit PIN'); return }
    if (mode === 'register' && !familyName.trim()) { setError('Enter your family name'); return }

    setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const body = mode === 'login'
        ? { username, pin }
        : { username, pin, familyName, state }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong')
        return
      }

      localStorage.setItem('mm_session', JSON.stringify(data.session))

      if (mode === 'register') {
        router.push('/setup/children')
      } else {
        router.push('/map')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <Logo />

        <div className="bg-white rounded-2xl shadow-sm border border-[#E8DFD1] p-6">
          {/* Mode toggle */}
          <div className="flex rounded-xl bg-[#F5F1EB] p-1 mb-6">
            <button
              type="button"
              onClick={() => { setMode('login'); setError('') }}
              className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${
                mode === 'login'
                  ? 'bg-white text-[#3D3935] shadow-sm'
                  : 'text-[#8A827B] hover:text-[#3D3935]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError('') }}
              className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${
                mode === 'register'
                  ? 'bg-white text-[#3D3935] shadow-sm'
                  : 'text-[#8A827B] hover:text-[#3D3935]'
              }`}
            >
              New Family
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'register' && (
              <div className="space-y-1.5">
                <Label htmlFor="familyName" className="text-sm text-[#3D3935] font-medium">
                  Family name
                </Label>
                <Input
                  id="familyName"
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  placeholder="The Williams Family"
                  className="border-[#E8DFD1] focus:border-[#3D6B4F]"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-sm text-[#3D3935] font-medium">
                Username
              </Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. williams2024"
                autoCapitalize="none"
                autoCorrect="off"
                className="border-[#E8DFD1] focus:border-[#3D6B4F]"
              />
            </div>

            {mode === 'register' && (
              <div className="space-y-1.5">
                <Label className="text-sm text-[#3D3935] font-medium">State</Label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[#E8DFD1] bg-white px-3 text-sm text-[#3D3935] focus:outline-none focus:border-[#3D6B4F]"
                >
                  <option value="IN">Indiana</option>
                  <option value="OH">Ohio</option>
                  <option value="KY">Kentucky</option>
                  <option value="IL">Illinois</option>
                  <option value="MI">Michigan</option>
                </select>
              </div>
            )}

            <div className="space-y-3">
              <Label className="text-sm text-[#3D3935] font-medium block text-center">
                4-digit PIN
              </Label>
              <PinInput value={pin} onChange={setPin} />
            </div>

            {error && (
              <div className="bg-[#F9EDEA] border border-[#E8C5BF] rounded-lg px-3 py-2">
                <p className="text-sm text-[#8B4A3A]">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#3D6B4F] hover:bg-[#2E5440] text-white rounded-xl h-11 font-semibold"
            >
              {loading
                ? mode === 'login' ? 'Signing in…' : 'Creating account…'
                : mode === 'login' ? 'Sign In' : 'Create Family'}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-[#8A827B] mt-6">
          Your family's data stays private and secure.
        </p>
      </div>
    </main>
  )
}
