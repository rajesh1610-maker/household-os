'use client'

import React, { forwardRef } from 'react'
import { cn } from '@/lib/utils'
import { Search } from 'lucide-react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  error?: string
  variant?: 'default' | 'search'
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, error, variant, leftIcon, rightIcon, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
    const hasLeft = variant === 'search' || leftIcon
    const hasRight = rightIcon

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-stone-700">
            {label}
          </label>
        )}
        <div className="relative">
          {(variant === 'search' || leftIcon) && (
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-stone-400">
              {variant === 'search' ? <Search className="h-4 w-4" /> : leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full rounded-xl border bg-white text-stone-900 placeholder:text-stone-400',
              'text-sm px-3 py-2 transition-all duration-150',
              'focus:outline-none focus:ring-2 focus:ring-forest-600/20 focus:border-forest-600',
              error
                ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
                : 'border-stone-200 hover:border-stone-300',
              hasLeft && 'pl-9',
              hasRight && 'pr-9',
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-stone-400">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
        {helperText && !error && <p className="text-xs text-stone-400">{helperText}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  helperText?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, helperText, error, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-stone-700">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          rows={3}
          className={cn(
            'w-full rounded-xl border bg-white text-stone-900 placeholder:text-stone-400',
            'text-sm px-3 py-2 transition-all duration-150 resize-none',
            'focus:outline-none focus:ring-2 focus:ring-forest-600/20 focus:border-forest-600',
            error
              ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
              : 'border-stone-200 hover:border-stone-300',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        {helperText && !error && <p className="text-xs text-stone-400">{helperText}</p>}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  helperText?: string
  error?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, helperText, error, options, placeholder, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-stone-700">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl border bg-white text-stone-900',
            'text-sm px-3 py-2 transition-all duration-150 appearance-none cursor-pointer',
            'focus:outline-none focus:ring-2 focus:ring-forest-600/20 focus:border-forest-600',
            error
              ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
              : 'border-stone-200 hover:border-stone-300',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-red-500">{error}</p>}
        {helperText && !error && <p className="text-xs text-stone-400">{helperText}</p>}
      </div>
    )
  }
)
Select.displayName = 'Select'
