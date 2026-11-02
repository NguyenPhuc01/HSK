const STORAGE_KEY = 'hsk1-exams-unlocked'

/** Đổi mật khẩu trong file `.env`: VITE_EXAMS_PASSWORD=... */
export function getExamsPassword() {
  return String(import.meta.env.VITE_EXAMS_PASSWORD || 'hsk1de').trim()
}

export function isExamsUnlocked() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function unlockExams(password) {
  if (password.trim() !== getExamsPassword()) return false
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
    // Dọn bản cũ (localStorage) nếu từng mở khóa lâu dài
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
  return true
}

export function lockExams() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('hsk1-exams-lock'))
  }
}
