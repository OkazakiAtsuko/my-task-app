import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Auth() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

 const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault()
  setLoading(true)
  
  // 13行目付近：signInWithPassword を使ってログインを行う
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  
  if (error) {
    alert(error.message) // ここで「Invalid login credentials」などが出る場合はパスワード間違い
  }
  setLoading(false)
}

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // 新規登録処理
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })
    if (error) alert('確認メールを送信しました（ローカル環境ではコンソールを確認してください）')
    if (error) console.log(error)
    setLoading(false)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-slate-200">
        <h2 className="text-2xl font-bold text-center mb-6 text-slate-800">Task Manager ログイン</h2>
        <form className="space-y-4">
          <input
            className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            type="email"
            placeholder="メールアドレス"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            type="password"
            placeholder="パスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="flex gap-2">
            <button
              onClick={handleLogin}
              disabled={loading}
              className="flex-1 bg-blue-500 text-white p-3 rounded-xl hover:bg-blue-600 transition-colors"
            >
              ログイン
            </button>
            <button
              onClick={handleSignUp}
              disabled={loading}
              className="flex-1 bg-slate-200 text-slate-700 p-3 rounded-xl hover:bg-slate-300 transition-colors"
            >
              新規登録
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}