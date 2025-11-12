export interface Task {
  id: string;
  content: string;
  due?: { date: string; string?: string };
  priority: number; // 1–4 from Todoist (1 = normal, 4 = urgent)
  description?: string;
  project_id?: string;
  section_id?: string;
  order?: number;
  is_completed?: boolean;
}

export interface ScoredTask extends Task {
  score: number;
  urgency: number;
  importance: number;
  effort: number;
}

export interface PriorityWeights {
  deadlineWeight: number;
  importanceWeight: number;
  effortWeight: number;
}

const DEFAULT_WEIGHTS: PriorityWeights = {
  deadlineWeight: 5,
  importanceWeight: 3,
  effortWeight: 2,
};

/**
 * Calculate urgency based on deadline
 * Returns a value between 0 and 1, where 1 is most urgent (due today/overdue)
 */
export function calculateUrgency(task: Task): number {
  if (!task.due?.date) {
    return 0.1; // Low urgency for tasks without deadlines
  }

  const dueDate = new Date(task.due.date);
  const now = new Date();
  const diffTime = dueDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return 1.0; // Overdue - maximum urgency
  } else if (diffDays === 0) {
    return 0.9; // Due today
  } else if (diffDays === 1) {
    return 0.7; // Due tomorrow
  } else if (diffDays <= 3) {
    return 0.5; // Due in 2-3 days
  } else if (diffDays <= 7) {
    return 0.3; // Due in a week
  } else {
    return 0.1; // Due later
  }
}

/**
 * Convert Todoist priority (1-4) to importance score (0-1)
 * Todoist: 1 = normal, 2 = high, 3 = very high, 4 = urgent
 */
export function calculateImportance(task: Task): number {
  // Map Todoist priority to 0-1 scale
  return (task.priority - 1) / 3; // 1->0, 2->0.33, 3->0.67, 4->1.0
}

/**
 * Estimate effort based on task content length and description
 * This is a placeholder - in a real app, users could input this
 */
export function estimateEffort(task: Task): number {
  // Simple heuristic: longer tasks might take more effort
  const contentLength = task.content.length;
  const descLength = task.description?.length || 0;
  const totalLength = contentLength + descLength;

  if (totalLength < 20) return 0.2; // Quick task
  if (totalLength < 50) return 0.4; // Medium task
  if (totalLength < 100) return 0.6; // Longer task
  return 0.8; // Complex task
}

/**
 * Calculate priority score for a task
 * Formula: score = (deadline_weight * urgency) + (importance_weight * importance) - (effort_weight * effort)
 */
export function scoreTask(
  task: Task,
  weights: PriorityWeights = DEFAULT_WEIGHTS
): ScoredTask {
  const urgency = calculateUrgency(task);
  const importance = calculateImportance(task);
  const effort = estimateEffort(task);

  const score =
    weights.deadlineWeight * urgency +
    weights.importanceWeight * importance -
    weights.effortWeight * effort;

  return {
    ...task,
    score: Math.max(0, score), // Ensure score is non-negative
    urgency,
    importance,
    effort,
  };
}

/**
 * Sort tasks by priority score (highest first)
 */
export function sortTasksByPriority(tasks: Task[], weights?: PriorityWeights): ScoredTask[] {
  return tasks
    .map((task) => scoreTask(task, weights))
    .sort((a, b) => b.score - a.score);
}

