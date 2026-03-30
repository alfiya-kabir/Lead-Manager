import { useState, useCallback, useEffect } from 'react'
import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card'
import { cn } from '@/lib/utils'

export interface FormStep {
  id: string
  title: string
  description?: string
  component: ReactNode
  isValid?: boolean
  canSkip?: boolean
  validationFn?: () => Promise<boolean> | boolean
}

interface MultiStepFormProps {
  steps: FormStep[]
  onComplete: () => void
  onStepChange?: (stepIndex: number, step: FormStep) => void
  allowBackNavigation?: boolean
  showProgressBar?: boolean
  showStepNumbers?: boolean
  className?: string
  stepClassName?: string
  navigationClassName?: string
  currentStep?: number
}

/**
 * MultiStepForm Component
 * A wizard-style form component with step navigation and progress tracking
 */
export function MultiStepForm({
  steps,
  onComplete,
  onStepChange,
  allowBackNavigation = true,
  showProgressBar = true,
  showStepNumbers = true,
  className,
  stepClassName,
  navigationClassName
}: MultiStepFormProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())
  const [isValidating, setIsValidating] = useState(false)

  const currentStep = steps[currentStepIndex]
  const isFirstStep = currentStepIndex === 0
  const isLastStep = currentStepIndex === steps.length - 1

  const handleNext = useCallback(async () => {
    if (!currentStep) return

    // Validate current step if validation function provided
    if (currentStep.validationFn) {
      setIsValidating(true)
      try {
        const isValid = await currentStep.validationFn()
        if (!isValid) {
          setIsValidating(false)
          return
        }
      } catch (error) {
        setIsValidating(false)
        return
      }
    }

    // Mark current step as completed
    setCompletedSteps(prev => new Set([...prev, currentStepIndex]))

    if (isLastStep) {
      onComplete()
    } else {
      const nextIndex = currentStepIndex + 1
      setCurrentStepIndex(nextIndex)
      onStepChange?.(nextIndex, steps[nextIndex])
    }

    setIsValidating(false)
  }, [currentStep, currentStepIndex, isLastStep, onComplete, onStepChange, steps])

  const handlePrevious = useCallback(() => {
    if (isFirstStep || !allowBackNavigation) return

    const prevIndex = currentStepIndex - 1
    setCurrentStepIndex(prevIndex)
    onStepChange?.(prevIndex, steps[prevIndex])
  }, [currentStepIndex, isFirstStep, allowBackNavigation, onStepChange, steps])

  const handleStepClick = useCallback((stepIndex: number) => {
    // Only allow navigation to completed steps or current step
    if (stepIndex <= currentStepIndex || completedSteps.has(stepIndex)) {
      setCurrentStepIndex(stepIndex)
      onStepChange?.(stepIndex, steps[stepIndex])
    }
  }, [currentStepIndex, completedSteps, onStepChange, steps])

  useEffect(() => {
    // Call onStepChange for initial step
    if (onStepChange && currentStep) {
      onStepChange(currentStepIndex, currentStep)
    }
  }, []) // Only on mount

  const progressPercentage = ((currentStepIndex + 1) / steps.length) * 100

  return (
    <div className={cn('w-full max-w-4xl mx-auto', className)}>
      {/* Progress Header */}
      <div className="mb-6">
        {showProgressBar && (
          <div className="mb-4">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-in-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-sm text-gray-600 dark:text-gray-400">
              <span>Step {currentStepIndex + 1} of {steps.length}</span>
              <span>{Math.round(progressPercentage)}% Complete</span>
            </div>
          </div>
        )}

        {/* Step Navigator */}
        <div className="flex items-center justify-center space-x-4 overflow-x-auto">
          {steps.map((step, index) => {
            const isCompleted = completedSteps.has(index)
            const isCurrent = index === currentStepIndex
            const isAccessible = index <= currentStepIndex || completedSteps.has(index)

            return (
              <button
                key={step.id}
                onClick={() => handleStepClick(index)}
                disabled={!isAccessible}
                className={cn(
                  'flex items-center space-x-2 px-3 py-2 rounded-lg transition-all',
                  'text-sm font-medium',
                  isCurrent && 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
                  isCompleted && !isCurrent && 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300',
                  !isCurrent && !isCompleted && isAccessible && 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400',
                  !isAccessible && 'opacity-50 cursor-not-allowed text-gray-400 dark:text-gray-600'
                )}
              >
                {showStepNumbers && (
                  <div className={cn(
                    'flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold',
                    isCurrent && 'bg-blue-600 text-white',
                    isCompleted && !isCurrent && 'bg-green-600 text-white',
                    !isCurrent && !isCompleted && 'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                  )}>
                    {isCompleted && !isCurrent ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      index + 1
                    )}
                  </div>
                )}
                <span className="hidden sm:inline">{step.title}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Step Content */}
      <Card className={cn('min-h-[400px]', stepClassName)}>
        <CardHeader>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            {currentStep.title}
          </h2>
          {currentStep.description && (
            <p className="text-gray-600 dark:text-gray-400">
              {currentStep.description}
            </p>
          )}
        </CardHeader>

        <CardContent className="flex-1">
          {currentStep.component}
        </CardContent>

        <CardFooter className={cn('flex justify-between', navigationClassName)}>
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={isFirstStep || !allowBackNavigation}
            className="flex items-center space-x-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </Button>

          <div className="flex items-center space-x-2">
            {currentStep.canSkip && !isLastStep && (
              <Button
                variant="ghost"
                onClick={() => handleNext()}
                className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              >
                Skip
              </Button>
            )}
            
            <Button
              onClick={handleNext}
              disabled={isValidating || (currentStep.isValid === false)}
              className="flex items-center space-x-2 min-w-[100px]"
            >
              {isValidating ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              ) : (
                <>
                  <span>{isLastStep ? 'Complete' : 'Next'}</span>
                  {!isLastStep && <ChevronRight className="w-4 h-4" />}
                </>
              )}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}

export default MultiStepForm