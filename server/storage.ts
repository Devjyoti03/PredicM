import type { Market, InsertMarket, Bet, InsertBet, Favorite, InsertFavorite, MarketWithStats, BetWithMarket } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Markets
  getAllMarkets(): Promise<Market[]>;
  getMarket(id: string): Promise<Market | undefined>;
  createMarket(market: InsertMarket): Promise<Market>;
  updateMarket(id: string, updates: Partial<Market>): Promise<Market | undefined>;
  
  // Bets
  getAllBets(): Promise<Bet[]>;
  getBetsByWallet(walletAddress: string): Promise<Bet[]>;
  createBet(bet: InsertBet): Promise<Bet>;
  updateBet(id: string, updates: Partial<Bet>): Promise<Bet | undefined>;
  
  // Favorites
  getFavoritesByWallet(walletAddress: string): Promise<Favorite[]>;
  createFavorite(favorite: InsertFavorite): Promise<Favorite>;
  deleteFavorite(marketId: string, walletAddress: string): Promise<boolean>;
  
  // Stats
  getStats(): Promise<{ totalMarkets: number; activeTraders: number; totalVolume: number }>;
}

export class MemStorage implements IStorage {
  private markets: Map<string, Market>;
  private bets: Map<string, Bet>;
  private favorites: Map<string, Favorite>;

  constructor() {
    this.markets = new Map();
    this.bets = new Map();
    this.favorites = new Map();
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample markets
    const sampleMarkets: InsertMarket[] = [
      {
        question: "Will Bitcoin reach $100,000 by end of 2025?",
        description: "This market resolves to YES if Bitcoin (BTC) trades at or above $100,000 on any major exchange before December 31, 2025, 11:59 PM UTC.",
        category: "Cryptocurrency",
        endDate: new Date("2025-12-31"),
        totalYesBets: 45000,
        totalNoBets: 35000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will SpaceX successfully land humans on Mars by 2030?",
        description: "Resolves YES if SpaceX lands at least one human on Mars and they survive the landing before January 1, 2030.",
        category: "Space & Technology",
        endDate: new Date("2030-01-01"),
        totalYesBets: 25000,
        totalNoBets: 55000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will AI surpass human performance in all Olympiad math problems by 2026?",
        description: "This market resolves to YES if a publicly available AI system achieves >95% accuracy on International Mathematical Olympiad problems.",
        category: "Artificial Intelligence",
        endDate: new Date("2026-12-31"),
        totalYesBets: 60000,
        totalNoBets: 20000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will Ethereum complete the full transition to Proof of Stake 2.0 by 2025?",
        description: "Resolves YES if Ethereum mainnet fully transitions to PoS 2.0 with all planned upgrades by end of 2025.",
        category: "Cryptocurrency",
        endDate: new Date("2025-12-31"),
        totalYesBets: 52000,
        totalNoBets: 28000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will global temperatures exceed 1.5°C above pre-industrial levels in 2025?",
        description: "This market resolves to YES if global average temperature exceeds 1.5°C above pre-industrial baseline according to NASA data.",
        category: "Climate",
        endDate: new Date("2025-12-31"),
        totalYesBets: 48000,
        totalNoBets: 32000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will there be a successful quantum computer with 1000+ qubits by 2026?",
        description: "Resolves YES if a company or research institution demonstrates a working quantum computer with 1000 or more qubits.",
        category: "Technology",
        endDate: new Date("2026-12-31"),
        totalYesBets: 38000,
        totalNoBets: 42000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will Netflix subscriber count exceed 300 million by end of 2025?",
        description: "This market resolves to YES if Netflix reports 300 million or more paid subscribers in their Q4 2025 earnings.",
        category: "Entertainment",
        endDate: new Date("2025-12-31"),
        totalYesBets: 35000,
        totalNoBets: 45000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will a new COVID-19 variant cause major lockdowns in 2025?",
        description: "Resolves YES if at least 3 major countries implement lockdowns affecting 10M+ people due to a new COVID variant.",
        category: "Health",
        endDate: new Date("2025-12-31"),
        totalYesBets: 30000,
        totalNoBets: 50000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will Apple release a foldable iPhone by 2026?",
        description: "This market resolves to YES if Apple officially releases a commercially available foldable iPhone model before end of 2026.",
        category: "Technology",
        endDate: new Date("2026-12-31"),
        totalYesBets: 42000,
        totalNoBets: 38000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will renewable energy exceed 50% of global electricity by 2028?",
        description: "Resolves YES if renewable energy sources account for more than 50% of global electricity generation according to IEA data.",
        category: "Energy",
        endDate: new Date("2028-12-31"),
        totalYesBets: 55000,
        totalNoBets: 25000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will autonomous vehicles be legal in all US states by 2027?",
        description: "This market resolves to YES if fully autonomous vehicles (Level 5) are legal for public road use in all 50 US states.",
        category: "Transportation",
        endDate: new Date("2027-12-31"),
        totalYesBets: 40000,
        totalNoBets: 40000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
      {
        question: "Will lab-grown meat be cheaper than conventional meat by 2026?",
        description: "Resolves YES if lab-grown meat is sold at retail for less than conventional meat of equivalent quality in major markets.",
        category: "Food & Agriculture",
        endDate: new Date("2026-12-31"),
        totalYesBets: 33000,
        totalNoBets: 47000,
        totalVolume: 80000,
        status: "active",
        resolution: null,
        imageUrl: null,
      },
    ];

    sampleMarkets.forEach((market) => {
      const id = randomUUID();
      this.markets.set(id, { ...market, id, createdAt: new Date() });
    });
  }

  // Markets
  async getAllMarkets(): Promise<Market[]> {
    return Array.from(this.markets.values());
  }

  async getMarket(id: string): Promise<Market | undefined> {
    return this.markets.get(id);
  }

  async createMarket(insertMarket: InsertMarket): Promise<Market> {
    const id = randomUUID();
    const market: Market = { 
      ...insertMarket, 
      id, 
      createdAt: new Date(),
    };
    this.markets.set(id, market);
    return market;
  }

  async updateMarket(id: string, updates: Partial<Market>): Promise<Market | undefined> {
    const market = this.markets.get(id);
    if (!market) return undefined;
    
    const updated = { ...market, ...updates };
    this.markets.set(id, updated);
    return updated;
  }

  // Bets
  async getAllBets(): Promise<Bet[]> {
    return Array.from(this.bets.values());
  }

  async getBetsByWallet(walletAddress: string): Promise<Bet[]> {
    return Array.from(this.bets.values()).filter(
      (bet) => bet.walletAddress === walletAddress
    );
  }

  async createBet(insertBet: InsertBet): Promise<Bet> {
    const id = randomUUID();
    const bet: Bet = { 
      ...insertBet, 
      id, 
      timestamp: new Date(),
      status: "pending",
    };
    this.bets.set(id, bet);

    // Update market totals
    const market = this.markets.get(insertBet.marketId);
    if (market) {
      if (insertBet.prediction === "yes") {
        market.totalYesBets += insertBet.amount;
      } else {
        market.totalNoBets += insertBet.amount;
      }
      market.totalVolume += insertBet.amount;
      this.markets.set(market.id, market);
    }

    return bet;
  }

  async updateBet(id: string, updates: Partial<Bet>): Promise<Bet | undefined> {
    const bet = this.bets.get(id);
    if (!bet) return undefined;
    
    const updated = { ...bet, ...updates };
    this.bets.set(id, updated);
    return updated;
  }

  // Favorites
  async getFavoritesByWallet(walletAddress: string): Promise<Favorite[]> {
    return Array.from(this.favorites.values()).filter(
      (fav) => fav.walletAddress === walletAddress
    );
  }

  async createFavorite(insertFavorite: InsertFavorite): Promise<Favorite> {
    const id = randomUUID();
    const favorite: Favorite = { 
      ...insertFavorite, 
      id, 
      createdAt: new Date(),
    };
    this.favorites.set(id, favorite);
    return favorite;
  }

  async deleteFavorite(marketId: string, walletAddress: string): Promise<boolean> {
    const favorites = Array.from(this.favorites.entries());
    const match = favorites.find(
      ([_, fav]) => fav.marketId === marketId && fav.walletAddress === walletAddress
    );
    
    if (match) {
      this.favorites.delete(match[0]);
      return true;
    }
    return false;
  }

  // Stats
  async getStats(): Promise<{ totalMarkets: number; activeTraders: number; totalVolume: number }> {
    const totalMarkets = this.markets.size;
    const uniqueTraders = new Set(Array.from(this.bets.values()).map(b => b.walletAddress));
    const activeTraders = uniqueTraders.size;
    const totalVolume = Array.from(this.markets.values()).reduce((sum, m) => sum + m.totalVolume, 0);
    
    return { totalMarkets, activeTraders, totalVolume };
  }
}

export const storage = new MemStorage();
