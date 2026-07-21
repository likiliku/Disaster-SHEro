import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { FinalModal } from "@/components/FinalModal";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { ScoreProvider } from "@/components/ScoreContext";

const queryClient = new QueryClient();

// Get the base path for routing - when served from /vr-learning/, use that as the base
const basePath = import.meta.env.MODE === 'production' ? '/vr-learning' : '/';

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ScoreProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <FinalModal />
        <BrowserRouter basename={basePath}>
          <Routes>
            <Route path="/" element={<Index />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ScoreProvider>
  </QueryClientProvider>
);

export default App;
