// Mining page — start mining, see countdown, claim tokens

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@/contexts/UserContext";
import { getActiveMining, startMining, claimMining } from "@/lib/api";
import TokenDisplay from "@/components/TokenDisplay";
import { Pickaxe, Zap, Clock } from "lucide-react";

function formatTime(ms: number) {
  if (ms <= 0) return "00:00:00";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function MinePage() {
  const { user, refreshUser } = useUser();
  const [mining, setMining] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchMining = useCallback(async () => {
    if (!user) return;
    const session = await getActiveMining(user.id);
    setMining(session);
  }, [user]);

  useEffect(() => {
    fetchMining();
  }, [fetchMining]);

  useEffect(() => {
    if (!mining) return;
    const update = () => {
      const remaining = new Date(mining.ends_at).getTime() - Date.now();
      setTimeLeft(Math.max(0, remaining));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [mining]);

  const isComplete = mining && timeLeft <= 0;
  const isMining = mining && timeLeft > 0;

  const handleStart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const session = await startMining(user.id);
      setMining(session);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!user || !mining) return;
    setLoading(true);
    try {
      await claimMining(user.id, mining.id, mining.tokens_earned);
      setMining(null);
      await refreshUser();
    } finally {
      setLoading(false);
    }
  };

  const progress = mining
    ? Math.min(100, ((Date.now() - new Date(mining.started_at).getTime()) / (24 * 60 * 60 * 1000)) * 100)
    : 0;

  return (
    <div className="flex flex-col items-center px-6 pt-6 pb-24 min-h-screen gradient-hero">
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-8">
        <div>
          <p className="text-muted-foreground text-xs">Welcome back,</p>
          <h2 className="font-display font-bold text-foreground text-sm">
            {user?.display_name || user?.username}
          </h2>
        </div>
        <TokenDisplay />
      </div>

      {/* Mining Circle */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-xs">
        <div
          className={`relative w-48 h-48 rounded-full flex items-center justify-center border-2 ${
            isMining
              ? "border-primary mining-pulse gradient-card"
              : isComplete
              ? "border-success box-glow-accent gradient-card"
              : "border-border gradient-card"
          }`}
        >
          <div className="text-center">
            {isMining ? (
              <>
                <Clock className="w-8 h-8 text-primary mx-auto mb-2" />
                <span className="font-display text-2xl font-bold text-foreground text-glow">
                  {formatTime(timeLeft)}
                </span>
                <p className="text-muted-foreground text-[10px] mt-1">MINING IN PROGRESS</p>
              </>
            ) : isComplete ? (
              <>
                <Zap className="w-8 h-8 text-accent mx-auto mb-2" />
                <span className="font-display text-2xl font-bold text-foreground">
                  +{mining.tokens_earned}
                </span>
                <p className="text-accent text-[10px] mt-1 font-semibold">READY TO CLAIM</p>
              </>
            ) : (
              <>
                <Pickaxe className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <span className="font-display text-lg font-bold text-muted-foreground">IDLE</span>
                <p className="text-muted-foreground text-[10px] mt-1">TAP TO START</p>
              </>
            )}
          </div>
        </div>

        {/* Progress bar */}
        {isMining && (
          <div className="w-full mt-6">
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full gradient-primary transition-all duration-1000"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-muted-foreground text-[10px]">0h</span>
              <span className="text-muted-foreground text-[10px]">24h</span>
            </div>
          </div>
        )}

        {/* Info cards */}
        <div className="grid grid-cols-2 gap-3 w-full mt-6">
          <div className="gradient-card rounded-xl p-3 border border-border text-center">
            <p className="text-muted-foreground text-[10px]">Reward</p>
            <p className="font-display font-bold text-foreground text-sm">10 HRT</p>
          </div>
          <div className="gradient-card rounded-xl p-3 border border-border text-center">
            <p className="text-muted-foreground text-[10px]">Cycle</p>
            <p className="font-display font-bold text-foreground text-sm">24 Hours</p>
          </div>
        </div>
      </div>

      {/* Action button */}
      <div className="w-full max-w-xs mt-6">
        {isComplete ? (
          <button
            onClick={handleClaim}
            disabled={loading}
            className="w-full py-4 rounded-xl font-display font-bold text-sm bg-accent text-accent-foreground box-glow-accent hover:opacity-90 transition-all disabled:opacity-50"
          >
            {loading ? "Claiming..." : "Claim Tokens"}
          </button>
        ) : isMining ? (
          <button
            disabled
            className="w-full py-4 rounded-xl font-display font-bold text-sm bg-secondary text-muted-foreground cursor-not-allowed"
          >
            Mining in Progress...
          </button>
        ) : (
          <button
            onClick={handleStart}
            disabled={loading}
            className="w-full py-4 rounded-xl font-display font-bold text-sm gradient-primary text-primary-foreground box-glow hover:opacity-90 transition-all disabled:opacity-50"
          >
            {loading ? "Starting..." : "Start Mining"}
          </button>
        )}
      </div>
    </div>
  );
}
