import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import { sortTasksByPriority, Task } from '@/lib/prioritize'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const token = searchParams.get('token')

  if (!token) {
    return NextResponse.json(
      { error: 'No access token provided' },
      { status: 401 }
    )
  }

  try {
    // Fetch tasks from Todoist API
    const response = await axios.get('https://api.todoist.com/rest/v2/tasks', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        // Only fetch active (non-completed) tasks
      },
    })

    const tasks: Task[] = response.data.filter((task: any) => !task.is_completed)

    // Score and sort tasks by priority
    const scoredTasks = sortTasksByPriority(tasks)

    return NextResponse.json(scoredTasks)
  } catch (err) {
    console.error('Error fetching tasks:', err)
    
    if (axios.isAxiosError(err)) {
      if (err.response?.status === 401) {
        return NextResponse.json(
          { error: 'Invalid or expired access token' },
          { status: 401 }
        )
      }
      
      return NextResponse.json(
        { error: err.response?.data || 'Failed to fetch tasks' },
        { status: err.response?.status || 500 }
      )
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}

