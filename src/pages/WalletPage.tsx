// Wallet page — shows balance and basic info

import { useUser } from "@/contexts/UserContext";
import TokenDisplay from "@/components/TokenDisplay";
import { Wallet, Coins, Pickaxe, Users } from "lucide-react";

export default function WalletPage() {
  const { user } = useUser();

  return (
    <div className="flex flex-col px-6 pt-6 pb-24 min-h-screen gradient-hero">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-xl text-foreground">Wallet</h1>
        <TokenDisplay />
      </div>

      {/* Balance card */}
      <div className="gradient-card rounded-2xl p-6 border border-border box-glow mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
            <Coins className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Total Balance</p>
            <p className="font-display font-bold text-3xl text-foreground text-glow">
              {Number(user?.tokens || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
        <p className="text-primary text-xs font-display font-semibold">
          Haralaradasan Tokens (HRT)
        </p>
      </div>

      {/* Info */}
      <div className="space-y-3">
        <div className="gradient-card rounded-xl p-4 border border-border flex items-center gap-3">
          <Pickaxe className="w-5 h-5 text-primary flex-shrink-0" />
          <div>
            <p className="text-foreground text-sm font-semibold">Mining</p>
            <p className="text-muted-foreground text-xs">Earn 10 HRT every 24 hours</p>
          </div>
        </div>

        <div className="gradient-card rounded-xl p-4 border border-border flex items-center gap-3">
          <Users className="w-5 h-5 text-accent flex-shrink-0" />
          <div>
            <p className="text-foreground text-sm font-semibold">Referrals</p>
            <p className="text-muted-foreground text-xs">3% lifetime commission on friends</p>
          </div>
        </div>

        <div className="gradient-card rounded-xl p-4 border border-border flex items-center gap-3">
          <Wallet className="w-5 h-5 text-success flex-shrink-0" />
          <div>
            <p className="text-foreground text-sm font-semibold">Username</p>
            <p className="text-muted-foreground text-xs">@{user?.username}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
