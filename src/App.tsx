import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { UserProvider, useUser } from "@/contexts/UserContext";
import ChannelGate from "@/components/ChannelGate";
import BottomNav from "@/components/BottomNav";
import MinePage from "@/pages/MinePage";
import TasksPage from "@/pages/TasksPage";
import ReferralsPage from "@/pages/ReferralsPage";
import WalletPage from "@/pages/WalletPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function AppContent() {
  const { loading } = useUser();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gradient-hero">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mining-pulse">
            <span className="font-display font-bold text-primary-foreground text-xl">H</span>
          </div>
          <p className="text-muted-foreground text-sm font-display">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <ChannelGate>
      <div className="max-w-md mx-auto relative">
        <Routes>
          <Route path="/" element={<MinePage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/referrals" element={<ReferralsPage />} />
          <Route path="/wallet" element={<WalletPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <BottomNav />
      </div>
    </ChannelGate>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <UserProvider>
          <AppContent />
        </UserProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
