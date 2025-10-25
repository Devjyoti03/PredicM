import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Clock, DollarSign } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { MarketWithStats } from "@shared/schema";
import { format } from "date-fns";

interface PredictionCardProps {
  market: MarketWithStats;
  onBet: (marketId: string, prediction: "yes" | "no", amount: number) => void;
  onToggleFavorite: (marketId: string) => void;
  onViewDetails: (marketId: string) => void;
  walletConnected: boolean;
}

const betFormSchema = z.object({
  prediction: z.enum(["yes", "no"]),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
});

type BetFormValues = z.infer<typeof betFormSchema>;

export function PredictionCard({
  market,
  onBet,
  onToggleFavorite,
  onViewDetails,
  walletConnected,
}: PredictionCardProps) {
  const [showBetForm, setShowBetForm] = useState(false);

  const form = useForm<BetFormValues>({
    resolver: zodResolver(betFormSchema),
    defaultValues: {
      prediction: "yes",
      amount: 0,
    },
  });

  const selectedPrediction = form.watch("prediction");
  const betAmount = form.watch("amount");

  const handlePlaceBet = (data: BetFormValues) => {
    if (walletConnected) {
      onBet(market.id, data.prediction, data.amount);
      form.reset();
      setShowBetForm(false);
    }
  };

  const isActive = market.status === "active";
  const daysLeft = Math.ceil(
    (new Date(market.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const potentialReturn = betAmount
    ? (
        betAmount *
        (selectedPrediction === "yes"
          ? 100 / market.yesPercentage
          : 100 / market.noPercentage)
      ).toFixed(2)
    : "0.00";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Card
        data-testid={`card-market-${market.id}`}
        className="relative overflow-hidden h-full flex flex-col border border-card-border bg-card/50 backdrop-blur-sm hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10"
      >
        {/* Favorite Button */}
        <button
          data-testid={`button-favorite-${market.id}`}
          onClick={() => onToggleFavorite(market.id)}
          className={`absolute top-4 right-0 z-10 p-2 rounded-full backdrop-blur-md transition-all duration-300 hover-elevate active-elevate-2 ${
            market.isFavorited
              ? "bg-primary/20 text-primary"
              : "bg-card/80 text-muted-foreground hover:text-primary"
          }`}
        >
          <Star
            className={`w-5 h-5 ${market.isFavorited ? "fill-current" : ""}`}
          />
        </button>

        {/* Card Content */}
        <div className="p-6 flex flex-col flex-1">
          {/* Category Badge */}
          <Badge
            data-testid={`badge-category-${market.id}`}
            variant="secondary"
            className="w-fit mb-3"
          >
            {market.category}
          </Badge>

          {/* Question */}
          <h3
            data-testid={`text-question-${market.id}`}
            className="text-lg font-heading font-bold text-foreground mb-3 line-clamp-2 min-h-[3.5rem]"
          >
            {market.question}
          </h3>

          {/* Odds Display */}
          <div className="space-y-3 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Market Odds</span>
              <div className="flex items-center space-x-2">
                <span
                  data-testid={`text-yes-odds-${market.id}`}
                  className="font-mono font-semibold text-green-500"
                >
                  Yes {market.yesPercentage.toFixed(0)}%
                </span>
                <span className="text-muted-foreground">|</span>
                <span
                  data-testid={`text-no-odds-${market.id}`}
                  className="font-mono font-semibold text-red-500"
                >
                  No {market.noPercentage.toFixed(0)}%
                </span>
              </div>
            </div>
            <Progress
              value={market.yesPercentage}
              className="h-2 bg-red-950/50"
              data-testid={`progress-odds-${market.id}`}
            />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Volume</p>
                <p
                  data-testid={`text-volume-${market.id}`}
                  className="font-mono font-semibold text-foreground"
                >
                  ${market.totalVolume.toFixed(0)}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">
                  {isActive ? "Ends in" : "Ended"}
                </p>
                <p
                  data-testid={`text-time-${market.id}`}
                  className="font-semibold text-foreground"
                >
                  {isActive ? `${daysLeft}d` : format(new Date(market.endDate), "MMM d")}
                </p>
              </div>
            </div>
          </div>

          {/* Bet Form */}
          <AnimatePresence>
            {showBetForm && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden mb-4"
              >
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(handlePlaceBet)}
                    className="p-4 rounded-lg bg-accent/30 border border-accent-foreground/10 space-y-3"
                  >
                    {/* Yes/No Toggle */}
                    <FormField
                      control={form.control}
                      name="prediction"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                data-testid={`button-bet-yes-${market.id}`}
                                onClick={() => field.onChange("yes")}
                                variant={field.value === "yes" ? "default" : "outline"}
                                className={`flex-1 ${
                                  field.value === "yes"
                                    ? "bg-green-600 hover:bg-green-700 border-green-700"
                                    : "hover:border-green-600 hover:text-green-600"
                                }`}
                              >
                                Yes
                              </Button>
                              <Button
                                type="button"
                                data-testid={`button-bet-no-${market.id}`}
                                onClick={() => field.onChange("no")}
                                variant={field.value === "no" ? "default" : "outline"}
                                className={`flex-1 ${
                                  field.value === "no"
                                    ? "bg-red-600 hover:bg-red-700 border-red-700"
                                    : "hover:border-red-600 hover:text-red-600"
                                }`}
                              >
                                No
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Amount Input */}
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs text-muted-foreground">
                            Bet Amount (ETH)
                          </FormLabel>
                          <FormControl>
                            <Input
                              data-testid={`input-bet-amount-${market.id}`}
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="0.00"
                              className="font-mono"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Potential Return */}
                    <div className="flex items-center justify-between text-sm p-2 rounded bg-background/50">
                      <span className="text-muted-foreground">Potential Return:</span>
                      <span
                        data-testid={`text-potential-return-${market.id}`}
                        className="font-mono font-bold text-primary"
                      >
                        {potentialReturn} ETH
                      </span>
                    </div>

                    {/* Place Bet Button */}
                    <Button
                      data-testid={`button-confirm-bet-${market.id}`}
                      type="submit"
                      disabled={!walletConnected}
                      className="w-full bg-gradient-to-r from-chart-1 to-chart-2"
                    >
                      {walletConnected ? "Confirm Bet" : "Connect Wallet First"}
                    </Button>
                  </form>
                </Form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="mt-auto flex gap-2">
            <Button
              data-testid={`button-details-${market.id}`}
              onClick={() => onViewDetails(market.id)}
              variant="outline"
              className="flex-1"
            >
              More Details
            </Button>
            <Button
              data-testid={`button-bet-${market.id}`}
              onClick={() => setShowBetForm(!showBetForm)}
              disabled={!isActive}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {showBetForm ? "Cancel" : "Bet"}
            </Button>
          </div>
        </div>

        {/* Status Badge */}
        {!isActive && (
          <div className="absolute top-4 left-4">
            <Badge variant="secondary" className="bg-muted/80 backdrop-blur-sm">
              {market.status === "closed" ? "Closed" : "Resolved"}
            </Badge>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
