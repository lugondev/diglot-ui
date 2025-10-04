/**
 * Shop component for purchasing and repairing pickaxes
 * Retro 8-bit pixel art styling
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { PIXEL_CLASSES, PICKAXE_TYPES, SHOP_CONFIG } from '../lib/constants';
import { usePlayerInventory } from '../hooks/usePlayerInventory';
import PixelButton from '../components/PixelButton';
import { ShopItem, Pickaxe } from '../lib/types';
import { SEOMetaManager } from '../components/SEOMetaManager';

export const Shop: React.FC = () => {
  const { inventory, buyPickaxe, repairPickaxe, canAfford } = usePlayerInventory();
  const [feedback, setFeedback] = useState<string>('');

  /**
   * Generate shop items for pickaxes
   */
  const generateShopItems = (): ShopItem[] => {
    const items: ShopItem[] = [];
    
    // Add pickaxe purchase options
    Object.values(PICKAXE_TYPES).forEach(pickaxeType => {
      if (pickaxeType.id !== 'basic') { // Basic pickaxe is free starter
        items.push({
          id: `buy-${pickaxeType.id}`,
          type: 'pickaxe',
          name: pickaxeType.name,
          description: `Durability: ${pickaxeType.durability} | Efficiency: ${pickaxeType.efficiency}x`,
          cost: pickaxeType.cost,
          emoji: pickaxeType.emoji,
          pickaxeType: pickaxeType.id as 'basic' | 'iron' | 'diamond',
        });
      }
    });

    // Add repair options for owned pickaxes
    inventory.ownedPickaxes.forEach(pickaxe => {
      if (pickaxe.durability < pickaxe.maxDurability) {
        const repairCost = Math.ceil(pickaxe.cost * SHOP_CONFIG.REPAIR_COST_MULTIPLIER);
        items.push({
          id: `repair-${pickaxe.id}`,
          type: 'repair',
          name: `Repair ${pickaxe.name}`,
          description: `Restore to full durability (${pickaxe.maxDurability})`,
          cost: repairCost,
          emoji: '🔧',
        });
      }
    });

    return items;
  };

  const shopItems = generateShopItems();

  /**
   * Handle purchasing an item
   */
  const handlePurchase = (item: ShopItem) => {
    let success = false;
    
    if (item.type === 'pickaxe' && item.pickaxeType) {
      success = buyPickaxe(item.pickaxeType);
      if (success) {
        setFeedback(`✅ Purchased ${item.name}!`);
      } else {
        setFeedback(`❌ Not enough coins for ${item.name}`);
      }
    } else if (item.type === 'repair') {
      const pickaxeId = item.id.replace('repair-', '');
      success = repairPickaxe(pickaxeId);
      if (success) {
        setFeedback(`✅ Repaired pickaxe!`);
      } else {
        setFeedback(`❌ Not enough coins for repair`);
      }
    }

    // Clear feedback after 3 seconds
    if (success || !success) { // Always clear feedback
      setTimeout(() => setFeedback(''), 3000);
    }
  };

  /**
   * Check if player already owns a pickaxe type
   */
  const ownsPickaxeType = (type: string): boolean => {
    return inventory.ownedPickaxes.some(p => p.type === type);
  };

  return (
    <>
      <SEOMetaManager pageType="shop" />
      <div className="min-h-screen bg-pixel-sky p-4">
      {/* Retro Background Pattern */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="w-full h-full" style={{
          backgroundImage: `repeating-conic-gradient(#000 0% 25%, transparent 0% 50%) 50% / 20px 20px`,
        }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className={cn(PIXEL_CLASSES.PANEL, 'text-center mb-6')}>
          <h1 className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-gold mb-2')}>
            🏪 PICKAXE SHOP
          </h1>
          <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
            Buy new pickaxes or repair your existing ones!
          </div>
        </div>

        {/* Player Currency */}
        <div className={cn(PIXEL_CLASSES.PANEL, 'mb-6')}>
          <div className="flex items-center justify-between">
            <div className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white')}>
              💰 Coins: <span className="text-pixel-gold font-bold">{inventory.coins}</span>
            </div>
            <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              Current: {inventory.currentPickaxe.emoji} {inventory.currentPickaxe.name} ({inventory.currentPickaxe.durability}/{inventory.currentPickaxe.maxDurability})
            </div>
          </div>
        </div>

        {/* Feedback Message */}
        {feedback && (
          <div className={cn(PIXEL_CLASSES.PANEL, 'mb-6 text-center')}>
            <div className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white')}>
              {feedback}
            </div>
          </div>
        )}

        {/* Shop Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {shopItems.map(item => {
            const isOwned = item.type === 'pickaxe' && item.pickaxeType && ownsPickaxeType(item.pickaxeType);
            const canAffordItem = canAfford(item.cost);
            
            return (
              <div key={item.id} className={cn(PIXEL_CLASSES.PANEL, 'space-y-3')}>
                <div className="text-center">
                  <div className="text-4xl mb-2">{item.emoji}</div>
                  <h3 className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white font-bold')}>
                    {item.name}
                  </h3>
                  <p className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-stone-light')}>
                    {item.description}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-center')}>
                    <span className="text-pixel-white">Price: </span>
                    <span className="text-pixel-gold font-bold">💰 {item.cost}</span>
                  </div>
                  
                  {isOwned ? (
                    <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-center text-pixel-green')}>
                      ✅ Owned
                    </div>
                  ) : (
                    <PixelButton 
                      variant="secondary"
                      className="w-full" 
                      disabled={!canAffordItem}
                      onClick={() => handlePurchase(item)}
                    >
                      {item.type === 'repair' ? '🔧 Repair' : '🛒 Buy'}
                      {!canAffordItem && ' (Can\'t Afford)'}
                    </PixelButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Show message if no items available */}
        {shopItems.length === 0 && (
          <div className={cn(PIXEL_CLASSES.PANEL, 'text-center mb-6')}>
            <div className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white')}>
              🎉 You own all available pickaxes and they're all in perfect condition!
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-center space-x-4">
          <Link to="/">
            <PixelButton variant="secondary">
              🏠 Home
            </PixelButton>
          </Link>
          <Link to="/game">
            <PixelButton variant="primary">
              ⛏️ Back to Mining
            </PixelButton>
          </Link>
        </div>
      </div>
      </div>
    </>
  );
};

export default Shop;