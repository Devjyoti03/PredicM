import { motion } from "framer-motion";
import { Wallet, TrendingUp, DollarSign, Award, Clock, BadgeDollarSignIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import type { BetWithMarket } from "@shared/schema";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";

interface ProfileProps {
  walletAddress: string | null;
}

export default function Profile({ walletAddress }: ProfileProps) {
  const [filterStatus, setFilterStatus] = useState("all");

  const { data: bets, isLoading } = useQuery<BetWithMarket[]>({
    queryKey: ["/api/bets", walletAddress],
    enabled: !!walletAddress,
    queryFn: async () => {
      const response = await fetch(`/api/bets/${walletAddress}`);
      if (!response.ok) throw new Error("Failed to fetch bets");
      return response.json();
    },
  });

  const filteredBets = bets?.filter((bet) => {
    if (filterStatus === "all") return true;
    return bet.status === filterStatus;
  }) || [];

  // Calculate stats
  const totalBets = bets?.length || 0;
  const wonBets = bets?.filter((b) => b.status === "won").length || 0;
  const totalWagered = bets?.reduce((sum, b) => sum + b.amount, 0) || 0;
  const balance = 100 - totalWagered;
  const totalReturns = bets?.filter((b) => b.status === "won").reduce((sum, b) => sum + b.potentialReturn, 0) || 0;
  const winRate = totalBets > 0 ? (wonBets / totalBets) * 100 : 0;

  if (!walletAddress) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div
          data-testid="text-connect-wallet-message"
          className="text-center py-20"
        >
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted/30 flex items-center justify-center">
            <Wallet className="w-12 h-12 text-muted-foreground" />
          </div>
          <h2 className="text-3xl font-heading font-bold text-foreground mb-4">
            Connect Your Wallet
          </h2>
          <p className="text-lg text-muted-foreground">
            Connect your wallet to view your prediction history and stats
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-12"
      >
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-chart-1 to-chart-2 flex items-center justify-center">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1
              data-testid="text-profile-title"
              className="text-3xl sm:text-4xl font-heading font-bold text-foreground"
            >
              My Profile
            </h1>
            <p
              data-testid="text-wallet-address"
              className="text-sm font-mono text-muted-foreground mt-1"
            >
              {walletAddress}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12"
      >
        <Card
          data-testid="stat-total-bets"
          className="p-6 border border-card-border bg-card/50 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="w-8 h-8 text-primary" />
          </div>
          <p className="text-3xl font-bold font-mono text-foreground mb-1">
            {totalBets}
          </p>
          <p className="text-sm text-muted-foreground">Total Predictions</p>
        </Card>
        
        <Card
          data-testid="stat-total-wagered"
          className="p-6 border border-card-border bg-card/50 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <DollarSign className="w-8 h-8 text-chart-4" />
          </div>
          <p className="text-3xl font-bold font-mono text-foreground mb-1">
            {totalWagered.toFixed(2)}
          </p>
          <p className="text-sm text-muted-foreground">ETH Wagered</p>
        </Card>

        <Card
          data-testid="stat-win-rate"
          className="p-6 border border-card-border bg-card/50 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <Award className="w-8 h-8 text-chart-2" />
          </div>
          <p className="text-3xl font-bold font-mono text-foreground mb-1">
            {winRate.toFixed(1)}%
          </p>
          <p className="text-sm text-muted-foreground">Win Rate</p>
          <Progress value={winRate} className="mt-2 h-1" />
        </Card>

        <Card
          data-testid="stat-total-returns"
          className="p-6 border border-card-border bg-card/50 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <Award className="w-8 h-8 text-green-500" />
          </div>
          <p className="text-3xl font-bold font-mono text-foreground mb-1">
            {totalReturns.toFixed(2)}
          </p>
          <p className="text-sm text-muted-foreground">ETH Won</p>
        </Card>

        <Card
          data-testid="stat-total-bets"
          className="p-6 border border-card-border bg-card/50 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <BadgeDollarSignIcon className="w-8 h-8 text-primary" />
          </div>
          <p className="text-3xl font-bold font-mono text-foreground mb-1">
            {balance.toFixed(2)}
          </p>
          <p className="text-sm text-muted-foreground">Balance Left</p>
        </Card>
      </motion.div>

      {/* Betting History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <h2 className="text-2xl font-heading font-bold text-foreground">
            Prediction History
          </h2>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger
              data-testid="select-bet-status-filter"
              className="w-full sm:w-48"
            >
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Bets</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="won">Won</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-32 rounded-lg bg-card/50 border border-card-border animate-pulse"
              />
            ))}
          </div>
        ) : filteredBets.length > 0 ? (
          <div className="space-y-4">
            {filteredBets.map((bet) => (
              <Card
                key={bet.id}
                data-testid={`card-bet-${bet.id}`}
                className="p-6 border border-card-border bg-card/50 backdrop-blur-sm hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3
                          data-testid={`text-bet-question-${bet.id}`}
                          className="text-lg font-heading font-semibold text-foreground mb-2"
                        >
                          {bet.market.question}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">
                            {bet.market.category}
                          </Badge>
                          <Badge
                            data-testid={`badge-prediction-${bet.id}`}
                            className={
                              bet.prediction === "yes"
                                ? "bg-green-600/20 text-green-500 border-green-500/30"
                                : "bg-red-600/20 text-red-500 border-red-500/30"
                            }
                          >
                            Predicted: {bet.prediction.toUpperCase()}
                          </Badge>
                          <Badge
                            data-testid={`badge-status-${bet.id}`}
                            className={
                              bet.status === "won"
                                ? "bg-green-600 text-white"
                                : bet.status === "lost"
                                ? "bg-red-600 text-white"
                                : "bg-muted text-muted-foreground"
                            }
                          >
                            {bet.status.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-1">Bet Amount</p>
                        <p
                          data-testid={`text-bet-amount-${bet.id}`}
                          className="font-mono font-semibold text-foreground"
                        >
                          {bet.amount.toFixed(2)} ETH
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">
                          {bet.status === "won" ? "Winnings" : "Potential Return"}
                        </p>
                        <p
                          data-testid={`text-potential-return-${bet.id}`}
                          className="font-mono font-semibold text-foreground"
                        >
                          {bet.potentialReturn.toFixed(2)} ETH
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Date</p>
                        <p
                          data-testid={`text-bet-date-${bet.id}`}
                          className="font-semibold text-foreground"
                        >
                          {format(new Date(bet.timestamp), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Market Status</p>
                        <p className="font-semibold text-foreground capitalize">
                          {bet.market.status}
                        </p>
                      </div>
                    </div>
                  </div>

                  {bet.status === "won" && (
                    <div className="flex items-center justify-center lg:justify-end">
                      <div className="p-4 rounded-full bg-green-600/10 border border-green-600/30">
                        <Award className="w-8 h-8 text-green-500" />
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div
            data-testid="text-no-bets"
            className="text-center py-20"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted/30 flex items-center justify-center">
              <Clock className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-heading font-bold text-foreground mb-2">
              No predictions yet
            </h3>
            <p className="text-muted-foreground">
              Start exploring markets and place your first bet
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
