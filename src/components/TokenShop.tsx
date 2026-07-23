import { motion } from "framer-motion";
import { Coins, Check, Lock, Sparkles, Mountain, Palette, Wand2, Loader2 } from "lucide-react";
import { useState } from "react";
import { useReward, type ShopBackground, type ShopItem } from "@/context/RewardContext";

interface ShopItemDef {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: typeof Coins;
  accent: string;
  type: "background" | "item";
  value: string;
}

const SHOP_ITEMS: ShopItemDef[] = [
  {
    id: "greek-mythology",
    name: "Greek Mythology",
    description: "Marble textures with Olympian motifs and gold accents. Transform your studio into a temple of the arts.",
    cost: 75,
    icon: Mountain,
    accent: "from-amber-400 to-yellow-600",
    type: "background",
    value: "greek-mythology",
  },
  {
    id: "chinese-art",
    name: "Chinese Art",
    description: "Brush-stroke landscapes with jade greens and ink-wash styling inspired by classical Chinese painting.",
    cost: 75,
    icon: Palette,
    accent: "from-emerald-600 to-teal-800",
    type: "background",
    value: "chinese-art",
  },
  {
    id: "generate-masterpiece",
    name: "Generate Masterpiece",
    description: "Commission the AI to generate a unique master image inspired by your past artwork styles. A one-of-a-kind reward.",
    cost: 100,
    icon: Wand2,
    accent: "from-purple-500 to-fuchsia-600",
    type: "item",
    value: "generate-masterpiece",
  },
];

interface TokenShopProps {
  open: boolean;
  onClose: () => void;
  onGenerateMasterpiece: () => void;
}

export default function TokenShop({ open, onClose, onGenerateMasterpiece }: TokenShopProps) {
  const { tokens, purchasedBackgrounds, purchasedItems, activeBackground, purchaseBackground, purchaseItem, setActiveBackground } = useReward();
  const [generating, setGenerating] = useState(false);

  const handlePurchase = (item: ShopItemDef) => {
    if (item.type === "background") {
      if (purchasedBackgrounds.includes(item.value as ShopBackground)) {
        setActiveBackground(activeBackground === item.value as ShopBackground ? null : item.value as ShopBackground);
      } else {
        purchaseBackground(item.value as ShopBackground, item.cost);
      }
    } else {
      if (purchasedItems.includes(item.value as ShopItem)) {
        triggerMasterpiece();
      } else if (purchaseItem(item.value as ShopItem, item.cost)) {
        triggerMasterpiece();
      }
    }
  };

  const triggerMasterpiece = () => {
    setGenerating(true);
    onGenerateMasterpiece();
  };

  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-deep-earth/50 backdrop-blur-sm" />

      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-cream rounded-3xl shadow-card-warm border border-sand/50 w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-pastel-amber/50 to-pastel-coral/40 px-6 py-5 border-b border-sand/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-amber to-accent-coral flex items-center justify-center shadow-sticker">
              <Coins size={20} className="text-white" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-deep-earth">Token Shop</h2>
              <p className="text-xs text-muted-brown">Spend your earned tokens to unlock premium features</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-white/70 rounded-full px-3 py-1.5 border border-accent-amber/30">
              <Coins size={14} className="text-accent-amber-deep" />
              <span className="font-bold text-deep-earth text-sm tabular-nums">{tokens}</span>
            </div>
            <button
              onClick={onClose}
              className="text-muted-brown hover:text-deep-earth text-sm font-medium transition-colors"
              aria-label="Close shop"
            >
              Close
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="overflow-y-auto scroll-warm p-6 space-y-4">
          {SHOP_ITEMS.map((item) => {
            const isBg = item.type === "background";
            const bgValue = item.value as ShopBackground;
            const itemValue = item.value as ShopItem;
            const isPurchased = isBg ? purchasedBackgrounds.includes(bgValue) : purchasedItems.includes(itemValue);
            const isActive = isBg && activeBackground === bgValue;
            const canAfford = tokens >= item.cost;
            const disabled = !isPurchased && !canAfford;
            const Icon = item.icon;

            return (
              <div
                key={item.id}
                className={`relative bg-white/70 rounded-2xl border-2 p-5 transition-all duration-200 ${
                  isActive ? "border-accent-sage shadow-glow-sage" : isPurchased ? "border-accent-sage/40" : disabled ? "border-sand/40 opacity-60" : "border-sand/50 hover:border-accent-amber/40"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${item.accent} flex items-center justify-center shadow-sticker`}>
                    <Icon size={24} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-deep-earth text-base">{item.name}</h3>
                    <p className="text-sm text-muted-brown leading-relaxed mt-0.5">{item.description}</p>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-1.5">
                        <Coins size={14} className="text-accent-amber-deep" />
                        <span className="font-semibold text-deep-earth text-sm">{item.cost} tokens</span>
                      </div>

                      {isPurchased ? (
                        <button
                          onClick={() => handlePurchase(item)}
                          className={`inline-flex items-center gap-1.5 text-sm font-medium rounded-full px-4 py-2 transition-all ${
                            isActive
                              ? "bg-accent-sage text-white"
                              : "bg-pastel-sage/40 text-accent-sage hover:bg-pastel-sage/60"
                          }`}
                        >
                          {isActive ? (<><Check size={14} /> Active</>) : (<><Sparkles size={14} /> {isBg ? "Activate" : "Use"}</>)}
                        </button>
                      ) : generating && item.id === "generate-masterpiece" ? (
                        <div className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-brown px-4 py-2">
                          <Loader2 size={14} className="animate-spin" /> Generating...
                        </div>
                      ) : (
                        <button
                          onClick={() => handlePurchase(item)}
                          disabled={disabled}
                          className={`inline-flex items-center gap-1.5 text-sm font-medium rounded-full px-4 py-2 transition-all ${
                            disabled
                              ? "bg-sand/40 text-warm-taupe cursor-not-allowed"
                              : "bg-gradient-to-r from-accent-amber to-accent-coral text-white hover:shadow-glow-amber"
                          }`}
                        >
                          {disabled ? <><Lock size={14} /> Locked</> : <><Coins size={14} /> Purchase</>}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
