import React, {useRef} from 'react'

interface TooltipWrapperProps {
	content: string
	children: React.ReactElement
	showTooltip: (content: string, element: HTMLElement) => void
	hideTooltip: (delay?: number) => void
	disabled?: boolean
	delay?: number
}

/**
 * Wrapper component that adds tooltip functionality to any element
 * Handles mouse events and delegates to tooltip hook
 */
export const TooltipWrapper: React.FC<TooltipWrapperProps> = ({content, children, showTooltip, hideTooltip, disabled = false, delay = 500}) => {
	const timeoutRef = useRef<NodeJS.Timeout | null>(null)

	const handleMouseEnter = (event: React.MouseEvent<HTMLElement>) => {
		if (disabled || !content) return

		// Clear any existing timeout
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current)
		}

		// Show tooltip after delay
		timeoutRef.current = setTimeout(() => {
			showTooltip(content, event.currentTarget)
		}, delay)

		// Call original onMouseEnter if it exists
		if (children.props.onMouseEnter) {
			children.props.onMouseEnter(event)
		}
	}

	const handleMouseLeave = (event: React.MouseEvent<HTMLElement>) => {
		// Clear show timeout
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current)
			timeoutRef.current = null
		}

		// Hide tooltip with small delay
		hideTooltip(100)

		// Call original onMouseLeave if it exists
		if (children.props.onMouseLeave) {
			children.props.onMouseLeave(event)
		}
	}

	// Clone the child element and add mouse event handlers
	return React.cloneElement(children, {
		onMouseEnter: handleMouseEnter,
		onMouseLeave: handleMouseLeave,
	})
}

export default TooltipWrapper
