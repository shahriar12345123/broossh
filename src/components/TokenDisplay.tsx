// Shows the user's token balance with a glowing coin effect

import { useUser } from "@/contexts/UserContext";
import { Coins } from "lucide-react";

export default function TokenDisplay() {
  const { user } = useUser();

  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary/60 border border-border">
      <Coins className="w-5 h-5 text-primary" />
      <span className="font-display font-bold text-foreground text-sm">
        {Number(user?.tokens || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </span>
      <span className="text-muted-foreground text-xs">HRT</span>
    </div>
  );
}
