'use client'

import { format, isValid, parse, parseISO } from 'date-fns'
import { CalendarDays } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from './button.jsx'
import { Calendar } from './calendar.jsx'
import { cn } from './cn.js'
import { Input } from './input.jsx'
import { Popover, PopoverContent, PopoverTrigger } from './popover.jsx'

const displayFormat = 'PPP'
const inputFormats = [displayFormat, 'P', 'M/d/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd']

function dateFromIso(value) {
  if (!value) return undefined
  const date = parseISO(value)
  return isValid(date) ? date : undefined
}

function dateFromText(value) {
  const text = value.trim()
  if (!text) return undefined
  for (const dateFormat of inputFormats) {
    const date = parse(text, dateFormat, new Date())
    if (isValid(date) && format(date, dateFormat).toLowerCase() === text.toLowerCase()) return date
  }
  return undefined
}

const toIsoDate = (date) => (date ? format(date, 'yyyy-MM-dd') : '')
const toText = (value) => {
  const date = dateFromIso(value)
  return date ? format(date, displayFormat) : ''
}

/**
 * A date typed or picked from a calendar. `value`, `min` and `max` are `yyyy-MM-dd`, and `onChange` gets the same ('' while there is no
 * date). Typed text that is not a date from `min` to `max` marks the field invalid and changes nothing. `label` names the field. `compact` draws it for a cell of a spreadsheet.
 */
export function DatePicker({ value = '', onChange, label, name, required = false, min, max, placeholder = 'Select date', compact = false, className, inputClassName }) {
  const inputRef = useRef(null)
  const previousValue = useRef(value)
  const [text, setText] = useState(() => toText(value))
  const [open, setOpen] = useState(false)
  const [left, setLeft] = useState(false)

  useEffect(() => {
    if (value !== previousValue.current) {
      previousValue.current = value
      setText(toText(value))
    }
  }, [value])

  const selectedDate = dateFromIso(value)
  const minDate = dateFromIso(min)
  const maxDate = dateFromIso(max)
  const outOfRange = (date) => Boolean((minDate && date < minDate) || (maxDate && date > maxDate))

  function errorIn(someText) {
    if (!someText) return ''
    const date = dateFromText(someText)
    if (!date) return 'Enter a valid date.'
    return outOfRange(date) ? 'Date is out of range.' : ''
  }

  const error = errorIn(text)
  useEffect(() => inputRef.current?.setCustomValidity(error), [error])

  function updateText(nextText) {
    setText(nextText)
    setLeft(false)
    // Half-typed text is not "no date": only an empty field is.
    if (errorIn(nextText)) return
    const isoDate = toIsoDate(dateFromText(nextText))
    if (isoDate !== previousValue.current) {
      previousValue.current = isoDate
      onChange(isoDate)
    }
  }

  function selectDate(date) {
    const isoDate = toIsoDate(date)
    previousValue.current = isoDate
    setText(toText(isoDate))
    onChange(isoDate)
    setOpen(false)
  }

  return (
    <div data-slot="date-picker" className={cn('relative w-full', className)}>
      <Input
        ref={inputRef}
        name={name}
        type="text"
        aria-label={label}
        autoComplete="off"
        placeholder={placeholder}
        required={required}
        value={text}
        onChange={(event) => updateText(event.target.value)}
        onBlur={() => setLeft(true)}
        aria-invalid={(left && Boolean(error)) || undefined}
        className={cn('aria-invalid:border-destructive', compact ? 'h-[35px] rounded-none border-transparent bg-transparent px-2 pr-8 py-1 text-xs shadow-none focus-visible:ring-0' : 'pr-10', inputClassName)}
      />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button className={cn('absolute right-0 top-0 text-muted-foreground', compact && 'size-[35px]')} type="button" variant="ghost" size="icon" aria-label={`Choose ${label || 'date'}`}>
            <CalendarDays aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            defaultMonth={selectedDate}
            selected={selectedDate}
            onSelect={selectDate}
            disabled={outOfRange}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
