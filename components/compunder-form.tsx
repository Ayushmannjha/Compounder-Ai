'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { useSpeechRecognition } from '@/hooks/use-speech-recognition'
import { useTextToSpeech } from '@/hooks/use-text-to-speech'
import { CompunderAIAvatar } from './compunder-ai-avatar'
import { Mic, MicOff, Save, RotateCcw } from 'lucide-react'

interface FormData {
  patientName: string
  patientAge: string
  patientGender: string
  patientId: string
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

export function CompunderForm() {
  const [formData, setFormData] = useState<FormData>({
    patientName: 'Daksh Yadav',
    patientAge: '3',
    patientGender: 'Male',
    patientId: 'SN5762579B',
    vitals: {
      bp: '120/80',
      pulse: 96,
      height: 97,
      weight: 13.65,
      temperature: null,
      oxygenSaturation: 99,
    },
    complaints: ['H/O FALL FROM HEIGHT', 'BONY SWELLING OVER LEFT SIDE OF CHEST'],
    diagnosis: [],
    medicines: [],
    advice: '',
    followUp: '',
  })

  const { isListening, transcript, startListening, stopListening, resetTranscript } = useSpeechRecognition()
  const { speak, stop: stopSpeech, isSpeaking } = useTextToSpeech()

  const [aiMessage, setAiMessage] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [highlightedFields, setHighlightedFields] = useState<Set<string>>(new Set())
  const transcriptRef = useRef('')
  const [conversationHistory, setConversationHistory] = useState<string[]>([])

  // Auto-process voice when listening stops
  useEffect(() => {
    if (!isListening && transcriptRef.current.trim() && !isProcessing) {
      const timer = setTimeout(() => {
        processVoiceWithCompunder()
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [isListening])

  // Update transcript ref
  useEffect(() => {
    if (transcript) {
      transcriptRef.current = transcript
    }
  }, [transcript])

  const processVoiceWithCompunder = useCallback(async () => {
    const text = transcriptRef.current
    if (!text.trim()) return

    setIsProcessing(true)
    try {
      const response = await fetch('/api/compunder-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          formState: JSON.stringify(formData),
          nextField: 'any'
        }),
      })

      const result = await response.json()

      if (result.response) {
        // Set AI message and speak it
        setAiMessage(result.response)
        speak(result.response)

        // Add to conversation history
        setConversationHistory(prev => [...prev, `Doctor: ${text}`, `Compunder AI: ${result.response}`])
      }

      // Update form with extracted data
      if (result.extracted) {
        const extracted = result.extracted
        const newHighlighted = new Set<string>()

        // Update patient info
        if (extracted.name) {
          setFormData(prev => ({ ...prev, patientName: extracted.name }))
          newHighlighted.add('patientName')
        }
        if (extracted.age) {
          setFormData(prev => ({ ...prev, patientAge: String(extracted.age) }))
          newHighlighted.add('patientAge')
        }
        if (extracted.gender) {
          setFormData(prev => ({ ...prev, patientGender: extracted.gender }))
          newHighlighted.add('patientGender')
        }

        // Update vitals
        if (extracted.bloodPressureSystolic && extracted.bloodPressureDiastolic) {
          setFormData(prev => ({
            ...prev,
            vitals: {
              ...prev.vitals,
              bp: `${extracted.bloodPressureSystolic}/${extracted.bloodPressureDiastolic}`,
            }
          }))
          newHighlighted.add('bp')
        }
        if (extracted.pulse !== null && extracted.pulse !== undefined) {
          setFormData(prev => ({
            ...prev,
            vitals: { ...prev.vitals, pulse: extracted.pulse }
          }))
          newHighlighted.add('pulse')
        }
        if (extracted.height !== null && extracted.height !== undefined) {
          setFormData(prev => ({
            ...prev,
            vitals: { ...prev.vitals, height: extracted.height }
          }))
          newHighlighted.add('height')
        }
        if (extracted.weight !== null && extracted.weight !== undefined) {
          setFormData(prev => ({
            ...prev,
            vitals: { ...prev.vitals, weight: extracted.weight }
          }))
          newHighlighted.add('weight')
        }
        if (extracted.temperature !== null && extracted.temperature !== undefined) {
          setFormData(prev => ({
            ...prev,
            vitals: { ...prev.vitals, temperature: extracted.temperature }
          }))
          newHighlighted.add('temperature')
        }
        if (extracted.oxygenSaturation !== null && extracted.oxygenSaturation !== undefined) {
          setFormData(prev => ({
            ...prev,
            vitals: { ...prev.vitals, oxygenSaturation: extracted.oxygenSaturation }
          }))
          newHighlighted.add('oxygenSaturation')
        }

        // Update complaints
        if (extracted.symptoms && Array.isArray(extracted.symptoms) && extracted.symptoms.length > 0) {
          setFormData(prev => ({
            ...prev,
            complaints: extracted.symptoms
          }))
          newHighlighted.add('complaints')
        }
        if (extracted.chiefComplaint) {
          setFormData(prev => ({
            ...prev,
            complaints: [extracted.chiefComplaint, ...prev.complaints]
          }))
          newHighlighted.add('complaints')
        }

        // Update diagnosis
        if (extracted.diagnosis && Array.isArray(extracted.diagnosis) && extracted.diagnosis.length > 0) {
          setFormData(prev => ({
            ...prev,
            diagnosis: extracted.diagnosis
          }))
          newHighlighted.add('diagnosis')
        }

        // Update medicines
        if (extracted.currentMedications && Array.isArray(extracted.currentMedications)) {
          const newMedicines = extracted.currentMedications.map((med: string, idx: number) => ({
            name: med,
            dosage: extracted.medicationDosages?.[idx] || '',
            frequency: extracted.medicationFrequencies?.[idx] || '',
            duration: extracted.medicationDurations?.[idx] || '',
          }))
          if (newMedicines.length > 0) {
            setFormData(prev => ({
              ...prev,
              medicines: newMedicines
            }))
            newHighlighted.add('medicines')
          }
        }

        // Update advice
        if (extracted.advice) {
          setFormData(prev => ({ ...prev, advice: extracted.advice }))
          newHighlighted.add('advice')
        }

        // Update follow-up
        if (extracted.followUp) {
          setFormData(prev => ({ ...prev, followUp: extracted.followUp }))
          newHighlighted.add('followUp')
        }

        setHighlightedFields(newHighlighted)
        setTimeout(() => setHighlightedFields(new Set()), 3000)
      }

      resetTranscript()
      transcriptRef.current = ''
    } catch (error) {
      console.error('Error with Compunder AI:', error)
      const errorMessage = "I'm sorry, I encountered an error. Please try again."
      setAiMessage(errorMessage)
      speak(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }, [formData, speak, resetTranscript])

  const handleReset = () => {
    setFormData({
      patientName: '',
      patientAge: '',
      patientGender: '',
      patientId: '',
      vitals: { bp: '', pulse: null, height: null, weight: null, temperature: null, oxygenSaturation: null },
      complaints: [],
      diagnosis: [],
      medicines: [],
      advice: '',
      followUp: '',
    })
    setAiMessage('')
    setConversationHistory([])
    stopSpeech()
    resetTranscript()
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Compunder AI Prescription Form</h1>
          <p className="text-muted-foreground">Voice-only form filling with AI assistance</p>
        </div>

        {/* Compunder AI Avatar */}
        <CompunderAIAvatar
          isSpeaking={isSpeaking()}
          isListening={isListening}
          message={aiMessage}
        />

        {/* Voice Control */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {isListening ? (
            <Button
              onClick={stopListening}
              className="gap-2 bg-red-600 hover:bg-red-700 text-white"
            >
              <MicOff className="w-4 h-4" />
              Stop Listening
            </Button>
          ) : (
            <Button
              onClick={startListening}
              className="gap-2 bg-primary hover:bg-primary/90"
            >
              <Mic className="w-4 h-4" />
              Start Voice Consultation
            </Button>
          )}

          <Button
            onClick={handleReset}
            variant="outline"
            className="gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            New Form
          </Button>

          <Button
            onClick={() => {
              const summary = `Patient: ${formData.patientName}, Age: ${formData.patientAge}, Vitals: BP ${formData.vitals.bp}, Pulse ${formData.vitals.pulse}, Medicines: ${formData.medicines.map(m => `${m.name} ${m.dosage}`).join(', ')}`
              alert('Form saved:\n' + summary)
            }}
            className="gap-2 bg-success hover:bg-success/90"
          >
            <Save className="w-4 h-4" />
            Save Prescription
          </Button>
        </div>

        {isListening && transcriptRef.current && (
          <Card className="bg-blue-50 border-blue-200 p-4 mb-6">
            <p className="text-sm text-foreground">
              <strong>Listening:</strong> {transcriptRef.current}
            </p>
          </Card>
        )}

        {/* Form Display */}
        <Card className="p-6 space-y-6 bg-card">
          {/* Patient Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-foreground">Patient Name</label>
              <Input
                value={formData.patientName}
                onChange={(e) => setFormData(prev => ({ ...prev, patientName: e.target.value }))}
                className={highlightedFields.has('patientName') ? 'bg-yellow-100' : ''}
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-foreground">Age</label>
              <Input
                value={formData.patientAge}
                onChange={(e) => setFormData(prev => ({ ...prev, patientAge: e.target.value }))}
                className={highlightedFields.has('patientAge') ? 'bg-yellow-100' : ''}
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-foreground">Gender</label>
              <Input
                value={formData.patientGender}
                onChange={(e) => setFormData(prev => ({ ...prev, patientGender: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-foreground">Patient ID</label>
              <Input value={formData.patientId} disabled />
            </div>
          </div>

          {/* Vitals */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Vitals</h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-sm text-muted-foreground">Blood Pressure</label>
                <Input
                  value={formData.vitals.bp}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    vitals: { ...prev.vitals, bp: e.target.value }
                  }))}
                  className={highlightedFields.has('bp') ? 'bg-yellow-100' : ''}
                  placeholder="120/80"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Pulse (bpm)</label>
                <Input
                  type="number"
                  value={formData.vitals.pulse || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    vitals: { ...prev.vitals, pulse: e.target.value ? parseInt(e.target.value) : null }
                  }))}
                  className={highlightedFields.has('pulse') ? 'bg-yellow-100' : ''}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Temperature (°F)</label>
                <Input
                  type="number"
                  value={formData.vitals.temperature || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    vitals: { ...prev.vitals, temperature: e.target.value ? parseFloat(e.target.value) : null }
                  }))}
                  className={highlightedFields.has('temperature') ? 'bg-yellow-100' : ''}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Height (cm)</label>
                <Input
                  type="number"
                  value={formData.vitals.height || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    vitals: { ...prev.vitals, height: e.target.value ? parseFloat(e.target.value) : null }
                  }))}
                  className={highlightedFields.has('height') ? 'bg-yellow-100' : ''}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Weight (kg)</label>
                <Input
                  type="number"
                  value={formData.vitals.weight || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    vitals: { ...prev.vitals, weight: e.target.value ? parseFloat(e.target.value) : null }
                  }))}
                  className={highlightedFields.has('weight') ? 'bg-yellow-100' : ''}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">SpO2 (%)</label>
                <Input
                  type="number"
                  value={formData.vitals.oxygenSaturation || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    vitals: { ...prev.vitals, oxygenSaturation: e.target.value ? parseFloat(e.target.value) : null }
                  }))}
                  className={highlightedFields.has('oxygenSaturation') ? 'bg-yellow-100' : ''}
                />
              </div>
            </div>
          </div>

          {/* Complaints */}
          <div>
            <h3 className="font-semibold text-foreground mb-3">Chief Complaints</h3>
            <div className="space-y-2">
              {formData.complaints.map((complaint, idx) => (
                <div key={idx} className={`p-3 rounded border ${highlightedFields.has('complaints') ? 'bg-yellow-100 border-yellow-300' : 'bg-muted border-border'}`}>
                  {idx + 1}. {complaint}
                </div>
              ))}
            </div>
          </div>

          {/* Diagnosis */}
          <div>
            <h3 className="font-semibold text-foreground mb-3">Diagnosis</h3>
            <div className="space-y-2">
              {formData.diagnosis.map((diag, idx) => (
                <div key={idx} className={`p-3 rounded border ${highlightedFields.has('diagnosis') ? 'bg-yellow-100 border-yellow-300' : 'bg-muted border-border'}`}>
                  {idx + 1}. {diag}
                </div>
              ))}
            </div>
          </div>

          {/* Medicines */}
          <div>
            <h3 className="font-semibold text-foreground mb-3">Prescription</h3>
            {formData.medicines.length > 0 ? (
              <div className="space-y-3">
                {formData.medicines.map((med, idx) => (
                  <div key={idx} className={`p-4 rounded border ${highlightedFields.has('medicines') ? 'bg-yellow-100 border-yellow-300' : 'bg-muted border-border'}`}>
                    <p className="font-semibold">{idx + 1}. {med.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Dosage: {med.dosage} | Frequency: {med.frequency} | Duration: {med.duration}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground italic">No medications added yet</p>
            )}
          </div>

          {/* Advice */}
          {formData.advice && (
            <div>
              <h3 className="font-semibold text-foreground mb-3">Advice</h3>
              <div className={`p-4 rounded border ${highlightedFields.has('advice') ? 'bg-yellow-100 border-yellow-300' : 'bg-muted border-border'}`}>
                {formData.advice}
              </div>
            </div>
          )}

          {/* Follow-up */}
          {formData.followUp && (
            <div>
              <h3 className="font-semibold text-foreground mb-3">Follow-up</h3>
              <div className={`p-4 rounded border ${highlightedFields.has('followUp') ? 'bg-yellow-100 border-yellow-300' : 'bg-muted border-border'}`}>
                {formData.followUp}
              </div>
            </div>
          )}
        </Card>

        {/* Conversation History */}
        {conversationHistory.length > 0 && (
          <Card className="p-6 mt-6 bg-muted/30">
            <h3 className="font-semibold text-foreground mb-4">Consultation History</h3>
            <div className="space-y-3 text-sm max-h-64 overflow-y-auto">
              {conversationHistory.map((msg, idx) => (
                <p key={idx} className="text-muted-foreground">
                  <strong className={msg.startsWith('Doctor') ? 'text-foreground' : 'text-primary'}>
                    {msg.split(':')[0]}:
                  </strong>
                  {' ' + msg.split(':').slice(1).join(':')}
                </p>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
