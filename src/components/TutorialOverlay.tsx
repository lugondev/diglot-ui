/**
 * Tutorial Overlay Component - Provides step-by-step guidance
 */

import React, {useEffect, useState, useRef} from 'react'
import {TutorialStep} from '../lib/tutorialTypes'
import {cn} from '../lib/utils'

interface TutorialOverlayProps {
	step: TutorialStep
	currentStepIndex: number
	totalSteps: number
	onNext: () => void
	onPrev: () => void
	onSkip: () => void
	onComplete: () => void
	isVisible: boolean
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({step, currentStepIndex, totalSteps, onNext, onPrev, onSkip, onComplete, isVisible}) => {
	const [targetElement, setTargetElement] = useState<HTMLElement | null>(null)
	const [tooltipPosition, setTooltipPosition] = useState({x: 0, y: 0})
	const overlayRef = useRef<HTMLDivElement>(null)

	// Find target element and calculate position
	useEffect(() => {
		if (!isVisible || !step.targetSelector) return

		const findTarget = () => {
			const element = document.querySelector(step.targetSelector) as HTMLElement
			if (element) {
				setTargetElement(element)
				calculateTooltipPosition(element)
			} else {
				// Retry after a short delay if element not found
				setTimeout(findTarget, 100)
			}
		}

		findTarget()
	}, [step.targetSelector, isVisible])

	const calculateTooltipPosition = (element: HTMLElement) => {
		const rect = element.getBoundingClientRect()
		const scrollX = window.pageXOffset || document.documentElement.scrollLeft
		const scrollY = window.pageYOffset || document.documentElement.scrollTop

		let x = 0
		let y = 0

		switch (step.position) {
			case 'top':
				x = rect.left + scrollX + rect.width / 2
				y = rect.top + scrollY - 20
				break
			case 'bottom':
				x = rect.left + scrollX + rect.width / 2
				y = rect.bottom + scrollY + 20
				break
			case 'left':
				x = rect.left + scrollX - 20
				y = rect.top + scrollY + rect.height / 2
				break
			case 'right':
				x = rect.right + scrollX + 20
				y = rect.top + scrollY + rect.height / 2
				break
		}

		setTooltipPosition({x, y})
	}

	// Handle keyboard navigation
	useEffect(() => {
		if (!isVisible) return

		const handleKeyPress = (event: KeyboardEvent) => {
			switch (event.key) {
				case 'Enter':
				case 'ArrowRight':
					event.preventDefault()
					if (currentStepIndex === totalSteps - 1) {
						onComplete()
					} else {
						onNext()
					}
					break
				case 'ArrowLeft':
					event.preventDefault()
					if (currentStepIndex > 0) {
						onPrev()
					}
					break
				case 'Escape':
					event.preventDefault()
					onSkip()
					break
			}
		}

		document.addEventListener('keydown', handleKeyPress)
		return () => document.removeEventListener('keydown', handleKeyPress)
	}, [isVisible, currentStepIndex, totalSteps, onNext, onPrev, onSkip, onComplete])

	if (!isVisible) return null

	const isLastStep = currentStepIndex === totalSteps - 1
	const isFirstStep = currentStepIndex === 0

	return (
		<>
			{/* Dark overlay */}
			<div ref={overlayRef} className='fixed inset-0 bg-black bg-opacity-75 z-40 transition-opacity duration-300' style={{pointerEvents: 'auto'}} />

			{/* Highlight target element */}
			{targetElement && step.highlightElement && (
				<div
					className='fixed z-50 pointer-events-none'
					style={{
						left: targetElement.getBoundingClientRect().left + window.pageXOffset - 4,
						top: targetElement.getBoundingClientRect().top + window.pageYOffset - 4,
						width: targetElement.getBoundingClientRect().width + 8,
						height: targetElement.getBoundingClientRect().height + 8,
						border: '3px solid #3B82F6',
						borderRadius: '8px',
						boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)',
						animation: 'pulse 2s infinite',
					}}
				/>
			)}

			{/* Tutorial tooltip */}
			<div
				className={cn('fixed z-50 bg-white rounded-lg shadow-2xl border-2 border-blue-500 max-w-sm', 'transform transition-all duration-300', step.position === 'top' && '-translate-x-1/2 -translate-y-full', step.position === 'bottom' && '-translate-x-1/2', step.position === 'left' && '-translate-x-full -translate-y-1/2', step.position === 'right' && '-translate-y-1/2')}
				style={{
					left: tooltipPosition.x,
					top: tooltipPosition.y,
					pointerEvents: 'auto',
				}}>
				{/* Arrow */}
				{step.showArrow && <div className={cn('absolute w-0 h-0 border-solid', step.position === 'top' && 'bottom-[-10px] left-1/2 transform -translate-x-1/2 border-l-[10px] border-r-[10px] border-t-[10px] border-l-transparent border-r-transparent border-t-blue-500', step.position === 'bottom' && 'top-[-10px] left-1/2 transform -translate-x-1/2 border-l-[10px] border-r-[10px] border-b-[10px] border-l-transparent border-r-transparent border-b-blue-500', step.position === 'left' && 'right-[-10px] top-1/2 transform -translate-y-1/2 border-t-[10px] border-b-[10px] border-l-[10px] border-t-transparent border-b-transparent border-l-blue-500', step.position === 'right' && 'left-[-10px] top-1/2 transform -translate-y-1/2 border-t-[10px] border-b-[10px] border-r-[10px] border-t-transparent border-b-transparent border-r-blue-500')} />}

				<div className='p-6'>
					{/* Header */}
					<div className='flex items-center justify-between mb-4'>
						<div className='flex items-center space-x-2'>
							<div className='w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold'>{currentStepIndex + 1}</div>
							<h3 className='text-lg font-bold text-gray-800'>{step.title}</h3>
						</div>
						<button onClick={onSkip} className='text-gray-400 hover:text-gray-600 text-xl' title='Skip tutorial (Esc)'>
							✕
						</button>
					</div>

					{/* Progress bar */}
					<div className='mb-4'>
						<div className='flex justify-between text-xs text-gray-500 mb-1'>
							<span>Progress</span>
							<span>
								{currentStepIndex + 1}/{totalSteps}
							</span>
						</div>
						<div className='w-full bg-gray-200 rounded-full h-2'>
							<div className='bg-blue-500 h-2 rounded-full transition-all duration-300' style={{width: `${((currentStepIndex + 1) / totalSteps) * 100}%`}} />
						</div>
					</div>

					{/* Content */}
					<div className='mb-6'>
						<p className='text-gray-700 leading-relaxed whitespace-pre-line'>{step.description}</p>
					</div>

					{/* Action buttons */}
					<div className='flex justify-between items-center'>
						<button onClick={onPrev} disabled={isFirstStep} className={cn('px-4 py-2 rounded-lg font-medium transition-colors', isFirstStep ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gray-200 text-gray-700 hover:bg-gray-300')}>
							← Previous
						</button>

						<div className='flex space-x-2'>
							<button onClick={onSkip} className='px-4 py-2 text-gray-500 hover:text-gray-700 font-medium'>
								Skip
							</button>

							<button onClick={isLastStep ? onComplete : onNext} className='px-6 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors'>
								{isLastStep ? 'Complete! 🎉' : 'Next →'}
							</button>
						</div>
					</div>

					{/* Keyboard hints */}
					<div className='mt-4 pt-4 border-t border-gray-200'>
						<p className='text-xs text-gray-500 text-center'>💡 Shortcuts: Enter/→ (next), ← (previous), Esc (skip)</p>
					</div>
				</div>
			</div>
		</>
	)
}

// Add CSS animation for pulse effect
const style = document.createElement('style')
style.textContent = `
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }
`
document.head.appendChild(style)
