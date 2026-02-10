// Tasks page — complete tasks to earn tokens

import { useState, useEffect } from "react";
import { useUser } from "@/contexts/UserContext";
import { getActiveTasks, getUserCompletedTasks, completeTask } from "@/lib/api";
import TokenDisplay from "@/components/TokenDisplay";
import { CheckCircle2, ExternalLink, Gift } from "lucide-react";

export default function TasksPage() {
  const { user, refreshUser } = useUser();
  const [tasks, setTasks] = useState<any[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([getActiveTasks(), getUserCompletedTasks(user.id)]).then(
      ([t, c]) => {
        setTasks(t);
        setCompletedIds(c);
      }
    );
  }, [user]);

  const handleComplete = async (taskId: string, reward: number) => {
    if (!user) return;
    setLoading(taskId);
    try {
      await completeTask(user.id, taskId, reward);
      setCompletedIds((prev) => [...prev, taskId]);
      await refreshUser();
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex flex-col px-6 pt-6 pb-24 min-h-screen gradient-hero">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-xl text-foreground">Tasks</h1>
        <TokenDisplay />
      </div>

      <p className="text-muted-foreground text-sm mb-4">
        Complete tasks to earn Haralaradasan Tokens
      </p>

      {tasks.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <Gift className="w-12 h-12 text-muted-foreground mx-auto" />
            <p className="text-muted-foreground text-sm">No tasks available right now</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const done = completedIds.includes(task.id);
            return (
              <div
                key={task.id}
                className={`gradient-card rounded-xl p-4 border transition-all ${
                  done ? "border-success/30" : "border-border"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground text-sm truncate">
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-muted-foreground text-xs mt-1 line-clamp-2">
                        {task.description}
                      </p>
                    )}
                    <div className="flex items-center gap-1 mt-2">
                      <Gift className="w-3 h-3 text-primary" />
                      <span className="text-primary text-xs font-display font-bold">
                        +{task.reward} HRT
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    {done ? (
                      <div className="flex items-center gap-1 text-success">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          if (task.url) window.open(task.url, "_blank");
                          handleComplete(task.id, task.reward);
                        }}
                        disabled={loading === task.id}
                        className="px-4 py-2 rounded-lg text-xs font-semibold gradient-primary text-primary-foreground hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-1"
                      >
                        {task.url && <ExternalLink className="w-3 h-3" />}
                        {loading === task.id ? "..." : "Do Task"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
