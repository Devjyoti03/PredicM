import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const markets = pgTable("markets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  endDate: timestamp("end_date").notNull(),
  totalYesBets: real("total_yes_bets").notNull().default(0),
  totalNoBets: real("total_no_bets").notNull().default(0),
  totalVolume: real("total_volume").notNull().default(0),
  status: text("status").notNull().default("active"), // active, closed, resolved
  resolution: text("resolution"), // yes, no, null if unresolved
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const bets = pgTable("bets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  marketId: varchar("market_id").notNull().references(() => markets.id),
  walletAddress: text("wallet_address").notNull(),
  prediction: text("prediction").notNull(), // yes or no
  amount: real("amount").notNull(),
  timestamp: timestamp("timestamp").notNull().default(sql`now()`),
  potentialReturn: real("potential_return").notNull(),
  status: text("status").notNull().default("pending"), // pending, won, lost
});

export const favorites = pgTable("favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  marketId: varchar("market_id").notNull().references(() => markets.id),
  walletAddress: text("wallet_address").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const insertMarketSchema = createInsertSchema(markets).omit({
  id: true,
  createdAt: true,
});

export const insertBetSchema = createInsertSchema(bets).omit({
  id: true,
  timestamp: true,
  status: true,
});

export const insertFavoriteSchema = createInsertSchema(favorites).omit({
  id: true,
  createdAt: true,
});

export type InsertMarket = z.infer<typeof insertMarketSchema>;
export type Market = typeof markets.$inferSelect;
export type InsertBet = z.infer<typeof insertBetSchema>;
export type Bet = typeof bets.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Favorite = typeof favorites.$inferSelect;

// Extended types for frontend
export type MarketWithStats = Market & {
  yesPercentage: number;
  noPercentage: number;
  isFavorited?: boolean;
};

export type BetWithMarket = Bet & {
  market: Market;
};
