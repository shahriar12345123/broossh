// Channel gate — user must join https://t.me/haralaradasan before accessing the app

import { useUser } from "@/contexts/UserContext";
import { setUserChannelJoined } from "@/lib/api";
import { openTelegramLink } from "@/lib/telegram";
import { ExternalLink, ShieldCheck } from "lucide-react";

const CHANNEL_URL = "https://t.me/haralaradasan";

export default function ChannelGate({ children }: { children: React.ReactNode }) {
  const { user, refreshUser } = useUser();

  if (!user) return null;
  if (user.joined_channel) return <>{children}</>;

  const handleJoin = () => {
    openTelegramLink(CHANNEL_URL);
  };

  const handleVerify = async () => {
    await setUserChannelJoined(user.id);
    await refreshUser();
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6 gradient-hero">
      <div className="max-w-sm w-full text-center space-y-8">
        <div className="float-animation">
          <div className="w-24 h-24 mx-auto rounded-2xl gradient-primary flex items-center justify-center box-glow">
            <ShieldCheck className="w-12 h-12 text-primary-foreground" />
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-display font-bold text-foreground text-glow">
            Join Our Channel
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            You must join our Telegram channel before accessing the mining app.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleJoin}
            className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm gradient-primary text-primary-foreground box-glow hover:opacity-90 transition-all flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Join @haralaradasan
          </button>

          <button
            onClick={handleVerify}
            className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-all"
          >
            I've Joined — Continue
          </button>
        </div>
      </div>
    </div>
  );
}
