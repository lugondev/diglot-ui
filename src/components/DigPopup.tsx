import React, {useState} from 'react'
import {X, Pickaxe, Gem, Coins, Mountain} from 'lucide-react'
import {cn} from '../lib/utils'
import {GridCell, BiomeType} from '../lib/types'
import {GAME_CONFIG, PIXEL_SPRITES} from '../lib/constants'

interface DigPopupProps {
	/** The cell being dug */
	cell: GridCell
	/** Position of the cell for popup placement */
	position: {x: number; y: number}
	/** Whether the popup is visible */
	isVisible: boolean
	/** Callback when starting to dig */
	onStartDig: () => void
	/** Callback when closing popup */
	onClose: () => void
	/** Whether digging animation is in progress */
	isDigging: boolean
}

/**
 * Popup component that appears when clicking on a cell
 * Shows cell information and provides dig action
 */
export function DigPopup({cell, position, isVisible, onStartDig, onClose, isDigging}: DigPopupProps) {
	const [isAnimating, setIsAnimating] = useState(false)

	// Debug logging
	console.log('🔍 DigPopup render:', {
		isVisible,
		cell,
		position,
		isDigging,
		cellBiome: cell?.biome,
	})

	if (!isVisible) {
		console.log('🔍 DigPopup not visible, returning null')
		return null
	}

	const biome = cell.biome as BiomeType
	const biomeConfig = GAME_CONFIG.BIOMES[biome]

	console.log('🔍 DigPopup biome config:', {biome, biomeConfig})

	/**
	 * Handle start digging with animation trigger
	 */
	const handleStartDig = () => {
		setIsAnimating(true)
		onStartDig()

		// Reset animation state after dig completes
		setTimeout(() => {
			setIsAnimating(false)
		}, 3000)
	}

	/**
	 * Get potential items that can be found in this biome
	 */
	const getPotentialItems = () => {
		const items = []

		// Check if biomeConfig and contentProbabilities exist
		if (!biomeConfig || !biomeConfig.contentProbabilities) {
			console.warn('🔍 DigPopup: Missing biomeConfig or contentProbabilities', {biomeConfig, biome})
			return items
		}

		const probabilities = biomeConfig.contentProbabilities
		console.log('🔍 DigPopup: Content probabilities:', probabilities)

		if (probabilities.stone > 0) {
			items.push({name: 'Stone', icon: Mountain, chance: probabilities.stone})
		}
		if (probabilities.gold > 0) {
			items.push({name: 'Gold', icon: Coins, chance: probabilities.gold})
		}
		if (probabilities.diamond > 0) {
			items.push({name: 'Diamond', icon: Gem, chance: probabilities.diamond})
		}
		if (probabilities.coal > 0) {
			items.push({name: 'Coal', icon: Mountain, chance: probabilities.coal})
		}
		if (probabilities.emerald > 0) {
			items.push({name: 'Emerald', icon: Gem, chance: probabilities.emerald})
		}
		if (probabilities.ruby > 0) {
			items.push({name: 'Ruby', icon: Gem, chance: probabilities.ruby})
		}

		return items
	}

	const potentialItems = getPotentialItems()

	try {
		return (
			<div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm'>
				<div
					className={cn('relative bg-gradient-to-br from-amber-50 to-orange-100 rounded-xl shadow-2xl border-2 border-amber-200 p-6 max-w-md w-full mx-4', 'transform transition-all duration-300', isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0')}
					style={{
						animation: isVisible ? 'popupSlideIn 0.3s ease-out' : undefined,
					}}>
					{/* Close button */}
					<button onClick={onClose} className='absolute top-3 right-3 p-1 rounded-full hover:bg-amber-200 transition-colors' disabled={isDigging}>
						<X className='w-5 h-5 text-amber-700' />
					</button>

					{/* Header */}
					<div className='text-center mb-4'>
						<div className='text-3xl mb-2'>{biomeConfig.emoji}</div>
						<h2 className='text-xl font-bold text-amber-800'>{biomeConfig.name} Land</h2>
						<p className='text-sm text-amber-600 mt-1'>
							Position: ({position.x}, {position.y})
						</p>
					</div>

					{/* Cell status */}
					<div className='mb-4 p-3 bg-white/50 rounded-lg'>
						<div className='flex items-center justify-between text-sm'>
							<span className='text-amber-700'>Status:</span>
							<span className={cn('font-medium', cell.isDug ? 'text-green-600' : 'text-blue-600')}>{cell.isDug ? 'Dug' : 'Not dug'}</span>
						</div>
						{cell.content && cell.isDug && (
							<div className='bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-2 mt-2 border border-green-200'>
								<div className='flex items-center justify-between text-sm'>
									<span className='text-green-700 font-medium'>Found:</span>
									<div className='flex items-center gap-1'>
										<span className='text-sm'>{PIXEL_SPRITES[cell.content.type]?.emoji || '📦'}</span>
										<span className='font-medium text-green-600 capitalize'>{cell.content.type === 'stone' ? 'Stone' : cell.content.type === 'gold' ? 'Gold' : cell.content.type === 'diamond' ? 'Diamond' : cell.content.type === 'coal' ? 'Coal' : cell.content.type === 'emerald' ? 'Emerald' : cell.content.type === 'ruby' ? 'Ruby' : cell.content.type}</span>
									</div>
								</div>
							</div>
						)}
					</div>

					{/* Potential items */}
					{!cell.isDug && potentialItems.length > 0 && (
						<div className='mb-4'>
							<h3 className='text-sm font-semibold text-amber-800 mb-2'>Possible finds:</h3>
							<div className='grid grid-cols-2 gap-2'>
								{potentialItems.map((item, index) => {
									const IconComponent = item.icon
									return (
										<div key={index} className='flex items-center gap-2 p-2 bg-white/30 rounded-lg'>
											<IconComponent className='w-4 h-4 text-amber-600' />
											<span className='text-xs text-amber-700'>{item.name}</span>
											<span className='text-xs text-amber-500 ml-auto'>{Math.round(item.chance * 100)}%</span>
										</div>
									)
								})}
							</div>
						</div>
					)}

					{/* Action button */}
					<div className='text-center'>
						{!cell.isDug ? (
							<button onClick={handleStartDig} disabled={isDigging || isAnimating} className={cn('w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-200', 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600', 'shadow-lg hover:shadow-xl transform hover:scale-105', 'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none', isDigging && 'animate-pulse')}>
								<div className='flex items-center justify-center gap-2'>
									<Pickaxe className={cn('w-5 h-5', isDigging && 'animate-bounce')} />
									{isDigging ? 'Digging...' : 'Start digging!'}
								</div>
							</button>
						) : (
							<div className='text-center'>
								<p className='text-sm text-amber-600 mb-3'>This cell has already been dug!</p>

								{/* Dig Results Section */}
								<div className='bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg p-3 border border-amber-200'>
									<h4 className='text-sm font-semibold text-amber-800 mb-2 flex items-center justify-center gap-1'>
										<Gem className='w-4 h-4' />
										Dig Results
									</h4>

									{cell.content && cell.content.type !== 'empty' ? (
										<div className='space-y-2'>
											{/* Item found */}
											<div className='flex items-center justify-between bg-white rounded-md p-2 border border-amber-100'>
												<div className='flex items-center gap-2'>
													<span className='text-lg'>{PIXEL_SPRITES[cell.content.type]?.emoji || '📦'}</span>
													<div className='text-left'>
														<p className='text-sm font-medium text-gray-800 capitalize'>{cell.content.type === 'stone' ? 'Stone' : cell.content.type === 'gold' ? 'Gold' : cell.content.type === 'diamond' ? 'Diamond' : cell.content.type === 'coal' ? 'Coal' : cell.content.type === 'emerald' ? 'Emerald' : cell.content.type === 'ruby' ? 'Ruby' : cell.content.type}</p>
														{cell.content.rarity && <p className='text-xs text-gray-500 capitalize'>Rarity: {cell.content.rarity === 'common' ? 'Common' : cell.content.rarity === 'uncommon' ? 'Uncommon' : cell.content.rarity === 'rare' ? 'Rare' : cell.content.rarity === 'legendary' ? 'Legendary' : cell.content.rarity}</p>}
													</div>
												</div>
												<div className='text-right'>
													<div className='flex items-center gap-1 text-amber-600'>
														<Coins className='w-3 h-3' />
														<span className='text-sm font-semibold'>+{cell.content.value}</span>
													</div>
													<p className='text-xs text-gray-500'>points</p>
												</div>
											</div>
										</div>
									) : (
										<div className='flex items-center justify-center gap-2 bg-gray-50 rounded-md p-3 border border-gray-200'>
											<span className='text-lg'>⬛</span>
											<div className='text-center'>
												<p className='text-sm text-gray-600'>Nothing found</p>
												<p className='text-xs text-gray-500'>Empty cell</p>
											</div>
										</div>
									)}
								</div>
							</div>
						)}
					</div>

					{/* Progress indicator when digging */}
					{isDigging && (
						<div className='mt-4'>
							<div className='w-full bg-amber-200 rounded-full h-2'>
								<div
									className='bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-3000 ease-out'
									style={{
										width: isDigging ? '100%' : '0%',
										animation: 'progressFill 3s ease-out forwards',
									}}
								/>
							</div>
							<p className='text-xs text-amber-600 text-center mt-1'>Digging... Please wait!</p>
						</div>
					)}
				</div>

				{/* Custom styles */}
				<style>{`
        @keyframes popupSlideIn {
          from {
            transform: translateY(-20px) scale(0.95);
            opacity: 0;
          }
          to {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }

        @keyframes progressFill {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>
			</div>
		)
	} catch (error) {
		console.error('🔍 DigPopup render error:', error)
		return (
			<div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm'>
				<div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded'>
					<strong>Error:</strong> An error occurred while displaying the popup. Please try again.
				</div>
			</div>
		)
	}
}
