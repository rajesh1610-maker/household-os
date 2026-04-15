'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Mic, MicOff, Send, SkipForward, CheckCircle2,
  Package, Shield, Wrench, CreditCard, CheckSquare, FileText,
  Sparkles, Save, X, ChevronRight, AlertCircle, Volume2,
  RotateCcw, ArrowRight, HelpCircle, Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

// ─────────────────────────────────────────
// Types
// ─────────────────────────────────────────

interface Message {
  id: string
  role: 'assistant' | 'user'
  text: string
  category?: string
  isIntro?: boolean
}

interface ParsedFields {
  name?: string
  brand?: string
  price?: number
  amount?: number
  location?: string
  date?: string
  interval?: string
}

interface CapturedItem {
  id: string
  raw: string
  parsed: ParsedFields
}

type SectionKey = 'inventory' | 'warranties' | 'maintenance' | 'subscriptions' | 'tasks' | 'documents'

interface CapturedSection {
  key: SectionKey
  label: string
  icon: React.ReactNode
  color: string
  bg: string
  border: string
  items: CapturedItem[]
}

// ─────────────────────────────────────────
// Q&A Flow
// ─────────────────────────────────────────

interface Question {
  id: string
  category: SectionKey
  prompt: string
  followUp: string
  placeholder: string
  hint: string
}

const QUESTIONS: Question[] = [
  {
    id: 'q-inventory',
    category: 'inventory',
    prompt: "Let's start with what you own. Tell me about major appliances, electronics, furniture, or any valuables you want to track — brand, room, and rough value if you know it.",
    followUp: "Anything else in your home worth keeping a record of? Tools, sports equipment, office gear?",
    placeholder: "e.g. LG refrigerator in the kitchen, paid about $1,800 three years ago…",
    hint: "You can list multiple items separated by commas",
  },
  {
    id: 'q-warranties',
    category: 'warranties',
    prompt: "Nice list! Do any of those items have warranties still in effect? Tell me the item, who covers it, and roughly when it expires.",
    followUp: "Any extended warranties through retailers like Best Buy, Costco, or a home warranty plan?",
    placeholder: "e.g. LG fridge has a 5-year manufacturer warranty, expires March 2027…",
    hint: "Include the warranty provider if you remember it",
  },
  {
    id: 'q-maintenance',
    category: 'maintenance',
    prompt: "Now for regular home maintenance. What recurring tasks does your home need? Think HVAC filters, smoke detectors, gutters, pest control, water filters, lawn care…",
    followUp: "Any seasonal tasks — like winterizing pipes, checking the roof, or servicing the furnace?",
    placeholder: "e.g. Replace HVAC filter every 3 months, gutter cleaning twice a year…",
    hint: "Include how often each task needs to happen",
  },
  {
    id: 'q-subscriptions',
    category: 'subscriptions',
    prompt: "What subscriptions and recurring bills are you paying for? Streaming services, internet, home security, insurance, gym memberships, software…",
    followUp: "Any annual subscriptions that are easy to forget — like domain names, cloud storage, or magazine subscriptions?",
    placeholder: "e.g. Netflix $22/month, Xfinity internet $85/month, ADT security $45/month…",
    hint: "Include the monthly or annual cost if you know it",
  },
  {
    id: 'q-tasks',
    category: 'tasks',
    prompt: "Any home repairs, improvements, or to-dos you've been meaning to tackle? Big or small — I'll add them to your task list.",
    followUp: "Anything you need to schedule with a contractor, plumber, or electrician?",
    placeholder: "e.g. Fix leaky faucet in master bath, repaint front door, call plumber about slow drain…",
    hint: "Include a priority or deadline if it matters",
  },
  {
    id: 'q-documents',
    category: 'documents',
    prompt: "Last section — any important documents to track? Homeowner's insurance, appliance manuals, service records, lease or mortgage docs, emergency contacts…",
    followUp: "Any receipts, warranties, or certificates you want to make sure are findable?",
    placeholder: "e.g. Home insurance with State Farm, Samsung washer manual, pest control contract…",
    hint: "Just name them — you can upload the files later",
  },
]

// ─────────────────────────────────────────
// Section config
// ─────────────────────────────────────────

const SECTION_CONFIG: Record<SectionKey, { label: string; icon: React.ReactNode; color: string; bg: string; border: string }> = {
  inventory: {
    label: 'Inventory',
    icon: <Package className="h-3.5 w-3.5" />,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
  },
  warranties: {
    label: 'Warranties',
    icon: <Shield className="h-3.5 w-3.5" />,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-100',
  },
  maintenance: {
    label: 'Maintenance',
    icon: <Wrench className="h-3.5 w-3.5" />,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
  },
  subscriptions: {
    label: 'Subscriptions',
    icon: <CreditCard className="h-3.5 w-3.5" />,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    border: 'border-purple-100',
  },
  tasks: {
    label: 'Tasks',
    icon: <CheckSquare className="h-3.5 w-3.5" />,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
  },
  documents: {
    label: 'Documents',
    icon: <FileText className="h-3.5 w-3.5" />,
    color: 'text-slate-600',
    bg: 'bg-slate-50',
    border: 'border-slate-100',
  },
}

// ─────────────────────────────────────────
// Parser helpers
// ─────────────────────────────────────────

function parseText(text: string, category: SectionKey): ParsedFields {
  const t = text.trim()
  const fields: ParsedFields = {}

  // Price / dollar amount
  const priceMatch = t.match(/\$\s*([\d,]+(?:\.\d{2})?)/g)
  if (priceMatch) {
    const val = parseFloat(priceMatch[0].replace(/[$,\s]/g, ''))
    if (category === 'subscriptions') fields.amount = val
    else fields.price = val
  }

  // Monthly amount without $
  const monthlyMatch = t.match(/([\d,]+(?:\.\d{2})?)\s*(?:\/mo(?:nth)?|per month|a month|monthly)/i)
  if (monthlyMatch && !fields.amount) {
    fields.amount = parseFloat(monthlyMatch[1].replace(/,/g, ''))
  }

  // Expiry / date
  const dateMatch = t.match(
    /(?:expires?|expiring|until|through|ends?|good\s+(?:through|until))\s+([A-Za-z]+ \d{4}|[A-Za-z]+ \d{1,2},?\s*\d{4}|\d{4})/i
  )
  if (dateMatch) fields.date = dateMatch[1]

  // Room / location
  const rooms = [
    'kitchen', 'living room', 'bedroom', 'master bedroom', 'bathroom',
    'garage', 'basement', 'attic', 'home office', 'office', 'dining room',
    'laundry room', 'backyard', 'hallway', 'pantry', 'mudroom',
  ]
  for (const room of rooms) {
    if (t.toLowerCase().includes(room)) {
      fields.location = room.split(' ').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')
      break
    }
  }

  // Interval (maintenance)
  const intervalMatch = t.match(/every\s+(\d+)\s+(days?|weeks?|months?|years?)/i)
  if (intervalMatch) {
    fields.interval = `Every ${intervalMatch[1]} ${intervalMatch[2].toLowerCase()}`
  }
  const intervalWordMatch = t.match(/(?:twice|once|three times)\s+a\s+(week|month|year)/i)
  if (!intervalMatch && intervalWordMatch) {
    fields.interval = `${intervalWordMatch[0]}`
  }

  // Item name — first meaningful phrase
  const nameMatch = t.match(/^([A-Za-z0-9 &'-]{3,50?})(?:\s+(?:in|at|has|with|from|for|through|,)|$)/i)
  if (nameMatch) fields.name = nameMatch[1].trim()

  return fields
}

function splitItems(text: string): string[] {
  // Split on commas + newlines, but not commas inside brand names or prices
  const lines = text.split(/\n+/).flatMap(line =>
    line.split(/,(?!\d)(?!\s*\d{3})/).map(s => s.trim())
  ).filter(s => s.length > 3)
  return lines.length > 0 ? lines : [text.trim()]
}

function buildCapturedItems(text: string, category: SectionKey): CapturedItem[] {
  return splitItems(text).map(raw => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    raw,
    parsed: parseText(raw, category),
  }))
}

// ─────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────

function AssistantBubble({ text, isIntro }: { text: string; isIntro?: boolean }) {
  return (
    <div className="flex items-start gap-3 stagger-item">
      <div className={cn(
        'flex items-center justify-center w-8 h-8 rounded-full shrink-0 mt-0.5',
        isIntro ? 'bg-amber-100' : 'bg-forest-700/10'
      )} style={{ backgroundColor: isIntro ? '#FEF3C7' : '#E8F5EE' }}>
        {isIntro
          ? <Sparkles className="h-4 w-4 text-amber-600" />
          : <Volume2 className="h-3.5 w-3.5" style={{ color: '#2D6A4F' }} />
        }
      </div>
      <div
        className="flex-1 rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed text-stone-700 shadow-sm max-w-prose"
        style={{ backgroundColor: '#F0FAF5', border: '1px solid #D1FAE5' }}
      >
        {text}
      </div>
    </div>
  )
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 justify-end stagger-item">
      <div
        className="rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed text-stone-800 shadow-sm max-w-prose"
        style={{ backgroundColor: '#FFFFFF', border: '1px solid #E7E5E4' }}
      >
        {text}
      </div>
      <div className="flex items-center justify-center w-8 h-8 rounded-full shrink-0 mt-0.5 bg-stone-100">
        <span className="text-xs font-semibold text-stone-600">You</span>
      </div>
    </div>
  )
}

function CaptureBoard({ sections, onRemove }: {
  sections: CapturedSection[]
  onRemove: (sectionKey: SectionKey, itemId: string) => void
}) {
  const totalItems = sections.reduce((sum, s) => sum + s.items.length, 0)

  return (
    <div className="flex flex-col gap-3 overflow-y-auto">
      {totalItems === 0 && (
        <div className="text-center py-10 text-stone-400">
          <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Your captures will appear here</p>
          <p className="text-xs mt-1 opacity-70">as you answer each question</p>
        </div>
      )}
      {sections.map(section => {
        if (section.items.length === 0) return null
        const cfg = SECTION_CONFIG[section.key]
        return (
          <div key={section.key} className={cn('rounded-xl border p-3', cfg.border, cfg.bg)}>
            <div className={cn('flex items-center gap-1.5 mb-2', cfg.color)}>
              {cfg.icon}
              <span className="text-xs font-semibold uppercase tracking-wide">{cfg.label}</span>
              <span className={cn('ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full', cfg.bg, cfg.color, 'border', cfg.border)}>
                {section.items.length}
              </span>
            </div>
            <div className="space-y-1.5">
              {section.items.map(item => (
                <div key={item.id} className="flex items-start gap-1 group">
                  <div className="flex-1 bg-white rounded-lg px-2.5 py-2 text-xs text-stone-700 shadow-sm border border-white/80 leading-snug">
                    <p className="font-medium text-stone-800 truncate">{item.parsed.name || item.raw.slice(0, 50)}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {item.parsed.price != null && (
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                          ${item.parsed.price.toLocaleString()}
                        </span>
                      )}
                      {item.parsed.amount != null && (
                        <span className="text-[10px] text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded-full">
                          ${item.parsed.amount}/mo
                        </span>
                      )}
                      {item.parsed.location && (
                        <span className="text-[10px] text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded-full">
                          {item.parsed.location}
                        </span>
                      )}
                      {item.parsed.date && (
                        <span className="text-[10px] text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-full">
                          exp. {item.parsed.date}
                        </span>
                      )}
                      {item.parsed.interval && (
                        <span className="text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
                          {item.parsed.interval}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => onRemove(section.key, item.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-stone-300 hover:text-red-400 shrink-0 mt-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─────────────────────────────────────────
// Main component
// ─────────────────────────────────────────

const TOTAL_QUESTIONS = QUESTIONS.length

export default function CapturePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [currentInput, setCurrentInput] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [micAvailable, setMicAvailable] = useState(false)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [awaitingFollowUp, setAwaitingFollowUp] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [sections, setSections] = useState<CapturedSection[]>(
    (Object.keys(SECTION_CONFIG) as SectionKey[]).map(key => ({
      key,
      ...SECTION_CONFIG[key],
      items: [],
    }))
  )

  const recognitionRef = useRef<any>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const totalCaptured = sections.reduce((sum, s) => sum + s.items.length, 0)

  // ── Auto-scroll chat ──
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // ── Check mic availability ──
  useEffect(() => {
    const available = typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    setMicAvailable(available)
  }, [])

  // ── Initial greeting + first question ──
  useEffect(() => {
    const intro: Message = {
      id: 'intro',
      role: 'assistant',
      text: "Hi! I'm going to walk you through a quick home briefing. Just answer each question naturally — I'll parse what you say and slot everything into the right section automatically. You can type or use your microphone. Ready? Let's go! 🏠",
      isIntro: true,
    }
    const first = questionToMessage(QUESTIONS[0])
    setTimeout(() => setMessages([intro]), 200)
    setTimeout(() => setMessages(prev => [...prev, first]), 800)
  }, [])

  function questionToMessage(q: Question): Message {
    return {
      id: `q-${q.id}`,
      role: 'assistant',
      text: q.prompt,
      category: q.category,
    }
  }

  // ── Speech recognition ──
  const startListening = useCallback(() => {
    if (!micAvailable) return
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onstart = () => setIsListening(true)

    recognition.onresult = (event: any) => {
      let interim = ''
      let final = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) final += t
        else interim += t
      }
      if (interim) setInterimTranscript(interim)
      if (final) {
        setCurrentInput(prev => (prev ? prev + ' ' + final : final))
        setInterimTranscript('')
      }
    }

    recognition.onerror = () => {
      setIsListening(false)
      setInterimTranscript('')
      toast.error('Microphone error — try typing instead')
    }

    recognition.onend = () => {
      setIsListening(false)
      setInterimTranscript('')
    }

    recognitionRef.current = recognition
    recognition.start()
  }, [micAvailable])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  // ── Handle user answer submission ──
  function handleSubmit() {
    const text = currentInput.trim()
    if (!text) return

    const currentQ = QUESTIONS[questionIndex]

    // Add user message
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text }
    setMessages(prev => [...prev, userMsg])
    setCurrentInput('')

    // Parse and add to capture board
    const newItems = buildCapturedItems(text, currentQ.category)
    setSections(prev =>
      prev.map(s => s.key === currentQ.category ? { ...s, items: [...s.items, ...newItems] } : s)
    )

    // Decide next step
    if (!awaitingFollowUp) {
      // Show follow-up question after a short delay
      const followUpMsg: Message = {
        id: `fq-${Date.now()}`,
        role: 'assistant',
        text: currentQ.followUp,
        category: currentQ.category,
      }
      setTimeout(() => {
        setMessages(prev => [...prev, followUpMsg])
        setAwaitingFollowUp(true)
      }, 400)
    } else {
      // Move to next question
      const nextIdx = questionIndex + 1
      setAwaitingFollowUp(false)
      if (nextIdx >= TOTAL_QUESTIONS) {
        finishBrief()
      } else {
        setQuestionIndex(nextIdx)
        const nextMsg = questionToMessage(QUESTIONS[nextIdx])
        setTimeout(() => setMessages(prev => [...prev, nextMsg]), 400)
      }
    }
  }

  function handleSkip() {
    const nextIdx = questionIndex + 1
    setAwaitingFollowUp(false)

    const skipMsg: Message = {
      id: `skip-${Date.now()}`,
      role: 'assistant',
      text: nextIdx >= TOTAL_QUESTIONS
        ? "No worries! You can always add more later from each section."
        : "Got it, skipping that one. Moving on…",
    }
    setMessages(prev => [...prev, skipMsg])

    if (nextIdx >= TOTAL_QUESTIONS) {
      setTimeout(finishBrief, 500)
    } else {
      setQuestionIndex(nextIdx)
      setTimeout(() => setMessages(prev => [...prev, questionToMessage(QUESTIONS[nextIdx])]), 600)
    }
  }

  function finishBrief() {
    const doneMsg: Message = {
      id: 'done',
      role: 'assistant',
      text: `That's a wrap on your Home Brief! I've captured ${totalCaptured} items across ${sections.filter(s => s.items.length > 0).length} sections. Review everything on the right, remove anything off, then hit Save to add it all to HomeOS.`,
      isIntro: true,
    }
    setMessages(prev => [...prev, doneMsg])
    setIsDone(true)
  }

  async function handleSaveAll() {
    if (totalCaptured === 0) {
      toast.error('Nothing captured yet — answer a few questions first!')
      return
    }
    setIsSaving(true)
    await new Promise(r => setTimeout(r, 1200))
    setIsSaving(false)
    toast.success(`${totalCaptured} items saved to HomeOS!`)
  }

  function handleRemoveItem(sectionKey: SectionKey, itemId: string) {
    setSections(prev =>
      prev.map(s => s.key === sectionKey ? { ...s, items: s.items.filter(i => i.id !== itemId) } : s)
    )
  }

  function handleRestart() {
    setMessages([])
    setCurrentInput('')
    setInterimTranscript('')
    setIsListening(false)
    setQuestionIndex(0)
    setAwaitingFollowUp(false)
    setIsDone(false)
    setSections(prev => prev.map(s => ({ ...s, items: [] })))

    const intro: Message = {
      id: 'intro-2',
      role: 'assistant',
      text: "Fresh start! Let's go through the home briefing again.",
      isIntro: true,
    }
    setTimeout(() => setMessages([intro]), 200)
    setTimeout(() => setMessages(prev => [...prev, questionToMessage(QUESTIONS[0])]), 700)
  }

  const currentCategory = QUESTIONS[questionIndex]?.category
  const progress = Math.round(((questionIndex + (awaitingFollowUp ? 0.5 : 0)) / TOTAL_QUESTIONS) * 100)

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-64px-48px)] flex flex-col gap-0">
      {/* Page header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div>
          <h1 className="text-xl font-bold text-stone-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            Home Brief
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            Answer questions naturally — HomeOS will organize everything automatically
          </p>
        </div>
        <div className="flex items-center gap-2">
          {totalCaptured > 0 && (
            <span className="text-xs font-medium text-stone-500 bg-stone-100 px-3 py-1.5 rounded-full">
              {totalCaptured} items captured
            </span>
          )}
          <button
            onClick={handleRestart}
            className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-600 transition-colors px-2 py-1.5 rounded-lg hover:bg-stone-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
        </div>
      </div>

      {/* Main two-panel layout */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* ── LEFT: Chat panel ── */}
        <div className="flex-1 flex flex-col bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden min-w-0">
          {/* Progress bar */}
          <div className="shrink-0 px-5 pt-4 pb-3 border-b border-stone-100">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {QUESTIONS.map((q, i) => {
                  const cfg = SECTION_CONFIG[q.category]
                  const done = i < questionIndex || (i === questionIndex && awaitingFollowUp)
                  const active = i === questionIndex
                  return (
                    <div
                      key={q.id}
                      title={cfg.label}
                      className={cn(
                        'flex items-center justify-center w-7 h-7 rounded-full transition-all text-[10px]',
                        done ? `${cfg.bg} ${cfg.color} border ${cfg.border}` :
                        active ? `border-2 ${cfg.color} bg-white` :
                        'bg-stone-100 text-stone-300 border border-stone-200'
                      )}
                    >
                      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : cfg.icon}
                    </div>
                  )
                })}
                {isDone && (
                  <div className="flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
              <span className="text-xs text-stone-400 font-medium">
                {isDone ? 'Complete!' : `Step ${questionIndex + 1} of ${TOTAL_QUESTIONS}`}
              </span>
            </div>
            <div className="w-full bg-stone-100 rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${isDone ? 100 : progress}%`, backgroundColor: '#52B788' }}
              />
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {messages.map((msg) =>
              msg.role === 'assistant'
                ? <AssistantBubble key={msg.id} text={msg.text} isIntro={msg.isIntro} />
                : <UserBubble key={msg.id} text={msg.text} />
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          {!isDone && (
            <div className="shrink-0 px-4 pb-4 pt-3 border-t border-stone-100">
              {/* Hint */}
              {currentCategory && (
                <p className="text-xs text-stone-400 flex items-center gap-1 mb-2">
                  <HelpCircle className="h-3 w-3" />
                  {QUESTIONS[questionIndex]?.hint}
                </p>
              )}

              <div className="flex items-end gap-2">
                {/* Textarea */}
                <div className="relative flex-1">
                  <textarea
                    ref={inputRef}
                    value={interimTranscript ? currentInput + ' ' + interimTranscript : currentInput}
                    onChange={e => setCurrentInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSubmit()
                      }
                    }}
                    placeholder={QUESTIONS[questionIndex]?.placeholder ?? 'Type your answer…'}
                    rows={2}
                    className={cn(
                      'w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm text-stone-800',
                      'placeholder:text-stone-400 focus:outline-none focus:ring-2 transition-all',
                      isListening
                        ? 'border-red-300 focus:ring-red-200 bg-red-50/30'
                        : 'border-stone-200 focus:ring-emerald-200 focus:border-emerald-400 bg-white'
                    )}
                    style={{ lineHeight: '1.5' }}
                    readOnly={isListening}
                  />
                  {isListening && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 text-red-500">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                      </span>
                      <span className="text-[10px] font-medium">Listening…</span>
                    </div>
                  )}
                </div>

                {/* Mic button */}
                {micAvailable && (
                  <button
                    onClick={isListening ? stopListening : startListening}
                    title={isListening ? 'Stop listening' : 'Speak your answer'}
                    className={cn(
                      'flex items-center justify-center w-10 h-10 rounded-xl transition-all shrink-0',
                      isListening
                        ? 'bg-red-100 text-red-500 hover:bg-red-200 ring-2 ring-red-300'
                        : 'bg-stone-100 text-stone-500 hover:bg-emerald-100 hover:text-emerald-600'
                    )}
                  >
                    {isListening ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
                  </button>
                )}

                {/* Send */}
                <button
                  onClick={handleSubmit}
                  disabled={!currentInput.trim()}
                  className={cn(
                    'flex items-center justify-center w-10 h-10 rounded-xl transition-all shrink-0',
                    currentInput.trim()
                      ? 'text-white hover:opacity-90'
                      : 'bg-stone-100 text-stone-300 cursor-not-allowed'
                  )}
                  style={currentInput.trim() ? { backgroundColor: '#2D6A4F' } : {}}
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>

              {/* Skip link */}
              <div className="flex justify-end mt-2">
                <button
                  onClick={handleSkip}
                  className="flex items-center gap-1 text-xs text-stone-400 hover:text-stone-600 transition-colors"
                >
                  Skip this section
                  <SkipForward className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}

          {/* Done state actions */}
          {isDone && (
            <div className="shrink-0 px-5 py-4 border-t border-stone-100 flex gap-3">
              <button
                onClick={handleRestart}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                Start over
              </button>
              <button
                onClick={handleSaveAll}
                disabled={isSaving || totalCaptured === 0}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-60"
                style={{ backgroundColor: '#2D6A4F' }}
              >
                {isSaving ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
                ) : (
                  <><Save className="h-4 w-4" /> Save {totalCaptured} items to HomeOS</>
                )}
              </button>
            </div>
          )}
        </div>

        {/* ── RIGHT: Capture board ── */}
        <div className="w-72 xl:w-80 shrink-0 flex flex-col gap-3">
          {/* Board header */}
          <div className="flex items-center justify-between shrink-0">
            <h2 className="text-sm font-semibold text-stone-700">Captured</h2>
            {totalCaptured > 0 && (
              <button
                onClick={handleSaveAll}
                disabled={isSaving}
                className="flex items-center gap-1.5 text-xs font-semibold text-white px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60"
                style={{ backgroundColor: '#2D6A4F' }}
              >
                {isSaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                Save all
              </button>
            )}
          </div>

          {/* Board */}
          <div className="flex-1 overflow-y-auto">
            <CaptureBoard sections={sections} onRemove={handleRemoveItem} />
          </div>

          {/* Section legend */}
          <div className="shrink-0 bg-white rounded-xl border border-stone-200 p-3">
            <p className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider mb-2">Sections</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(SECTION_CONFIG) as SectionKey[]).map(key => {
                const cfg = SECTION_CONFIG[key]
                const count = sections.find(s => s.key === key)?.items.length ?? 0
                return (
                  <div key={key} className={cn('flex items-center gap-1.5 px-2 py-1.5 rounded-lg', cfg.bg)}>
                    <span className={cfg.color}>{cfg.icon}</span>
                    <span className={cn('text-xs font-medium', cfg.color)}>{cfg.label}</span>
                    {count > 0 && (
                      <span className={cn('ml-auto text-[10px] font-bold', cfg.color)}>{count}</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
