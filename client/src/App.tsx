import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useMutation } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import Home from "@/pages/Home";
import Markets from "@/pages/Markets";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { InsertBet, InsertFavorite } from "@shared/schema";

function AppContent() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const { toast } = useToast();

  // Load wallet from localStorage
  useEffect(() => {
    const savedWallet = localStorage.getItem("walletAddress");
    if (savedWallet) {
      setWalletAddress(savedWallet);
    }
  }, []);

  const connectWallet = async () => {
    // Simulate wallet connection (MetaMask)
    try {
      // In a real app, this would be: await window.ethereum.request({ method: 'eth_requestAccounts' })
      const mockAddress = `0x${Math.random().toString(16).substring(2, 10)}${Math.random().toString(16).substring(2, 10)}${Math.random().toString(16).substring(2, 10)}${Math.random().toString(16).substring(2, 10)}`;
      setWalletAddress(mockAddress);
      localStorage.setItem("walletAddress", mockAddress);
      
      toast({
        title: "Wallet Connected",
        description: "Your wallet has been connected successfully",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Failed to connect wallet. Please try again.",
        variant: "destructive",
      });
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    localStorage.removeItem("walletAddress");
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected",
    });
  };

  // Place bet mutation
  const placeBetMutation = useMutation({
    mutationFn: async (betData: InsertBet) => {
      return await apiRequest("POST", "/api/bets", betData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/markets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Bet Placed Successfully",
        description: "Your prediction has been recorded on the blockchain",
      });
    },
    onError: () => {
      toast({
        title: "Bet Failed",
        description: "Failed to place bet. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (data: { marketId: string; walletAddress: string; isFavorited: boolean }) => {
      if (data.isFavorited) {
        return await apiRequest("DELETE", `/api/favorites/${data.marketId}?walletAddress=${data.walletAddress}`);
      } else {
        const favoriteData: InsertFavorite = {
          marketId: data.marketId,
          walletAddress: data.walletAddress,
        };
        return await apiRequest("POST", "/api/favorites", favoriteData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/markets"] });
    },
  });

  const handleBet = (marketId: string, prediction: "yes" | "no", amount: number) => {
    if (!walletAddress) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to place bets",
        variant: "destructive",
      });
      return;
    }

    const betData: InsertBet = {
      marketId,
      walletAddress,
      prediction,
      amount,
      potentialReturn: amount * (prediction === "yes" ? 1.5 : 2), // Simplified calculation
    };

    placeBetMutation.mutate(betData);
  };

  const handleToggleFavorite = (marketId: string) => {
    if (!walletAddress) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to favorite markets",
        variant: "destructive",
      });
      return;
    }

    // Get current favorite status from query cache
    const markets = queryClient.getQueryData<any[]>(["/api/markets"]);
    const market = markets?.find((m) => m.id === marketId);
    const isFavorited = market?.isFavorited || false;

    toggleFavoriteMutation.mutate({ marketId, walletAddress, isFavorited });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        walletAddress={walletAddress}
        onConnectWallet={connectWallet}
        onDisconnect={disconnectWallet}
      />
      <Switch>
        <Route path="/">
          <Home
            walletAddress={walletAddress}
            onBet={handleBet}
            onToggleFavorite={handleToggleFavorite}
          />
          <Footer />
        </Route>
        <Route path="/markets">
          <Markets
            walletAddress={walletAddress}
            onBet={handleBet}
            onToggleFavorite={handleToggleFavorite}
          />
          <Footer />
        </Route>
        <Route path="/profile">
          <Profile walletAddress={walletAddress} />
          <Footer />
        </Route>
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
