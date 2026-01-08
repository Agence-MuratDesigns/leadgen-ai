'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import {
  Mic,
  MicOff,
  Send,
  ArrowLeft,
  Sparkles,
  CheckCircle,
  Camera,
  X,
  Loader2
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  getInitialMessage,
  processUserMessage,
  type ConversationContext,
  type AIResponse
} from '@/lib/ai-service'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function ConversationPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialMode = searchParams.get('mode') === 'text' ? 'text' : 'voice'

  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [context, setContext] = useState<ConversationContext>({
    currentStep: 1,
    isComplete: false
  })
  const [suggestedActions, setSuggestedActions] = useState<string[]>([])
  const [inputMode, setInputMode] = useState<'text' | 'voice'>(initialMode)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    // Initialize conversation with first AI message
    const initial = getInitialMessage()
    const firstMessage: Message = {
      id: '1',
      role: 'assistant',
      content: initial.message,
      timestamp: new Date()
    }
    setMessages([firstMessage])
    setSuggestedActions(initial.suggestedActions || [])
    setContext(initial.context)
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isProcessing) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsProcessing(true)
    setSuggestedActions([])

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 800))

    const response: AIResponse = processUserMessage(text.trim(), context)

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response.message,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, assistantMessage])
    setContext(response.context)
    setSuggestedActions(response.suggestedActions || [])
    setIsProcessing(false)

    // If conversation is complete, redirect to summary
    if (response.isComplete) {
      setTimeout(() => {
        // Store context in sessionStorage for summary page
        sessionStorage.setItem('leadContext', JSON.stringify(response.context))
        sessionStorage.setItem('conversationMessages', JSON.stringify([...messages, userMessage, assistantMessage]))
        router.push('/summary')
      }, 2000)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(inputValue)
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion)
  }

  const toggleRecording = () => {
    if (isRecording) {
      // Stop recording
      setIsRecording(false)
      // Simulate voice recognition result
      setTimeout(() => {
        const simulatedText = "Je souhaite faire des travaux de renovation"
        setInputValue(simulatedText)
      }, 500)
    } else {
      // Start recording
      setIsRecording(true)
      setInputMode('voice')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 to-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Retour</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">LeadGen AI</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={inputMode === 'text' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setInputMode('text')}
            >
              Texte
            </Button>
            <Button
              variant={inputMode === 'voice' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setInputMode('voice')}
            >
              Vocal
            </Button>
          </div>
        </div>
      </header>

      {/* Progress indicator */}
      <div className="fixed top-16 left-0 right-0 z-40 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-2">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>Etape {context.currentStep} sur 7</span>
            <span>{Math.round((context.currentStep / 7) * 100)}% complete</span>
          </div>
          <div className="mt-1 h-1 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-violet-600 to-indigo-600"
              initial={{ width: 0 }}
              animate={{ width: `${(context.currentStep / 7) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      {/* Messages */}
      <main className="pt-32 pb-48 px-4">
        <div className="max-w-3xl mx-auto space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] ${
                    message.role === 'user'
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-2xl rounded-br-md'
                      : 'bg-white shadow-sm border border-gray-100 text-gray-800 rounded-2xl rounded-bl-md'
                  } px-5 py-4`}
                >
                  {message.role === 'assistant' && (
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center">
                        <Sparkles className="w-3 h-3 text-violet-600" />
                      </div>
                      <span className="text-xs font-medium text-violet-600">Assistant</span>
                    </div>
                  )}
                  <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {isProcessing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="bg-white shadow-sm border border-gray-100 rounded-2xl rounded-bl-md px-5 py-4">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Suggested actions */}
          {suggestedActions.length > 0 && !isProcessing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 mt-4"
            >
              {suggestedActions.slice(0, 4).map((action, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(action)}
                  className="px-4 py-2 bg-white border border-violet-200 text-violet-700 rounded-full text-sm hover:bg-violet-50 hover:border-violet-300 transition-colors"
                >
                  {action}
                </button>
              ))}
            </motion.div>
          )}

          {/* Complete indicator */}
          {context.isComplete && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-8"
            >
              <Card className="p-6 bg-emerald-50 border-emerald-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-emerald-800">Projet bien compris !</h3>
                    <p className="text-sm text-emerald-600">Redirection vers le recapitulatif...</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input area */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className="max-w-3xl mx-auto">
          {inputMode === 'voice' ? (
            <div className="flex flex-col items-center gap-4">
              <button
                onClick={toggleRecording}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isRecording
                    ? 'bg-red-500 text-white voice-recording'
                    : 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white hover:shadow-lg hover:shadow-violet-500/30'
                }`}
              >
                {isRecording ? (
                  <MicOff className="w-8 h-8" />
                ) : (
                  <Mic className="w-8 h-8" />
                )}
              </button>
              <p className="text-sm text-gray-500">
                {isRecording ? 'Appuyez pour arreter' : 'Appuyez pour parler'}
              </p>
              {inputValue && (
                <div className="w-full flex items-center gap-2 mt-2">
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Texte reconnu..."
                    className="flex-1"
                  />
                  <Button onClick={() => handleSendMessage(inputValue)} disabled={isProcessing}>
                    <Send className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" onClick={() => setInputValue('')}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => {/* Photo upload */}}
                className="p-3 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Camera className="w-6 h-6" />
              </button>
              <Input
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Decrivez votre projet..."
                className="flex-1"
                disabled={isProcessing || context.isComplete}
              />
              <Button
                onClick={() => handleSendMessage(inputValue)}
                disabled={!inputValue.trim() || isProcessing || context.isComplete}
                className="px-6"
              >
                {isProcessing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
