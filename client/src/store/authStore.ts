import { create } from 'zustand'

// Define what shape our auth state looks like
interface AuthState {
  user: { id: string; email: string; name: string } | null
  token: string | null
  isLoggedIn: boolean
  login: (user: AuthState['user'], token: string) => void
  logout: () => void
}

// Create the store
const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoggedIn: false,

  login: (user, token) => {
    localStorage.setItem('token', token)  // save token to browser
    set({ user, token, isLoggedIn: true })
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isLoggedIn: false })
  },
}))

export default useAuthStore