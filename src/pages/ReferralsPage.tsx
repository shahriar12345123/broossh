// Referrals page — share link, see stats

import { useState, useEffect } from "react";
import { useUser } from "@/contexts/UserContext";
import { getReferralCount, getReferralEarnings } from "@/lib/api";
import TokenDisplay from "@/components/TokenDisplay";
import { Users, Copy, Check, Share2, Percent } from "lucide-react";

const BOT_USERNAME = "balchansuna_bot"; // Telegram username without @


export default function ReferralsPage() {
  const { user } = useUser();
  const [count, setCount] = useState(0);
  const [earnings, setEarnings] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    getReferralCount(user.username).then(setCount);
    getReferralEarnings(user.id).then(setEarnings);
  }, [user]);

  const referralLink = `https://t.me/${BOT_USERNAME}?start=${user?.username}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleShare = () => {
    const text = `Join me on Haralaradasan and start mining tokens! 🪙`;
    const url = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="flex flex-col px-6 pt-6 pb-24 min-h-screen gradient-hero">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-xl text-foreground">Friends</h1>
        <TokenDisplay />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="gradient-card rounded-xl p-4 border border-border text-center">
          <Users className="w-6 h-6 text-primary mx-auto mb-2" />
          <p className="font-display font-bold text-2xl text-foreground">{count}</p>
          <p className="text-muted-foreground text-[10px]">FRIENDS INVITED</p>
        </div>
        <div className="gradient-card rounded-xl p-4 border border-border text-center">
          <Percent className="w-6 h-6 text-accent mx-auto mb-2" />
          <p className="font-display font-bold text-2xl text-foreground">
            {earnings.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </p>
          <p className="text-muted-foreground text-[10px]">HRT EARNED</p>
        </div>
      </div>

      {/* Commission info */}
      <div className="gradient-card rounded-xl p-4 border border-border mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Percent className="w-4 h-4 text-primary" />
          <span className="font-display font-bold text-sm text-foreground">3% Lifetime Commission</span>
        </div>
        <p className="text-muted-foreground text-xs leading-relaxed">
          Earn 3% of every token your friends mine or earn from tasks. Commission is credited automatically to your account forever!
        </p>
      </div>

      {/* Referral link */}
      <div className="gradient-card rounded-xl p-4 border border-border space-y-3">
        <p className="text-muted-foreground text-xs font-semibold">YOUR REFERRAL LINK</p>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-secondary rounded-lg px-3 py-2.5 text-xs text-foreground truncate font-mono">
            {referralLink}
          </div>
          <button
            onClick={handleCopy}
            className="p-2.5 rounded-lg bg-secondary hover:bg-secondary/80 transition-all"
          >
            {copied ? (
              <Check className="w-4 h-4 text-success" />
            ) : (
              <Copy className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        </div>

        <button
          onClick={handleShare}
          className="w-full py-3 rounded-xl font-display font-bold text-sm gradient-primary text-primary-foreground box-glow hover:opacity-90 transition-all flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          Invite Friends
        </button>
      </div>
    </div>
  );
}
