// Bottom navigation for the 4 main tabs

import { useLocation, useNavigate } from "react-router-dom";
import { Pickaxe, ListChecks, Users, Wallet } from "lucide-react";

const tabs = [
  { path: "/", icon: Pickaxe, label: "Mine" },
  { path: "/tasks", icon: ListChecks, label: "Tasks" },
  { path: "/referrals", icon: Users, label: "Friends" },
  { path: "/wallet", icon: Wallet, label: "Wallet" },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md">
      <div className="flex items-center justify-around max-w-md mx-auto py-2">
        {tabs.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-lg transition-all ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-glow" : ""}`} />
              <span className="text-[10px] font-medium font-display">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
