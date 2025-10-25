import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMarketSchema, insertBetSchema, insertFavoriteSchema } from "@shared/schema";
import type { MarketWithStats, BetWithMarket } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/markets - Get all markets with stats and favorites
  app.get("/api/markets", async (req, res) => {
    try {
      const walletAddress = req.query.walletAddress as string | undefined;
      const markets = await storage.getAllMarkets();
      
      // Get favorites for this wallet
      let favorites: string[] = [];
      if (walletAddress) {
        const userFavorites = await storage.getFavoritesByWallet(walletAddress);
        favorites = userFavorites.map(f => f.marketId);
      }
      
      // Calculate stats and add favorites info
      const marketsWithStats: MarketWithStats[] = markets.map(market => {
        const total = market.totalYesBets + market.totalNoBets;
        const yesPercentage = total > 0 ? (market.totalYesBets / total) * 100 : 50;
        const noPercentage = total > 0 ? (market.totalNoBets / total) * 100 : 50;
        
        return {
          ...market,
          yesPercentage,
          noPercentage,
          isFavorited: favorites.includes(market.id),
        };
      });
      
      res.json(marketsWithStats);
    } catch (error) {
      console.error("Error fetching markets:", error);
      res.status(500).json({ error: "Failed to fetch markets" });
    }
  });

  // GET /api/markets/:id - Get single market
  app.get("/api/markets/:id", async (req, res) => {
    try {
      const market = await storage.getMarket(req.params.id);
      if (!market) {
        return res.status(404).json({ error: "Market not found" });
      }
      
      const total = market.totalYesBets + market.totalNoBets;
      const yesPercentage = total > 0 ? (market.totalYesBets / total) * 100 : 50;
      const noPercentage = total > 0 ? (market.totalNoBets / total) * 100 : 50;
      
      const marketWithStats: MarketWithStats = {
        ...market,
        yesPercentage,
        noPercentage,
      };
      
      res.json(marketWithStats);
    } catch (error) {
      console.error("Error fetching market:", error);
      res.status(500).json({ error: "Failed to fetch market" });
    }
  });

  // POST /api/markets - Create new market
  app.post("/api/markets", async (req, res) => {
    try {
      const validatedData = insertMarketSchema.parse(req.body);
      const market = await storage.createMarket(validatedData);
      res.status(201).json(market);
    } catch (error) {
      console.error("Error creating market:", error);
      res.status(400).json({ error: "Invalid market data" });
    }
  });

  // GET /api/bets - Get all bets for a wallet
  app.get("/api/bets/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address required" });
      }
      
      const bets = await storage.getBetsByWallet(walletAddress);
      const markets = await storage.getAllMarkets();
      
      // Join bets with markets
      const betsWithMarkets: BetWithMarket[] = bets.map(bet => {
        const market = markets.find(m => m.id === bet.marketId);
        return {
          ...bet,
          market: market!,
        };
      }).filter(bet => bet.market); // Filter out bets with deleted markets
      
      // Sort by timestamp descending (newest first)
      betsWithMarkets.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      
      res.json(betsWithMarkets);
    } catch (error) {
      console.error("Error fetching bets:", error);
      res.status(500).json({ error: "Failed to fetch bets" });
    }
  });

  // POST /api/bets - Place a new bet
  app.post("/api/bets", async (req, res) => {
    try {
      const validatedData = insertBetSchema.parse(req.body);
      
      // Verify market exists and is active
      const market = await storage.getMarket(validatedData.marketId);
      if (!market) {
        return res.status(404).json({ error: "Market not found" });
      }
      if (market.status !== "active") {
        return res.status(400).json({ error: "Market is not active" });
      }
      
      const bet = await storage.createBet(validatedData);
      res.status(201).json(bet);
    } catch (error) {
      console.error("Error creating bet:", error);
      res.status(400).json({ error: "Invalid bet data" });
    }
  });

  // GET /api/favorites - Get favorites for a wallet
  app.get("/api/favorites/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address required" });
      }
      
      const favorites = await storage.getFavoritesByWallet(walletAddress);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ error: "Failed to fetch favorites" });
    }
  });

  // POST /api/favorites - Add a favorite
  app.post("/api/favorites", async (req, res) => {
    try {
      const validatedData = insertFavoriteSchema.parse(req.body);
      
      // Verify market exists
      const market = await storage.getMarket(validatedData.marketId);
      if (!market) {
        return res.status(404).json({ error: "Market not found" });
      }
      
      const favorite = await storage.createFavorite(validatedData);
      res.status(201).json(favorite);
    } catch (error) {
      console.error("Error creating favorite:", error);
      res.status(400).json({ error: "Invalid favorite data" });
    }
  });

  // DELETE /api/favorites/:marketId - Remove a favorite
  app.delete("/api/favorites/:marketId", async (req, res) => {
    try {
      const { marketId } = req.params;
      const walletAddress = req.query.walletAddress as string;
      
      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address required" });
      }
      
      const success = await storage.deleteFavorite(marketId, walletAddress);
      if (!success) {
        return res.status(404).json({ error: "Favorite not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting favorite:", error);
      res.status(500).json({ error: "Failed to delete favorite" });
    }
  });

  // GET /api/stats - Get platform statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
