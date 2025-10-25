import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PredictionCard } from "@/components/PredictionCard";
import { useQuery } from "@tanstack/react-query";
import type { MarketWithStats } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MarketsProps {
  walletAddress: string | null;
  onBet: (marketId: string, prediction: "yes" | "no", amount: number) => void;
  onToggleFavorite: (marketId: string) => void;
}

export default function Markets({ walletAddress, onBet, onToggleFavorite }: MarketsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: markets, isLoading } = useQuery<MarketWithStats[]>({
    queryKey: ["/api/markets", walletAddress],
    queryFn: async () => {
      const url = walletAddress 
        ? `/api/markets?walletAddress=${walletAddress}`
        : "/api/markets";
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch markets");
      return response.json();
    },
  });

  // Filter and sort markets
  const filteredMarkets = markets
    ?.filter((market) => {
      const matchesSearch = market.question
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        categoryFilter === "all" || market.category === categoryFilter;
      const matchesStatus =
        statusFilter === "all" || market.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      // Favorited markets first
      if (a.isFavorited && !b.isFavorited) return -1;
      if (!a.isFavorited && b.isFavorited) return 1;
      return 0;
    }) || [];

  const categories = Array.from(
    new Set(markets?.map((m) => m.category) || [])
  );

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-12"
      >
        <h1
          data-testid="text-markets-title"
          className="text-4xl sm:text-5xl font-heading font-bold text-foreground mb-4"
        >
          All <span className="gradient-text-primary">Markets</span>
        </h1>
        <p className="text-lg text-muted-foreground">
          Explore all available prediction markets and place your bets
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="mb-8 space-y-4"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              data-testid="input-search-markets"
              type="search"
              placeholder="Search markets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12"
            />
          </div>

          {/* Category Filter */}
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger
              data-testid="select-category-filter"
              className="w-full lg:w-48 h-12"
            >
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger
              data-testid="select-status-filter"
              className="w-full lg:w-48 h-12"
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p
            data-testid="text-results-count"
            className="text-sm text-muted-foreground"
          >
            Showing {filteredMarkets.length} of {markets?.length || 0} markets
          </p>
          {filteredMarkets.some((m) => m.isFavorited) && (
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Star className="w-4 h-4 fill-primary text-primary" />
              <span>Favorites shown first</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Markets Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="h-96 rounded-lg bg-card/50 border border-card-border animate-pulse"
            />
          ))}
        </div>
      ) : filteredMarkets.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredMarkets.map((market, index) => (
            <motion.div
              key={market.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <PredictionCard
                market={market}
                onBet={onBet}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={() => {}}
                walletConnected={!!walletAddress}
              />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div
          data-testid="text-no-results"
          className="text-center py-20"
        >
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted/30 flex items-center justify-center">
            <Search className="w-12 h-12 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-heading font-bold text-foreground mb-2">
            No markets found
          </h3>
          <p className="text-muted-foreground mb-6">
            Try adjusting your search or filters
          </p>
          <Button
            data-testid="button-clear-filters"
            onClick={() => {
              setSearchQuery("");
              setCategoryFilter("all");
              setStatusFilter("all");
            }}
            variant="outline"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
