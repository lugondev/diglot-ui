import React, {useState} from 'react'
import {cn} from '@/lib/utils'
import {TooltipWrapper} from './TooltipWrapper'
import {TOOLTIP_CONTENT} from '@/lib/tooltipContent'

interface FloatingActionPanelProps {
	// Auto-dig controls
	autoDigMode: boolean
	onToggleAutoDig: () => void

	// Batch mode controls
	batchMode: boolean
	onToggleBatchMode: () => void

	// Build mode controls
	buildMode: boolean
	onToggleBuildMode: () => void

	// Game state
	gameStatus: 'playing' | 'paused' | 'finished'
	onPause: () => void
	onReset: () => void

	// Help
	onShowHelp: () => void

	// Tooltip functions
	showTooltip: (content: string, element: HTMLElement) => void
	hideTooltip: (delay?: number) => void
}

/**
 * Floating action panel with essential game controls
 * Provides quick access to key features with visual indicators
 */
export const FloatingActionPanel: React.FC<FloatingActionPanelProps> = ({autoDigMode, onToggleAutoDig, batchMode, onToggleBatchMode, buildMode, onToggleBuildMode, gameStatus, onPause, onReset, onShowHelp, showTooltip, hideTooltip}) => {
	const [isExpanded, setIsExpanded] = useState(false)

	const isPlaying = gameStatus === 'playing'
	const isPaused = gameStatus === 'paused'

	return (
		<div className='fixed bottom-6 right-6 z-40'>
			{/* Main Action Button */}
			<div className='relative'>
				<button onClick={() => setIsExpanded(!isExpanded)} className={cn('w-14 h-14 rounded-full shadow-lg transition-all duration-300', 'flex items-center justify-center text-2xl', 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700', 'border-2 border-white/20', isExpanded && 'rotate-45')}>
					{isExpanded ? '✕' : '⚡'}
				</button>

				{/* Expanded Action Buttons */}
				{isExpanded && (
					<div className='absolute bottom-16 right-0 space-y-3 animate-in slide-in-from-bottom-2 duration-300'>
						{/* Auto Dig Button */}
						<TooltipWrapper content={TOOLTIP_CONTENT.AUTO_DIG} showTooltip={showTooltip} hideTooltip={hideTooltip}>
							<button
								onClick={() => {
									onToggleAutoDig()
									setIsExpanded(false)
								}}
								disabled={!isPlaying}
								className={cn('w-12 h-12 rounded-full shadow-lg transition-all duration-200', 'flex items-center justify-center text-lg', 'border-2 border-white/20', autoDigMode ? 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700' : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700', !isPlaying && 'opacity-50 cursor-not-allowed')}>
								{autoDigMode ? '⏹️' : '⚡'}
							</button>
						</TooltipWrapper>

						{/* Batch Mode Button */}
						<TooltipWrapper content={TOOLTIP_CONTENT.BATCH_MODE} showTooltip={showTooltip} hideTooltip={hideTooltip}>
							<button
								onClick={() => {
									onToggleBatchMode()
									setIsExpanded(false)
								}}
								disabled={!isPlaying}
								className={cn('w-12 h-12 rounded-full shadow-lg transition-all duration-200', 'flex items-center justify-center text-lg', 'border-2 border-white/20', batchMode ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700' : 'bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700', !isPlaying && 'opacity-50 cursor-not-allowed')}>
								📦
							</button>
						</TooltipWrapper>

						{/* Build Mode Button */}
						<TooltipWrapper content={TOOLTIP_CONTENT.BUILD_MODE} showTooltip={showTooltip} hideTooltip={hideTooltip}>
							<button
								onClick={() => {
									onToggleBuildMode()
									setIsExpanded(false)
								}}
								disabled={!isPlaying}
								className={cn('w-12 h-12 rounded-full shadow-lg transition-all duration-200', 'flex items-center justify-center text-lg', 'border-2 border-white/20', buildMode ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700' : 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700', !isPlaying && 'opacity-50 cursor-not-allowed')}>
								🏗️
							</button>
						</TooltipWrapper>

						{/* Pause/Resume Button */}
						<TooltipWrapper content={isPaused ? 'Resume game' : 'Pause game'} showTooltip={showTooltip} hideTooltip={hideTooltip}>
							<button
								onClick={() => {
									onPause()
									setIsExpanded(false)
								}}
								className={cn('w-12 h-12 rounded-full shadow-lg transition-all duration-200', 'flex items-center justify-center text-lg', 'border-2 border-white/20', 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700')}>
								{isPaused ? '▶️' : '⏸️'}
							</button>
						</TooltipWrapper>

						{/* Help Button */}
						<TooltipWrapper content='View guide and help' showTooltip={showTooltip} hideTooltip={hideTooltip}>
							<button
								onClick={() => {
									onShowHelp()
									setIsExpanded(false)
								}}
								className={cn('w-12 h-12 rounded-full shadow-lg transition-all duration-200', 'flex items-center justify-center text-lg', 'border-2 border-white/20', 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700')}>
								❓
							</button>
						</TooltipWrapper>

						{/* Reset Button */}
						<TooltipWrapper content='Restart game' showTooltip={showTooltip} hideTooltip={hideTooltip}>
							<button
								onClick={() => {
									if (confirm('Are you sure you want to restart the game?')) {
										onReset()
										setIsExpanded(false)
									}
								}}
								className={cn('w-12 h-12 rounded-full shadow-lg transition-all duration-200', 'flex items-center justify-center text-lg', 'border-2 border-white/20', 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700')}>
								🔄
							</button>
						</TooltipWrapper>
					</div>
				)}

				{/* Status Indicators */}
				<div className='absolute -top-2 -left-2 space-y-1'>
					{autoDigMode && <div className='w-4 h-4 bg-orange-500 rounded-full border-2 border-white animate-pulse' />}
					{batchMode && <div className='w-4 h-4 bg-cyan-500 rounded-full border-2 border-white animate-pulse' />}
					{buildMode && <div className='w-4 h-4 bg-purple-500 rounded-full border-2 border-white animate-pulse' />}
				</div>
			</div>
		</div>
	)
}

export default FloatingActionPanel
