/**
 * Hook for managing player inventory and pickaxe system
 */

import { useState, useEffect } from 'react';
import { PlayerInventory, Pickaxe } from '../lib/types';
import { PICKAXE_TYPES, SHOP_CONFIG } from '../lib/constants';

const INVENTORY_STORAGE_KEY = 'pixel-mining-inventory';

/**
 * Create a default pickaxe instance
 */
const createPickaxe = (type: 'basic' | 'iron' | 'diamond', id?: string): Pickaxe => {
  const pickaxeType = PICKAXE_TYPES[type.toUpperCase() as keyof typeof PICKAXE_TYPES];
  return {
    id: id || `${type}-${Date.now()}`,
    type,
    name: pickaxeType.name,
    durability: pickaxeType.durability,
    maxDurability: pickaxeType.durability,
    efficiency: pickaxeType.efficiency,
    cost: pickaxeType.cost,
    emoji: pickaxeType.emoji,
    color: pickaxeType.color,
  };
};

/**
 * Create default inventory with basic pickaxe
 */
const createDefaultInventory = (): PlayerInventory => {
  const basicPickaxe = createPickaxe('basic', 'starter-basic');
  return {
    coins: 0,
    currentPickaxe: basicPickaxe,
    ownedPickaxes: [basicPickaxe],
  };
};

export const usePlayerInventory = () => {
  const [inventory, setInventory] = useState<PlayerInventory>(createDefaultInventory);

  /**
   * Load inventory from localStorage on mount
   */
  useEffect(() => {
    const savedInventory = localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (savedInventory) {
      try {
        const parsed = JSON.parse(savedInventory);
        setInventory(parsed);
      } catch (error) {
        console.error('Failed to load inventory:', error);
        setInventory(createDefaultInventory());
      }
    }
  }, []);

  /**
   * Save inventory to localStorage whenever it changes
   */
  useEffect(() => {
    localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
  }, [inventory]);

  /**
   * Add coins to player inventory
   */
  const addCoins = (amount: number) => {
    setInventory(prev => ({
      ...prev,
      coins: prev.coins + amount,
    }));
  };

  /**
   * Convert items found to coins
   */
  const convertItemsToCoins = (gold: number, diamonds: number): number => {
    return (gold * SHOP_CONFIG.CURRENCY_CONVERSION.GOLD_TO_COINS) + 
           (diamonds * SHOP_CONFIG.CURRENCY_CONVERSION.DIAMOND_TO_COINS);
  };

  /**
   * Check if player can afford an item
   */
  const canAfford = (cost: number): boolean => {
    return inventory.coins >= cost;
  };

  /**
   * Buy a new pickaxe
   */
  const buyPickaxe = (type: 'basic' | 'iron' | 'diamond'): boolean => {
    const pickaxeType = PICKAXE_TYPES[type.toUpperCase() as keyof typeof PICKAXE_TYPES];
    
    if (!canAfford(pickaxeType.cost)) {
      return false;
    }

    const newPickaxe = createPickaxe(type);
    
    setInventory(prev => ({
      ...prev,
      coins: prev.coins - pickaxeType.cost,
      ownedPickaxes: [...prev.ownedPickaxes, newPickaxe],
    }));

    return true;
  };

  /**
   * Repair a pickaxe
   */
  const repairPickaxe = (pickaxeId: string): boolean => {
    const pickaxe = inventory.ownedPickaxes.find(p => p.id === pickaxeId);
    if (!pickaxe) return false;

    const repairCost = Math.ceil(pickaxe.cost * SHOP_CONFIG.REPAIR_COST_MULTIPLIER);
    
    if (!canAfford(repairCost)) {
      return false;
    }

    setInventory(prev => ({
      ...prev,
      coins: prev.coins - repairCost,
      ownedPickaxes: prev.ownedPickaxes.map(p => 
        p.id === pickaxeId 
          ? { ...p, durability: p.maxDurability }
          : p
      ),
      currentPickaxe: prev.currentPickaxe.id === pickaxeId 
        ? { ...prev.currentPickaxe, durability: prev.currentPickaxe.maxDurability }
        : prev.currentPickaxe,
    }));

    return true;
  };

  /**
   * Switch to a different pickaxe
   */
  const switchPickaxe = (pickaxeId: string): boolean => {
    const pickaxe = inventory.ownedPickaxes.find(p => p.id === pickaxeId);
    if (!pickaxe) return false;

    setInventory(prev => ({
      ...prev,
      currentPickaxe: pickaxe,
    }));

    return true;
  };

  /**
   * Use current pickaxe (reduce durability)
   */
  const usePickaxe = (): boolean => {
    if (inventory.currentPickaxe.durability <= 0) {
      return false;
    }

    setInventory(prev => {
      const updatedPickaxe = {
        ...prev.currentPickaxe,
        durability: prev.currentPickaxe.durability - 1,
      };

      return {
        ...prev,
        currentPickaxe: updatedPickaxe,
        ownedPickaxes: prev.ownedPickaxes.map(p => 
          p.id === updatedPickaxe.id ? updatedPickaxe : p
        ),
      };
    });

    return true;
  };

  /**
   * Check if current pickaxe is broken
   */
  const isPickaxeBroken = (): boolean => {
    return inventory.currentPickaxe.durability <= 0;
  };

  /**
   * Get pickaxe efficiency multiplier
   */
  const getEfficiency = (): number => {
    return inventory.currentPickaxe.efficiency;
  };

  return {
    inventory,
    addCoins,
    convertItemsToCoins,
    canAfford,
    buyPickaxe,
    repairPickaxe,
    switchPickaxe,
    usePickaxe,
    isPickaxeBroken,
    getEfficiency,
  };
};