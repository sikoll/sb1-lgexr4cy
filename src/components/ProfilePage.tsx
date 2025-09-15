import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, User, Save, Loader2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function ProfilePage() {
  const { user, profile, updateProfile } = useAuth()
  const navigate = useNavigate()
  
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [username, setUsername] = useState(profile?.username || '')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      const { error } = await updateProfile({
        full_name: fullName,
        username: username
      })

      if (error) {
        setError('更新失败，请重试')
      } else {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      }
    } catch (err) {
      setError('发生未知错误')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-100 via-teal-50 to-blue-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <motion.button
            onClick={() => navigate('/chat')}
            className="flex items-center gap-2 text-teal-700 hover:text-teal-800 transition-colors"
            whileHover={{ x: -5 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft size={20} />
            返回聊天
          </motion.button>
          <h1 className="text-3xl font-bold text-gray-800">个人设置</h1>
        </div>

        <div className="max-w-2xl mx-auto">
          <motion.div
            className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-xl border border-white/50 overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="p-8">
              {/* Avatar Section */}
              <div className="flex flex-col items-center mb-8">
                <motion.div
                  className="w-24 h-24 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4"
                  whileHover={{ scale: 1.05 }}
                >
                  {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : <User size={32} />}
                </motion.div>
                <h2 className="text-xl font-semibold text-gray-800">{profile?.full_name || '用户'}</h2>
                <p className="text-gray-600">{user?.email}</p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    姓名
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="profile-input"
                    placeholder="请输入您的姓名"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    用户名
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="profile-input"
                    placeholder="请输入用户名（可选）"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    邮箱
                  </label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    className="profile-input bg-gray-100 cursor-not-allowed"
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">邮箱地址无法修改</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    账户类型
                  </label>
                  <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      profile?.role === 'admin' 
                        ? 'bg-purple-100 text-purple-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {profile?.role === 'admin' ? '管理员' : '普通用户'}
                    </span>
                  </div>
                </div>

                {error && (
                  <motion.div
                    className="p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {error}
                  </motion.div>
                )}

                {success && (
                  <motion.div
                    className="p-3 bg-green-100 border border-green-300 text-green-700 rounded-lg text-sm"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    个人信息已更新
                  </motion.div>
                )}

                <motion.button
                  type="submit"
                  disabled={loading}
                  className="profile-submit-btn"
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={20} className="animate-spin" />
                      保存中...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save size={20} />
                      保存修改
                    </span>
                  )}
                </motion.button>
              </form>

              {/* Account Info */}
              <div className="mt-8 pt-8 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">账户信息</h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>注册时间</span>
                    <span>{profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '未知'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>最后更新</span>
                    <span>{profile?.updated_at ? new Date(profile.updated_at).toLocaleDateString() : '未知'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>账户状态</span>
                    <span className="text-green-600 font-medium">正常</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <style jsx>{`
        .profile-input {
          @apply w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl
                 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent
                 transition-all duration-200 placeholder-gray-400;
        }

        .profile-submit-btn {
          @apply w-full py-3 px-4 bg-gradient-to-r from-teal-600 to-cyan-600
                 text-white font-medium rounded-xl shadow-lg hover:shadow-xl
                 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed;
        }
      `}</style>
    </div>
  )
}