/**
 * Welcome Screen Component - Enhanced onboarding experience
 */

import React from 'react'
import {cn} from '../lib/utils'

interface WelcomeScreenProps {
	onStartTutorial: () => void
	onQuickStart: () => void
	onViewGuide: () => void
	isVisible: boolean
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({onStartTutorial, onQuickStart, onViewGuide, isVisible}) => {
	if (!isVisible) return null

	return (
		<div className='fixed inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 z-50 flex items-center justify-center'>
			{/* Animated background particles */}
			<div className='absolute inset-0 overflow-hidden'>
				{[...Array(20)].map((_, i) => (
					<div
						key={i}
						className='absolute w-2 h-2 bg-white rounded-full opacity-20 animate-pulse'
						style={{
							left: `${Math.random() * 100}%`,
							top: `${Math.random() * 100}%`,
							animationDelay: `${Math.random() * 2}s`,
							animationDuration: `${2 + Math.random() * 2}s`,
						}}
					/>
				))}
			</div>

			<div className='relative z-10 max-w-2xl mx-auto px-8 text-center'>
				{/* Logo/Title */}
				<div className='mb-8'>
					<h1 className='text-6xl font-bold text-white mb-4 tracking-tight'>
						🎮 <span className='bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent'>Pixel Mining</span>
					</h1>
					<p className='text-xl text-blue-200 mb-2'>Explore the exciting world of pixel mining</p>
					<p className='text-lg text-blue-300'>Find treasures, build structures and conquer new territories!</p>
				</div>

				{/* Game preview/features */}
				<div className='mb-8 grid grid-cols-3 gap-4 text-center'>
					<div className='bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm'>
						<div className='text-3xl mb-2'>⛏️</div>
						<h3 className='text-white font-semibold mb-1'>Mining</h3>
						<p className='text-blue-200 text-sm'>Find gold, diamonds and much more</p>
					</div>
					<div className='bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm'>
						<div className='text-3xl mb-2'>🏗️</div>
						<h3 className='text-white font-semibold mb-1'>Building</h3>
						<p className='text-blue-200 text-sm'>Create storage, workshops and towers</p>
					</div>
					<div className='bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm'>
						<div className='text-3xl mb-2'>🌍</div>
						<h3 className='text-white font-semibold mb-1'>Explore</h3>
						<p className='text-blue-200 text-sm'>4 biomes with different discovery rates</p>
					</div>
				</div>

				{/* Action buttons */}
				<div className='space-y-4'>
					<button onClick={onStartTutorial} className={cn('w-full max-w-md mx-auto block', 'bg-gradient-to-r from-green-500 to-emerald-600', 'text-white font-bold text-lg py-4 px-8 rounded-xl', 'hover:from-green-600 hover:to-emerald-700', 'transform hover:scale-105 transition-all duration-200', 'shadow-lg hover:shadow-xl', 'border-2 border-green-400')}>
						<div className='flex items-center justify-center space-x-3'>
							<span className='text-2xl'>🆕</span>
							<div className='text-left'>
								<div>New Player</div>
								<div className='text-sm text-green-100'>Start with guided tutorial</div>
							</div>
						</div>
					</button>

					<button onClick={onQuickStart} className={cn('w-full max-w-md mx-auto block', 'bg-gradient-to-r from-blue-500 to-cyan-600', 'text-white font-bold text-lg py-4 px-8 rounded-xl', 'hover:from-blue-600 hover:to-cyan-700', 'transform hover:scale-105 transition-all duration-200', 'shadow-lg hover:shadow-xl', 'border-2 border-blue-400')}>
						<div className='flex items-center justify-center space-x-3'>
							<span className='text-2xl'>🎯</span>
							<div className='text-left'>
								<div>Quick Start</div>
								<div className='text-sm text-blue-100'>Skip tutorial, jump right in</div>
							</div>
						</div>
					</button>

					<button onClick={onViewGuide} className={cn('w-full max-w-md mx-auto block', 'bg-gradient-to-r from-purple-500 to-pink-600', 'text-white font-bold text-lg py-4 px-8 rounded-xl', 'hover:from-purple-600 hover:to-pink-700', 'transform hover:scale-105 transition-all duration-200', 'shadow-lg hover:shadow-xl', 'border-2 border-purple-400')}>
						<div className='flex items-center justify-center space-x-3'>
							<span className='text-2xl'>📚</span>
							<div className='text-left'>
								<div>View Guide</div>
								<div className='text-sm text-purple-100'>Read how to play before starting</div>
							</div>
						</div>
					</button>
				</div>

				{/* Additional info */}
				<div className='mt-8 text-center'>
					<p className='text-blue-300 text-sm mb-2'>💡 Tip: You can press "H" key anytime to view help</p>
					<p className='text-blue-400 text-xs'>Game works best on desktop with keyboard</p>
				</div>

				{/* Version info */}
				<div className='mt-6 text-center'>
					<p className='text-blue-500 text-xs'>Pixel Mining Game v2.0 - Enhanced UX Edition</p>
				</div>
			</div>

			{/* Decorative elements */}
			<div className='absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent opacity-50' />
			<div className='absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-yellow-400 to-transparent opacity-10 rounded-full blur-3xl' />
			<div className='absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-purple-400 to-transparent opacity-10 rounded-full blur-3xl' />
		</div>
	)
}
