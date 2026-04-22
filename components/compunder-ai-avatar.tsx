'use client'

import { useEffect, useState } from 'react'
import { Mic, Volume2 } from 'lucide-react'
import { Card } from '@/components/ui/card'

interface AvatarProps {
  isSpeaking?: boolean
  isListening?: boolean
  message?: string
}

export function CompunderAIAvatar({ isSpeaking = false, isListening = false, message = '' }: AvatarProps) {
  const [displayMessage, setDisplayMessage] = useState('')

  useEffect(() => {
    if (message) {
      setDisplayMessage(message)
    }
  }, [message])

  return (
    <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 p-6 mb-6 shadow-lg">
      <div className="flex gap-6 items-start">
        {/* Avatar Circle */}
        <div className="relative flex-shrink-0">
          <div className={`w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-4xl font-bold shadow-lg ${
            isSpeaking ? 'animate-pulse' : isListening ? 'animate-bounce' : ''
          }`}>
            C
          </div>
          
          {/* Status Indicator */}
          {(isSpeaking || isListening) && (
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-success rounded-full flex items-center justify-center shadow-lg">
              {isSpeaking ? (
                <Volume2 className="w-4 h-4 text-white" />
              ) : (
                <Mic className="w-4 h-4 text-white" />
              )}
            </div>
          )}
        </div>

        {/* Message */}
        <div className="flex-1">
          <h3 className="font-bold text-lg text-foreground mb-2">Compunder AI</h3>
          <p className="text-sm text-muted-foreground mb-3">Medical Assistant</p>
          
          {displayMessage && (
            <div className="bg-white border border-border rounded-lg p-3 text-foreground text-sm leading-relaxed">
              {displayMessage}
            </div>
          )}

          {!displayMessage && (
            <div className="text-sm text-muted-foreground italic">
              {isListening && 'Listening to you...'}
              {isSpeaking && 'Speaking to you...'}
              {!isListening && !isSpeaking && 'Click Start Voice to begin consultation'}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
