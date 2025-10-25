import { motion } from "framer-motion";
import { TrendingUp, Shield, Zap, Users, DollarSign, BarChart3, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PredictionCard } from "@/components/PredictionCard";
import { useQuery } from "@tanstack/react-query";
import type { MarketWithStats } from "@shared/schema";
import { useLocation } from "wouter";

interface HomeProps {
  walletAddress: string | null;
  onBet: (marketId: string, prediction: "yes" | "no", amount: number) => void;
  onToggleFavorite: (marketId: string) => void;
}

export default function Home({ walletAddress, onBet, onToggleFavorite }: HomeProps) {
  const [, setLocation] = useLocation();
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

  const { data: stats } = useQuery<{
    totalMarkets: number;
    activeTraders: number;
    totalVolume: number;
  }>({
    queryKey: ["/api/stats"],
  });

  const featuredMarkets = markets?.slice(0, 6) || [];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-chart-1/10">
          <div className="absolute inset-0 opacity-30">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-primary/30 rounded-full"
                initial={{
                  x: Math.random() * window.innerWidth,
                  y: Math.random() * window.innerHeight,
                }}
                animate={{
                  y: [null, Math.random() * window.innerHeight],
                  x: [null, Math.random() * window.innerWidth],
                }}
                transition={{
                  duration: Math.random() * 10 + 20,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              />
            ))}
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h1
                data-testid="text-hero-title"
                className="text-5xl sm:text-6xl lg:text-7xl font-heading font-bold mb-6"
              >
                <span className="gradient-text-primary">Predict the Future.</span>
                <br />
                <span className="text-foreground">Win Big.</span>
              </h1>
              <p
                data-testid="text-hero-subtitle"
                className="text-xl sm:text-2xl text-muted-foreground max-w-3xl mx-auto"
              >
                The world's most advanced decentralized prediction market.
                Bet on real-world events with cryptocurrency.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Button
                data-testid="button-explore-markets"
                onClick={() => setLocation("/markets")}
                size="lg"
                className="bg-gradient-to-r from-chart-1 to-chart-2 hover:opacity-90 text-lg px-8 py-4 shadow-xl hover:shadow-2xl transition-all duration-300"
              >
                Explore Markets
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                data-testid="button-learn-more"
                size="lg"
                variant="outline"
                className="text-lg px-8 py-4 backdrop-blur-sm border-2"
              >
                Learn More
              </Button>
            </motion.div>

            {/* Stats Bar */}
            {stats && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto mt-16"
              >
                <div
                  data-testid="stat-total-markets"
                  className="p-6 rounded-lg bg-card/50 backdrop-blur-sm border border-card-border"
                >
                  <div className="flex items-center justify-center mb-2">
                    <BarChart3 className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-3xl font-bold font-mono text-foreground">
                    {stats.totalMarkets}+
                    {/* 100+ */}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Markets</p>
                </div>
                <div
                  data-testid="stat-active-traders"
                  className="p-6 rounded-lg bg-card/50 backdrop-blur-sm border border-card-border"
                >
                  <div className="flex items-center justify-center mb-2">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-3xl font-bold font-mono text-foreground">
                    {/* {stats.activeTraders.toLocaleString()}+ */}
                    10+
                  </p>
                  <p className="text-sm text-muted-foreground">Active Traders</p>
                </div>
                <div
                  data-testid="stat-total-volume"
                  className="p-6 rounded-lg bg-card/50 backdrop-blur-sm border border-card-border"
                >
                  <div className="flex items-center justify-center mb-2">
                    <DollarSign className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-3xl font-bold font-mono text-foreground">
                    ${(stats.totalVolume / 1000).toFixed(0)}K+
                  </p>
                  <p className="text-sm text-muted-foreground">Total Volume</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-primary/50 flex items-start justify-center p-2"
          >
            <motion.div className="w-1 h-2 bg-primary rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* Featured Markets Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="text-center mb-12">
            <h2
              data-testid="text-featured-title"
              className="text-4xl font-heading font-bold text-foreground mb-4"
            >
              Featured Markets
            </h2>
            <p className="text-lg text-muted-foreground">
              Explore trending prediction markets and place your bets
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-96 rounded-lg bg-card/50 border border-card-border animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredMarkets.map((market) => (
                <PredictionCard
                  key={market.id}
                  market={market}
                  onBet={onBet}
                  onToggleFavorite={onToggleFavorite}
                  onViewDetails={() => {}}
                  walletConnected={!!walletAddress}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Button
              data-testid="button-view-all-markets"
              onClick={() => setLocation("/markets")}
              size="lg"
              variant="outline"
              className="text-lg"
            >
              View All Markets
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </motion.div>
      </section>

      {/* About Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
        >
          <div>
            <h2
              data-testid="text-about-title"
              className="text-4xl font-heading font-bold text-foreground mb-6"
            >
              Why Choose <span className="gradient-text-primary">Predic<span className="text-violet-300">M</span></span>?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              PredicM revolutionizes prediction markets with blockchain technology,
              offering transparency, security, and unlimited earning potential.
            </p>

            <div className="space-y-6">
              <div
                data-testid="feature-decentralized"
                className="flex items-start space-x-4"
              >
                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-2">
                    Fully Decentralized
                  </h3>
                  <p className="text-muted-foreground">
                    Built on blockchain technology for complete transparency and security.
                  </p>
                </div>
              </div>

              <div
                data-testid="feature-instant"
                className="flex items-start space-x-4"
              >
                <div className="p-3 rounded-lg bg-chart-2/10 border border-chart-2/20">
                  <Zap className="w-6 h-6 text-chart-2" />
                </div>
                <div>
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-2">
                    Instant Settlements
                  </h3>
                  <p className="text-muted-foreground">
                    Smart contracts automatically settle bets when events conclude.
                  </p>
                </div>
              </div>

              <div
                data-testid="feature-low-fees"
                className="flex items-start space-x-4"
              >
                <div className="p-3 rounded-lg bg-chart-4/10 border border-chart-4/20">
                  <DollarSign className="w-6 h-6 text-chart-4" />
                </div>
                <div>
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-2">
                    Low Fees
                  </h3>
                  <p className="text-muted-foreground">
                    Minimal platform fees ensure maximum returns on your predictions.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square rounded-2xl bg-gradient-to-br from-chart-1/20 via-chart-2/20 to-chart-3/20 border border-primary/20 backdrop-blur-sm p-8 flex items-center justify-center">
              <TrendingUp className="w-64 h-64 text-primary/30" />
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
