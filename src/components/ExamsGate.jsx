import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { isExamsUnlocked, unlockExams } from '../lib/examsGate'

export default function ExamsGate() {
  const [unlocked, setUnlocked] = useState(() => isExamsUnlocked())
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const onLock = () => {
      setUnlocked(false)
      setPassword('')
      setError('')
    }
    window.addEventListener('hsk1-exams-lock', onLock)
    return () => window.removeEventListener('hsk1-exams-lock', onLock)
  }, [])

  if (unlocked) {
    return <Outlet />
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (unlockExams(password)) {
      setError('')
      setUnlocked(true)
      return
    }
    setError('Sai mật khẩu')
  }

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
          <Lock size={20} />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Luyện đề bị khóa</h2>
        <p className="mt-1 text-sm text-slate-500">Nhập mật khẩu để mở phần đề thi HSK 1.</p>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Mật khẩu
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (error) setError('')
            }}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            placeholder="••••••••"
            autoFocus
          />
        </label>

        {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}

        <button
          type="submit"
          className="mt-4 w-full rounded-full bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Mở khóa
        </button>
      </form>
    </div>
  )
}
