"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { PatientForm, PatientData } from "./patient-form"
import { VoiceControl } from "./voice-control"
import { useSpeechRecognition } from "@/hooks/use-speech-recognition"
import { Save, RotateCcw, CheckCircle } from "lucide-react"

const emptyPatientData: PatientData = {
  name: null,
  age: null,
  gender: null,
  weight: null,
  height: null,
  bloodPressureSystolic: null,
  bloodPressureDiastolic: null,
  pulse: null,
  temperature: null,
  oxygenSaturation: null,
  bloodGroup: null,
  allergies: null,
  currentMedications: null,
  chiefComplaint: null,
  symptoms: null,
  medicalHistory: null,
  contactNumber: null,
  emergencyContact: null,
  insuranceId: null,
}

export function PatientDashboard() {
  const [patientData, setPatientData] = useState<PatientData>(emptyPatientData)
  const [isProcessing, setIsProcessing] = useState(false)
  const [highlightedFields, setHighlightedFields] = useState<string[]>([])
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle")

  const {
    transcript,
    isListening,
    isSupported,
    error,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({ lang: "en-US", continuous: true })

  // Process transcript when user stops speaking
  const processTranscript = useCallback(async (text: string) => {
    console.log("[v0] processTranscript called with:", text)
    if (!text.trim()) return

    setIsProcessing(true)
    try {
      console.log("[v0] Calling /api/extract-patient...")
      const response = await fetch("/api/extract-patient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      })

      const data = await response.json()
      console.log("[v0] API response:", data)

      if (data.result) {
        const extracted = data.result
        const newHighlighted: string[] = []

        // Merge extracted data with existing data
        console.log("[v0] Extracted data:", extracted)
        setPatientData((prev) => {
          const updated = { ...prev }

          Object.keys(extracted).forEach((key) => {
            const value = extracted[key as keyof PatientData]
            if (value !== null && value !== undefined) {
              console.log("[v0] Setting field:", key, "=", value)
              ;(updated as Record<string, unknown>)[key] = value
              newHighlighted.push(key)
            }
          })

          console.log("[v0] Updated patient data:", updated)
          return updated
        })

        // Highlight newly filled fields
        setHighlightedFields(newHighlighted)

        // Remove highlight after animation
        setTimeout(() => {
          setHighlightedFields([])
        }, 2000)
      }
    } catch (err) {
      console.error("Failed to process speech:", err)
    } finally {
      setIsProcessing(false)
    }
  }, [])

  // Handle stop listening - process the transcript
  const handleStopListening = useCallback(() => {
    stopListening()
    if (transcript.trim()) {
      processTranscript(transcript)
    }
  }, [stopListening, transcript, processTranscript])

  // Auto-process after silence (when listening stops naturally)
  useEffect(() => {
    if (!isListening && transcript.trim() && !isProcessing) {
      const timer = setTimeout(() => {
        processTranscript(transcript)
        resetTranscript()
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [isListening, transcript, isProcessing, processTranscript, resetTranscript])

  const handleReset = () => {
    setPatientData(emptyPatientData)
    resetTranscript()
    setSaveStatus("idle")
  }

  const handleSave = async () => {
    setSaveStatus("saving")
    // Simulate save - in production, this would call an API
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setSaveStatus("saved")
    setTimeout(() => setSaveStatus("idle"), 2000)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <span className="text-lg font-bold text-primary-foreground">P</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                Patient Dashboard
              </h1>
              <p className="text-xs text-muted-foreground">
                AI Voice-Enabled Form
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={saveStatus === "saving"}
            >
              {saveStatus === "saved" ? (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Saved
                </>
              ) : saveStatus === "saving" ? (
                <>
                  <span className="mr-2 h-4 w-4 animate-spin">⏳</span>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Patient
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Voice Control Section */}
        <section className="mb-8">
          <VoiceControl
            isListening={isListening}
            isProcessing={isProcessing}
            isSupported={isSupported}
            transcript={transcript}
            error={error}
            onStartListening={startListening}
            onStopListening={handleStopListening}
          />
        </section>

        {/* Patient Form */}
        <section>
          <PatientForm
            data={patientData}
            onChange={setPatientData}
            highlightedFields={highlightedFields}
          />
        </section>
      </main>
    </div>
  )
}
