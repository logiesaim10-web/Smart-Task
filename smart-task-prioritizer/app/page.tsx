'use client'

import { useEffect, useState } from 'react'
import { ScoredTask } from '@/lib/prioritize'

export default function Home() {
  const [tasks, setTasks] = useState<ScoredTask[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Handle OAuth callback - check for token or error in URL
    const urlParams = new URLSearchParams(window.location.search)
    const urlToken = urlParams.get('token')
    const urlError = urlParams.get('error')
    
    if (urlError) {
      setError(`Authentication failed: ${urlError}`)
      // Clean up URL
      window.history.replaceState({}, '', '/')
    }
    
    if (urlToken) {
      localStorage.setItem('todoist_token', urlToken)
      setIsAuthenticated(true)
      fetchTasks(urlToken)
      // Clean up URL
      window.history.replaceState({}, '', '/')
      return
    }
    
    // Check if user is authenticated
    const token = localStorage.getItem('todoist_token')
    setIsAuthenticated(!!token)
    
    if (token) {
      fetchTasks(token)
    }
  }, [])

  const handleAuth = () => {
    // Redirect to our OAuth endpoint
    window.location.href = '/api/auth/todoist/authorize'
  }

  const fetchTasks = async (token: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/tasks?token=${encodeURIComponent(token)}`)
      
      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('todoist_token')
          setIsAuthenticated(false)
          setError('Authentication expired. Please reconnect.')
          return
        }
        throw new Error('Failed to fetch tasks')
      }
      
      const data = await response.json()
      setTasks(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Error fetching tasks:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    const token = localStorage.getItem('todoist_token')
    if (token) {
      fetchTasks(token)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 5) return 'bg-green-100 text-green-800 border-green-300'
    if (score >= 3) return 'bg-yellow-100 text-yellow-800 border-yellow-300'
    if (score >= 1) return 'bg-orange-100 text-orange-800 border-orange-300'
    return 'bg-red-100 text-red-800 border-red-300'
  }

  const getPriorityBadge = (priority: number) => {
    const badges = {
      1: { label: 'Normal', color: 'bg-gray-200 text-gray-700' },
      2: { label: 'High', color: 'bg-blue-200 text-blue-700' },
      3: { label: 'Very High', color: 'bg-purple-200 text-purple-700' },
      4: { label: 'Urgent', color: 'bg-red-200 text-red-700' },
    }
    const badge = badges[priority as keyof typeof badges] || badges[1]
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${badge.color}`}>
        {badge.label}
      </span>
    )
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'No deadline'
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = date.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return `Overdue (${Math.abs(diffDays)} days)`
    if (diffDays === 0) return 'Due today'
    if (diffDays === 1) return 'Due tomorrow'
    return `Due in ${diffDays} days`
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-xl p-8 text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              🧠 Smart Task Prioritizer
            </h1>
            <p className="text-gray-600 mb-8">
              Connect your Todoist account to intelligently prioritize your tasks
            </p>
            <button
              onClick={handleAuth}
              className="bg-[#E44332] hover:bg-[#D63928] text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-md"
            >
              Connect with Todoist
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                🧠 Smart Task Prioritizer
              </h1>
              <p className="text-gray-600">
                Your tasks ranked by intelligent priority scoring
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex gap-2">
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                {loading ? 'Refreshing...' : '🔄 Refresh'}
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('todoist_token')
                  setIsAuthenticated(false)
                  setTasks([])
                }}
                className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Disconnect
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {loading && tasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              <p className="mt-4 text-gray-600">Loading your tasks...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">No tasks found. Try refreshing!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-2">
                        <h3 className="font-semibold text-gray-800 text-lg flex-1">
                          {task.content}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-bold border ${getScoreColor(
                            task.score
                          )}`}
                        >
                          {task.score.toFixed(2)}
                        </span>
                      </div>
                      {task.description && (
                        <p className="text-gray-600 text-sm mb-2">{task.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        {getPriorityBadge(task.priority)}
                        <span className="text-gray-500">
                          📅 {formatDate(task.due?.date)}
                        </span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500">
                          ⚡ Urgency: {(task.urgency * 100).toFixed(0)}%
                        </span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500">
                          💪 Effort: {(task.effort * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {tasks.length > 0 && (
          <div className="bg-white rounded-lg shadow-xl p-6 text-sm text-gray-600">
            <p className="font-semibold mb-2">📊 Priority Formula:</p>
            <p className="font-mono">
              Score = (Deadline Weight × Urgency) + (Importance Weight × Importance) - (Effort Weight × Effort)
            </p>
            <p className="mt-2">
              Default weights: Deadline (5), Importance (3), Effort (2)
            </p>
          </div>
        )}
      </div>
    </main>
  )
}

