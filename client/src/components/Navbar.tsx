import { useLocation } from "wouter";
import { Wallet, Home, TrendingUp, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface NavbarProps {
  walletAddress: string | null;
  onConnectWallet: () => void;
  onDisconnect: () => void;
}

export function Navbar({ walletAddress, onConnectWallet, onDisconnect }: NavbarProps) {
  const [location, setLocation] = useLocation();

  const navItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/markets", label: "Markets", icon: TrendingUp },
    { path: "/profile", label: "Profile", icon: User },
  ];

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border backdrop-blur-xl bg-background/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <button
            data-testid="button-logo"
            onClick={() => setLocation("/")}
            className="flex items-center space-x-2 hover-elevate active-elevate-2 px-3 py-2 rounded-md transition-all duration-300"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-chart-1 to-chart-2 flex items-center justify-center shadow-lg">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <span className="font-heading text-xl sm:text-2xl font-bold gradient-text-primary">
              Predic<span className="text-violet-300">M</span>
            </span>
          </button>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              return (
                <button
                  key={item.path}
                  data-testid={`button-nav-${item.label.toLowerCase()}`}
                  onClick={() => setLocation(item.path)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium transition-all duration-300 hover-elevate active-elevate-2 ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Connect Wallet Button */}
          <div className="flex items-center space-x-4">
            {walletAddress ? (
              <div className="flex items-center space-x-2">
                <div
                  data-testid="text-wallet-address"
                  className="hidden sm:flex items-center space-x-2 px-3 py-2 rounded-md bg-card border border-card-border"
                >
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="font-mono text-sm text-foreground">
                    {truncateAddress(walletAddress)}
                  </span>
                </div>
                <Button
                  data-testid="button-disconnect-wallet"
                  variant="outline"
                  size="sm"
                  onClick={onDisconnect}
                  className="hover-elevate active-elevate-2"
                >
                  <Wallet className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Disconnect</span>
                </Button>
              </div>
            ) : (
              <Button
                data-testid="button-connect-wallet"
                onClick={onConnectWallet}
                className="bg-gradient-to-r from-chart-1 to-chart-2 hover:opacity-90 transition-opacity duration-300 shadow-lg hover:shadow-xl"
              >
                <Wallet className="w-4 h-4 mr-2" />
                Connect Wallet
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center justify-around pb-3 border-t border-border/50 pt-2 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            return (
              <button
                key={item.path}
                data-testid={`button-mobile-${item.label.toLowerCase()}`}
                onClick={() => setLocation(item.path)}
                className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-md transition-all duration-300 hover-elevate active-elevate-2 ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}
