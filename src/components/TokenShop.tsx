import { motion } from "framer-motion";
import {
  Coins, Check, Lock, Sparkles, Mountain, Palette, Wand2, Loader2,
  Music, Brush, Frame, Star,
} from "lucide-react";
import { useState } from "react";
import { useReward, type ShopBackground, type ShopItem } from "@/context/RewardContext";

type Category = "all" | "backgrounds" | "tools" | "cosmetic";

interface ShopItemDef {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: typeof Coins;
  accent: string;
  type: "background" | "item";
  value: string;
  category: Category;
  badge?: string;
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
    category: "backgrounds",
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
    category: "backgrounds",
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
    category: "tools",
    badge: "Premium",
  },
  {
    id: "frame-gold",
    name: "Golden Frame",
    description: "Wrap your next critique in an ornate golden gallery frame. A prestigious touch for your feedback card.",
    cost: 40,
    icon: Frame,
    accent: "from-amber-400 to-orange-500",
    type: "item",
    value: "frame-gold",
    category: "cosmetic",
  },
  {
    id: "frame-baroque",
    name: "Baroque Frame",
    description: "An elaborate baroque frame with carved details. Make every critique feel like a museum exhibition.",
    cost: 60,
    icon: Frame,
    accent: "from-amber-700 to-yellow-800",
    type: "item",
    value: "frame-baroque",
    category: "cosmetic",
  },
  {
    id: "ambient-sounds",
    name: "Ambient Studio Sounds",
    description: "Unlock background ambient audio — gentle brushstrokes, birdsong, or rain — while you create and reflect.",
    cost: 50,
    icon: Music,
    accent: "from-sky-400 to-blue-600",
    type: "item",
    value: "ambient-sounds",
    category: "tools",
  },
  {
    id: "critique-spotlight",
    name: "Critique Spotlight",
    description: "A dramatic spotlight effect illuminates your artwork during analysis. Makes the review feel cinematic.",
    cost: 35,
    icon: Star,
    accent: "from-yellow-400 to-amber-500",
    type: "item",
    value: "critique-spotlight",
    category: "cosmetic",
  },
  {
    id: "extra-critique",
    name: "Deep Dive Critique",
    description: "Unlock an extended, more detailed critique with additional technique recommendations and master studies.",
    cost: 80,
    icon: Brush,
    accent: "from-rose-400 to-pink-600",
    type: "item",
    value: "extra-critique",
    category: "tools",
    badge: "Best Value",
  },
];

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "all", label: "All Items" },
  { value: "backgrounds", label: "Backgrounds" },
  { value: "tools", label: "Tools" },
  { value: "cosmetic", label: "Cosmetic" },
];

interface TokenShopProps {
  open: boolean;
  onClose: () => void;
  onGenerateMasterpiece: () => void;
}

export default function TokenShop({ open, onClose, onGenerateMasterpiece }: TokenShopProps) {
  const { tokens, purchasedBackgrounds, purchasedItems, activeBackground, purchaseBackground, purchaseItem, setActiveBackground } = useReward();
  const [generating, setGenerating] = useState(false);
  const [category, setCategory] = useState<Category>("all");

  const handlePurchase = (item: ShopItemDef) => {
    if (item.type === "background") {
      if (purchasedBackgrounds.includes(item.value as ShopBackground)) {
        setActiveBackground(activeBackground === item.value as ShopBackground ? null : item.value as ShopBackground);
      } else {
        purchaseBackground(item.value as ShopBackground, item.cost);
      }
    } else {
      if (item.value === "generate-masterpiece") {
        if (purchasedItems.includes(item.value as ShopItem)) {
          triggerMasterpiece();
        } else if (purchaseItem(item.value as ShopItem, item.cost)) {
          triggerMasterpiece();
        }
      } else {
        if (!purchasedItems.includes(item.value as ShopItem)) {
          purchaseItem(item.value as ShopItem, item.cost);
        }
      }
    }
  };

  const triggerMasterpiece = () => {
    setGenerating(true);
    onGenerateMasterpiece();
  };

  const filteredItems = category === "all" ? SHOP_ITEMS : SHOP_ITEMS.filter((i) => i.category === category);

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

        {/* Category Tabs */}
        <div className="flex gap-2 px-6 pt-4 pb-2 border-b border-sand/30">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`text-xs font-semibold rounded-full px-3.5 py-1.5 transition-all ${
                category === cat.value
                  ? "bg-gradient-to-r from-accent-amber to-accent-coral text-white shadow-sticker"
                  : "bg-white/50 text-muted-brown hover:bg-white/80"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Items */}
        <div className="overflow-y-auto scroll-warm p-6 space-y-3">
          {filteredItems.map((item) => {
            const isBg = item.type === "background";
            const bgValue = item.value as ShopBackground;
            const itemValue = item.value as ShopItem;
            const isPurchased = isBg ? purchasedBackgrounds.includes(bgValue) : purchasedItems.includes(itemValue);
            const isActive = isBg && activeBackground === bgValue;
            const canAfford = tokens >= item.cost;
            const disabled = !isPurchased && !canAfford;
            const Icon = item.icon;
            const isMasterpiece = item.value === "generate-masterpiece";

            return (
              <motion.div
                key={item.id}
                layout
                className={`relative bg-white/70 rounded-2xl border-2 p-4 transition-all duration-200 ${
                  isActive ? "border-accent-sage shadow-glow-sage" : isPurchased ? "border-accent-sage/40" : disabled ? "border-sand/40 opacity-60" : "border-sand/50 hover:border-accent-amber/40"
                }`}
              >
                {item.badge && (
                  <div className="absolute -top-2 right-3 bg-gradient-to-r from-accent-rose to-accent-coral text-white text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full shadow-sticker">
                    {item.badge}
                  </div>
                )}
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
                        isMasterpiece ? (
                          <button
                            onClick={() => handlePurchase(item)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium rounded-full px-4 py-2 bg-gradient-to-r from-purple-500 to-fuchsia-600 text-white hover:shadow-glow-rose transition-all"
                          >
                            <Sparkles size={14} /> Generate
                          </button>
                        ) : (
                          <button
                            onClick={() => handlePurchase(item)}
                            className={`inline-flex items-center gap-1.5 text-sm font-medium rounded-full px-4 py-2 transition-all ${
                              isActive
                                ? "bg-accent-sage text-white"
                                : "bg-pastel-sage/40 text-accent-sage hover:bg-pastel-sage/60"
                            }`}
                          >
                            {isActive ? (<><Check size={14} /> Active</>) : isBg ? (<><Sparkles size={14} /> Activate</>) : (<><Check size={14} /> Owned</>)}
                          </button>
                        )
                      ) : isMasterpiece && generating ? (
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
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
