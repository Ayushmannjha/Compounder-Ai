'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useSpeechRecognition } from '@/hooks/use-speech-recognition'
import { useTextToSpeech } from '@/hooks/use-text-to-speech'
import { CompunderAIAvatar } from './compunder-ai-avatar'
import { Mic, MicOff, Save, RotateCcw, Volume2, Eye } from 'lucide-react'

interface FormData {
  patientName: string
  patientAge: string
  patientGender: string
  patientId: string
  bloodGroup: string
  vitals: {
    bp: string
    pulse: number | null
    height: number | null
    weight: number | null
    temperature: number | null
    oxygenSaturation: number | null
  }
  complaints: string[]
  diagnosis: string[]
  medicines: Array<{
    name: string
    dosage: string
    frequency: string
    duration: string
  }>
  advice: string
  followUp: string
}

interface ConversationMessage {
  type: 'doctor' | 'compunder'
  text: string
  timestamp: Date
}

type FormSection = 'greeting' | 'patient-info' | 'vitals' | 'complaints' | 'diagnosis' | 'medicines' | 'advice' | 'followup' | 'review' | 'complete'

export function CompunderInteractive() {
  const [formData, setFormData] = useState<FormData>({
    patientName: '',
    patientAge: '',
    patientGender: '',
    patientId: '',
    bloodGroup: '',
    vitals: { bp: '', pulse: null, height: null, weight: null, temperature: null, oxygenSaturation: null },
    complaints: [],
    diagnosis: [],
    medicines: [],
    advice: '',
    followUp: '',
  })

  const [currentSection, setCurrentSection] = useState<FormSection>('greeting')
  const [conversation, setConversation] = useState<ConversationMessage[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [completedSections, setCompletedSections] = useState<Set<FormSection>>(new Set())

  const { isListening, transcript, startListening, stopListening, resetTranscript } = useSpeechRecognition()
  const { speak, isSpeaking } = useTextToSpeech()
  const transcriptRef = useRef('')
  const conversationEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll conversation to bottom
  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation])

  // Welcome message on load
  useEffect(() => {
    if (conversation.length === 0) {
      const welcomeMsg = "Hello! I'm Compunder AI, your medical assistant. I'll guide you through creating a complete prescription form step by step. Let's start with the patient's basic information. What is the patient's name?"
      addCompunderMessage(welcomeMsg)
      speak(welcomeMsg)
    }
  }, [])

  const addDoctorMessage = (text: string) => {
    setConversation((prev) => [...prev, { type: 'doctor', text, timestamp: new Date() }])
  }

  const addCompunderMessage = (text: string) => {
    setConversation((prev) => [...prev, { type: 'compunder', text, timestamp: new Date() }])
  }

  // Process voice input when listening stops
  useEffect(() => {
    if (!isListening && transcriptRef.current.trim() && !isProcessing) {
      const timer = setTimeout(() => {
        processVoiceInput()
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [isListening])

  const processVoiceInput = useCallback(async () => {
    const text = transcriptRef.current
    if (!text.trim()) return

    addDoctorMessage(text)
    setIsProcessing(true)

    try {
      const response = await fetch('/api/compunder-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          formState: JSON.stringify(formData),
          currentSection,
        }),
      })

      const data = await response.json()

      if (data.response) {
        addCompunderMessage(data.response)
        speak(data.response)
      }

      // Update form data with extracted information
      if (data.extracted) {
        const extracted = data.extracted
        setFormData((prev) => {
          const updated = { ...prev }

          if (extracted.name) updated.patientName = extracted.name
          if (extracted.age) updated.patientAge = String(extracted.age)
          if (extracted.gender) updated.patientGender = extracted.gender
          if (extracted.bloodGroup) updated.bloodGroup = extracted.bloodGroup

          // Update vitals
          if (extracted.bloodPressureSystolic && extracted.bloodPressureDiastolic) {
            updated.vitals.bp = `${extracted.bloodPressureSystolic}/${extracted.bloodPressureDiastolic}`
          }
          if (extracted.pulse !== null) updated.vitals.pulse = extracted.pulse
          if (extracted.height !== null) updated.vitals.height = extracted.height
          if (extracted.weight !== null) updated.vitals.weight = extracted.weight
          if (extracted.temperature !== null) updated.vitals.temperature = extracted.temperature
          if (extracted.oxygenSaturation !== null) updated.vitals.oxygenSaturation = extracted.oxygenSaturation

          // Update complaints
          if (extracted.symptoms && Array.isArray(extracted.symptoms)) {
            updated.complaints = extracted.symptoms
          }

          // Update diagnosis
          if (extracted.diagnosis && Array.isArray(extracted.diagnosis)) {
            updated.diagnosis = extracted.diagnosis
          }

          // Update medicines
          if (extracted.currentMedications && Array.isArray(extracted.currentMedications)) {
            updated.medicines = extracted.currentMedications.map((med: string, idx: number) => ({
              name: med,
              dosage: extracted.medicationDosages?.[idx] || '',
              frequency: extracted.medicationFrequencies?.[idx] || '',
              duration: extracted.medicationDurations?.[idx] || '',
            }))
          }

          if (extracted.advice) updated.advice = extracted.advice
          if (extracted.followUp) updated.followUp = extracted.followUp

          return updated
        })

        // Update current section based on progress
        if (data.formProgress) {
          const progress = data.formProgress
          if (progress.includes('patient')) setCurrentSection('vitals')
          else if (progress.includes('vital')) setCurrentSection('complaints')
          else if (progress.includes('complaint')) setCurrentSection('diagnosis')
          else if (progress.includes('diagnosis')) setCurrentSection('medicines')
          else if (progress.includes('medicine')) setCurrentSection('advice')
          else if (progress.includes('advice')) setCurrentSection('followup')
          else if (progress.includes('complete')) setCurrentSection('review')
        }
      }

      resetTranscript()
      transcriptRef.current = ''
    } catch (error) {
      console.error('Error processing voice:', error)
      addCompunderMessage("I'm sorry, I encountered an error. Please try again.")
      speak("I'm sorry, I encountered an error. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }, [formData, currentSection])

  const handleSaveForm = () => {
    console.log('Form saved:', formData)
    addCompunderMessage("Perfect! Your prescription form has been saved successfully. The prescription is ready for the patient.")
    speak("Perfect! Your prescription form has been saved successfully.")
  }

  const handleNewForm = () => {
    setFormData({
      patientName: '',
      patientAge: '',
      patientGender: '',
      patientId: '',
      bloodGroup: '',
      vitals: { bp: '', pulse: null, height: null, weight: null, temperature: null, oxygenSaturation: null },
      complaints: [],
      diagnosis: [],
      medicines: [],
      advice: '',
      followUp: '',
    })
    setConversation([])
    setCurrentSection('greeting')
    setCompletedSections(new Set())
    resetTranscript()
    transcriptRef.current = ''

    const welcomeMsg = "Let's start a new prescription. What is the patient's name?"
    addCompunderMessage(welcomeMsg)
    speak(welcomeMsg)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-primary mb-2">Compunder AI - Voice Prescription Assistant</h1>
          <p className="text-muted-foreground">Conversational medical form filling powered by AI</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Conversation Area */}
          <div className="lg:col-span-2">
            <Card className="h-[600px] flex flex-col shadow-lg">
              {/* Avatar Section */}
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-t-lg">
                <CompunderAIAvatar isListening={isListening} isSpeaking={isSpeaking} />
              </div>

              {/* Conversation */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white">
                {conversation.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.type === 'doctor' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-xs px-4 py-3 rounded-lg ${
                        msg.type === 'doctor'
                          ? 'bg-blue-500 text-white rounded-br-none'
                          : 'bg-gray-100 text-foreground rounded-bl-none'
                      }`}
                    >
                      <p className="text-sm">{msg.text}</p>
                      <span className="text-xs opacity-70 mt-1 block">
                        {msg.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
                {isProcessing && (
                  <div className="flex justify-start">
                    <div className="bg-gray-200 px-4 py-3 rounded-lg rounded-bl-none">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100" />
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={conversationEndRef} />
              </div>

              {/* Voice Controls */}
              <div className="border-t border-border p-4 space-y-3 bg-muted/30">
                {isListening ? (
                  <Button
                    onClick={stopListening}
                    className="w-full gap-2 bg-red-600 hover:bg-red-700 text-white h-12"
                  >
                    <MicOff className="w-5 h-5" />
                    Stop Listening
                  </Button>
                ) : (
                  <Button
                    onClick={startListening}
                    disabled={isSpeaking ? true : isProcessing ? true : false}
                    className="w-full gap-2 bg-primary hover:bg-primary/90 text-white h-12"
                  >
                    <Mic className="w-5 h-5 animate-pulse" />
                    Start Speaking
                  </Button>
                )}

                {transcript && (
                  <div className="bg-white border border-border rounded-lg p-3">
                    <p className="text-sm text-foreground">
                      <span className="font-semibold text-primary">Heard:</span> {transcript}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Form Preview Sidebar */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg sticky top-6">
              <div className="bg-gradient-to-r from-indigo-500 to-blue-600 text-white p-4 rounded-t-lg">
                <h2 className="font-bold flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Form Preview
                </h2>
              </div>

              <div className="p-4 space-y-4 max-h-[600px] overflow-y-auto">
                {/* Patient Info */}
                {formData.patientName && (
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <p className="text-xs font-semibold text-primary mb-1">PATIENT INFO</p>
                    <p className="text-sm font-medium">{formData.patientName}</p>
                    {formData.patientAge && <p className="text-xs text-muted-foreground">Age: {formData.patientAge}</p>}
                    {formData.patientGender && <p className="text-xs text-muted-foreground">Gender: {formData.patientGender}</p>}
                  </div>
                )}

                {/* Vitals */}
                {(formData.vitals.bp || formData.vitals.pulse) && (
                  <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                    <p className="text-xs font-semibold text-green-700 mb-1">VITALS</p>
                    {formData.vitals.bp && <p className="text-xs">BP: {formData.vitals.bp}</p>}
                    {formData.vitals.pulse && <p className="text-xs">Pulse: {formData.vitals.pulse} bpm</p>}
                    {formData.vitals.weight && <p className="text-xs">Weight: {formData.vitals.weight} kg</p>}
                    {formData.vitals.height && <p className="text-xs">Height: {formData.vitals.height} cm</p>}
                  </div>
                )}

                {/* Complaints */}
                {formData.complaints.length > 0 && (
                  <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                    <p className="text-xs font-semibold text-orange-700 mb-1">COMPLAINTS</p>
                    {formData.complaints.map((c, i) => (
                      <p key={i} className="text-xs">• {c}</p>
                    ))}
                  </div>
                )}

                {/* Diagnosis */}
                {formData.diagnosis.length > 0 && (
                  <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                    <p className="text-xs font-semibold text-purple-700 mb-1">DIAGNOSIS</p>
                    {formData.diagnosis.map((d, i) => (
                      <p key={i} className="text-xs">• {d}</p>
                    ))}
                  </div>
                )}

                {/* Medicines */}
                {formData.medicines.length > 0 && (
                  <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                    <p className="text-xs font-semibold text-indigo-700 mb-1">MEDICINES ({formData.medicines.length})</p>
                    {formData.medicines.map((m, i) => (
                      <p key={i} className="text-xs line-clamp-2">
                        {m.name} {m.dosage && `(${m.dosage})`}
                      </p>
                    ))}
                  </div>
                )}

                {/* Advice */}
                {formData.advice && (
                  <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                    <p className="text-xs font-semibold text-yellow-700 mb-1">ADVICE</p>
                    <p className="text-xs line-clamp-2">{formData.advice}</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="border-t border-border p-4 space-y-2">
                <Button onClick={handleSaveForm} className="w-full gap-2 bg-green-600 hover:bg-green-700">
                  <Save className="w-4 h-4" />
                  Save Form
                </Button>
                <Button onClick={handleNewForm} variant="outline" className="w-full gap-2">
                  <RotateCcw className="w-4 h-4" />
                  New Form
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="mt-6 bg-white rounded-lg p-4 shadow">
          <p className="text-sm font-semibold text-foreground mb-3">Current Section: {currentSection.toUpperCase()}</p>
          <div className="flex items-center gap-2 flex-wrap">
            {(['greeting', 'patient-info', 'vitals', 'complaints', 'diagnosis', 'medicines', 'advice', 'followup'] as FormSection[]).map((section) => (
              <div
                key={section}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  currentSection === section
                    ? 'bg-primary text-white'
                    : completedSections.has(section)
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {section}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
