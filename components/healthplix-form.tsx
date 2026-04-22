'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { useSpeechRecognition } from '@/hooks/use-speech-recognition'
import { Mic, MicOff, Plus, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react'

interface VitalsData {
  bp: string
  pulse: number | null
  height: number | null
  weight: number | null
  temperature: number | null
  oxygenSaturation: number | null
  bmi: number | null
  bloodGroup: string
}

interface Complaint {
  id: string
  complaint: string
  frequency?: string
  severity?: string
  duration?: string
}

interface Medicine {
  id: string
  name: string
  dosage: string
  when: string
  frequency: string
  duration: string
}

interface Diagnosis {
  id: string
  diagnosis: string
  code: string
}

export function HealthplixForm() {
  const [patientName, setPatientName] = useState('Daksh Yadav')
  const [patientAge, setPatientAge] = useState('3')
  const [patientId, setPatientId] = useState('SN5762579B')
  const [patientGender, setPatientGender] = useState('Male')
  
  const [vitals, setVitals] = useState<VitalsData>({
    bp: '120/80',
    pulse: 96,
    height: 97,
    weight: 13.65,
    temperature: null,
    oxygenSaturation: 99,
    bmi: 14.51,
    bloodGroup: 'B+',
  })

  const [complaints, setComplaints] = useState<Complaint[]>([
    { id: '1', complaint: 'H/O FALL FROM HEIGHT' },
    { id: '2', complaint: 'BONY SWELLING OVER LEFT\nSIDE OF CHEST' },
  ])

  const [medicines, setMedicines] = useState<Medicine[]>([])

  const [diagnosis, setDiagnosis] = useState<Diagnosis[]>([])

  const [expandedSections, setExpandedSections] = useState({
    vitals: true,
    complaints: true,
    diagnosis: true,
    medicines: true,
  })

  const [quickNotes, setQuickNotes] = useState('')
  const [advice, setAdvice] = useState('')
  const [followUp, setFollowUp] = useState('')
  const [highlightedFields, setHighlightedFields] = useState<Set<string>>(new Set())

  const { isListening, transcript, startListening, stopListening, resetTranscript } = useSpeechRecognition()
  const [isProcessing, setIsProcessing] = useState(false)
  const transcriptRef = useRef('')

  // Auto-fill from voice transcript
  useEffect(() => {
    if (transcript) {
      transcriptRef.current = transcript
    }
  }, [transcript])

  // Auto-process voice when listening stops
  useEffect(() => {
    if (!isListening && transcriptRef.current.trim() && !isProcessing) {
      // Small delay to ensure transcript is fully updated
      const timer = setTimeout(() => {
        processVoiceInput()
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [isListening])

  const processVoiceInput = useCallback(async () => {
    const text = transcriptRef.current
    if (!text.trim()) return

    setIsProcessing(true)
    try {
      const response = await fetch('/api/extract-patient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })

      const data = await response.json()

      if (data.result) {
        const extracted = data.result
        const newHighlighted = new Set<string>()

        // Update vitals
        if (extracted.bloodPressureSystolic && extracted.bloodPressureDiastolic) {
          setVitals((prev) => ({
            ...prev,
            bp: `${extracted.bloodPressureSystolic}/${extracted.bloodPressureDiastolic}`,
          }))
          newHighlighted.add('bp')
        }
        if (extracted.pulse !== null && extracted.pulse !== undefined) {
          setVitals((prev) => ({ ...prev, pulse: extracted.pulse }))
          newHighlighted.add('pulse')
        }
        if (extracted.height !== null && extracted.height !== undefined) {
          setVitals((prev) => ({ ...prev, height: extracted.height }))
          newHighlighted.add('height')
        }
        if (extracted.weight !== null && extracted.weight !== undefined) {
          setVitals((prev) => ({ ...prev, weight: extracted.weight }))
          newHighlighted.add('weight')
        }
        if (extracted.temperature !== null && extracted.temperature !== undefined) {
          setVitals((prev) => ({ ...prev, temperature: extracted.temperature }))
          newHighlighted.add('temperature')
        }
        if (extracted.oxygenSaturation !== null && extracted.oxygenSaturation !== undefined) {
          setVitals((prev) => ({ ...prev, oxygenSaturation: extracted.oxygenSaturation }))
          newHighlighted.add('oxygenSaturation')
        }

        // Update patient info
        if (extracted.name) {
          setPatientName(extracted.name)
          newHighlighted.add('patientName')
        }
        if (extracted.age !== null && extracted.age !== undefined) {
          setPatientAge(String(extracted.age))
          newHighlighted.add('patientAge')
        }

        // Update complaints
        if (extracted.symptoms) {
          setComplaints([{ id: '1', complaint: extracted.symptoms }])
          newHighlighted.add('complaints')
        }
        if (extracted.chiefComplaint) {
          setComplaints((prev) => [
            { id: '1', complaint: extracted.chiefComplaint },
            ...prev.slice(1),
          ])
          newHighlighted.add('complaints')
        }

        // Update notes
        if (extracted.medicalHistory) {
          setQuickNotes(extracted.medicalHistory)
          newHighlighted.add('quickNotes')
        }

        // Update advice
        if (extracted.advice) {
          setAdvice(extracted.advice)
          newHighlighted.add('advice')
        }

        // Update medicines
        if (extracted.currentMedications && Array.isArray(extracted.currentMedications)) {
          const newMedicines = extracted.currentMedications.map((med: string, idx: number) => ({
            id: String(idx + 1),
            name: med,
            dosage: extracted.medicationDosages?.[idx] || '',
            when: '',
            frequency: extracted.medicationFrequencies?.[idx] || '',
            duration: '',
          }))
          if (newMedicines.length > 0) {
            setMedicines(newMedicines)
            newHighlighted.add('medicines')
          }
        }

        // Update diagnosis
        if (extracted.diagnosis && Array.isArray(extracted.diagnosis)) {
          const newDiagnosis = extracted.diagnosis.map((diag: string, idx: number) => ({
            id: String(idx + 1),
            diagnosis: diag,
            code: '',
          }))
          if (newDiagnosis.length > 0) {
            setDiagnosis(newDiagnosis)
            newHighlighted.add('diagnosis')
          }
        }

        // Update complaints from symptoms
        if (extracted.symptoms && Array.isArray(extracted.symptoms)) {
          const newComplaints = extracted.symptoms.map((symptom: string, idx: number) => ({
            id: String(idx + 1),
            complaint: symptom,
          }))
          if (newComplaints.length > 0) {
            setComplaints(newComplaints)
            newHighlighted.add('complaints')
          }
        }

        setHighlightedFields(newHighlighted)
        setTimeout(() => setHighlightedFields(new Set()), 3000)
      }
    } catch (error) {
      console.error('Error processing voice:', error)
    } finally {
      setIsProcessing(false)
      transcriptRef.current = ''
    }
  }, [])

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white border border-border rounded-lg p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground">
                {patientName} <span className="text-lg text-muted-foreground">({patientAge} Y, {patientGender})</span>
              </h1>
              <p className="text-muted-foreground mt-1">ID: {patientId}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">1st Visit</Button>
              <Button variant="outline" size="sm">View Past</Button>
              <Button variant="outline" size="sm">0 Record</Button>
            </div>
          </div>

          {/* Voice Control */}
          <div className="flex gap-2 mb-4 flex-wrap">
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
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Mic className="w-4 h-4" />
                Start Voice Input
              </Button>
            )}
            
            {transcriptRef.current && !isListening && (
              <Button
                onClick={processVoiceInput}
                disabled={isProcessing}
                className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {isProcessing ? 'Processing...' : 'Process'}
              </Button>
            )}

            {transcriptRef.current && (
              <Button
                onClick={() => {
                  resetTranscript()
                  transcriptRef.current = ''
                }}
                variant="outline"
                size="sm"
              >
                Clear
              </Button>
            )}

            {transcriptRef.current && (
              <div className="text-sm text-muted-foreground border border-border rounded px-3 py-2 flex-1 bg-muted">
                {transcriptRef.current}
              </div>
            )}

            {isProcessing && (
              <div className="text-sm text-primary px-3 py-2">
                Processing voice data...
              </div>
            )}
          </div>

          <div className="text-sm text-muted-foreground">
            Load template | Save as template | Clear All
          </div>

          {/* Example Commands */}
          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-foreground mb-2">Voice Input Examples:</h4>
            <div className="space-y-2 text-sm text-foreground">
              <div>
                <strong>Example 1 (Vitals):</strong>
                <p className="text-muted-foreground">
                  &quot;Blood pressure 120 over 80, pulse 96, height 170 centimeters, weight 75 kilograms, temperature 98.6, oxygen saturation 99&quot;
                </p>
              </div>
              <div>
                <strong>Example 2 (Patient Info):</strong>
                <p className="text-muted-foreground">
                  &quot;Patient name is John Smith, age 45, male, blood group B positive&quot;
                </p>
              </div>
              <div>
                <strong>Example 3 (Complete):</strong>
                <p className="text-muted-foreground">
                  &quot;Name John Smith, age 40, male, blood pressure 120 over 80, pulse 72, height 175 cm, weight 70 kg, chief complaint headache and fever, diagnosis migraine and viral infection, prescribe paracetamol 500mg twice daily, ibuprofen 400mg three times daily, advice rest and hydration&quot;
                </p>
              </div>
              <div>
                <strong>Example 4 (Symptoms):</strong>
                <p className="text-muted-foreground">
                  &quot;Symptoms are cough, fever, fatigue, and sore throat, severity moderate, duration 3 days&quot;
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Notes */}
        <div className="bg-white border border-border rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="font-semibold text-foreground">Quick Notes</h3>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Edit2 className="w-4 h-4" />
            </Button>
          </div>
          <Textarea
            value={quickNotes}
            onChange={(e) => setQuickNotes(e.target.value)}
            placeholder="Add quick notes..."
            className={`min-h-24 ${highlightedFields.has('quickNotes') ? 'bg-yellow-100' : ''}`}
          />
        </div>

        {/* Vitals Section */}
        <div className="bg-white border border-border rounded-lg shadow-sm">
          <div
            className="p-4 border-b border-border flex items-center justify-between cursor-pointer hover:bg-muted"
            onClick={() => toggleSection('vitals')}
          >
            <h3 className="font-semibold text-foreground">Vitals</h3>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <Edit2 className="w-4 h-4" />
              </Button>
              {expandedSections.vitals ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </div>

          {expandedSections.vitals && (
            <div className="p-4 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="py-2 px-2 font-medium text-muted-foreground">BP</td>
                      <td className="py-2 px-2">
                        <Input
                          value={vitals.bp}
                          onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                          className={`text-lg font-semibold ${
                            highlightedFields.has('bp') ? 'bg-yellow-100' : ''
                          }`}
                        />
                      </td>
                      <td className="py-2 px-2 text-muted-foreground">mmHg</td>
                      <td className="py-2 px-2 font-medium text-muted-foreground">Pulse</td>
                      <td className="py-2 px-2">
                        <Input
                          type="number"
                          value={vitals.pulse || ''}
                          onChange={(e) => setVitals({ ...vitals, pulse: parseInt(e.target.value) || null })}
                          className={`text-lg font-semibold ${
                            highlightedFields.has('pulse') ? 'bg-yellow-100' : ''
                          }`}
                        />
                      </td>
                      <td className="py-2 px-2 text-muted-foreground">bpm</td>
                      <td className="py-2 px-2 font-medium text-muted-foreground">Height</td>
                      <td className="py-2 px-2">
                        <Input
                          type="number"
                          value={vitals.height || ''}
                          onChange={(e) => setVitals({ ...vitals, height: parseInt(e.target.value) || null })}
                          className={`text-lg font-semibold ${
                            highlightedFields.has('height') ? 'bg-yellow-100' : ''
                          }`}
                        />
                      </td>
                      <td className="py-2 px-2 text-muted-foreground">cm</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-2 font-medium text-muted-foreground">Weight</td>
                      <td className="py-2 px-2">
                        <Input
                          type="number"
                          value={vitals.weight || ''}
                          onChange={(e) => setVitals({ ...vitals, weight: parseFloat(e.target.value) || null })}
                          step="0.01"
                          className={`text-lg font-semibold ${
                            highlightedFields.has('weight') ? 'bg-yellow-100' : ''
                          }`}
                        />
                      </td>
                      <td className="py-2 px-2 text-muted-foreground">kg</td>
                      <td className="py-2 px-2 font-medium text-muted-foreground">Temperature</td>
                      <td className="py-2 px-2">
                        <Input
                          type="number"
                          value={vitals.temperature || ''}
                          onChange={(e) => setVitals({ ...vitals, temperature: parseFloat(e.target.value) || null })}
                          className={`text-lg font-semibold ${
                            highlightedFields.has('temperature') ? 'bg-yellow-100' : ''
                          }`}
                        />
                      </td>
                      <td className="py-2 px-2 text-muted-foreground">°F</td>
                      <td className="py-2 px-2 font-medium text-muted-foreground">SPO2</td>
                      <td className="py-2 px-2">
                        <Input
                          type="number"
                          value={vitals.oxygenSaturation || ''}
                          onChange={(e) => setVitals({ ...vitals, oxygenSaturation: parseInt(e.target.value) || null })}
                          className={`text-lg font-semibold ${
                            highlightedFields.has('oxygenSaturation') ? 'bg-yellow-100' : ''
                          }`}
                        />
                      </td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-2 px-2 font-medium text-muted-foreground">BMI</td>
                      <td className="py-2 px-2 font-semibold">{vitals.bmi?.toFixed(2) || '-'}</td>
                      <td className="py-2 px-2 text-muted-foreground">kg/m²</td>
                      <td className="py-2 px-2 font-medium text-muted-foreground">Blood Group</td>
                      <td className="py-2 px-2">
                        <Input
                          value={vitals.bloodGroup}
                          onChange={(e) => setVitals({ ...vitals, bloodGroup: e.target.value })}
                          className="text-lg font-semibold"
                          list="blood-groups"
                        />
                        <datalist id="blood-groups">
                          <option>O+</option>
                          <option>O-</option>
                          <option>A+</option>
                          <option>A-</option>
                          <option>B+</option>
                          <option>B-</option>
                          <option>AB+</option>
                          <option>AB-</option>
                        </datalist>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Complaints Section */}
        <div className="bg-white border border-border rounded-lg shadow-sm">
          <div
            className="p-4 border-b border-border flex items-center justify-between cursor-pointer hover:bg-muted"
            onClick={() => toggleSection('complaints')}
          >
            <h3 className="font-semibold text-foreground">Complaints</h3>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <Plus className="w-4 h-4" />
              </Button>
              {expandedSections.complaints ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </div>

          {expandedSections.complaints && (
            <div className="p-4">
              <div className="space-y-3">
                {complaints.map((complaint, idx) => (
                  <div
                    key={complaint.id}
                    className={`flex gap-3 p-3 border border-border rounded ${
                      highlightedFields.has('complaints') ? 'bg-yellow-100' : 'bg-muted'
                    }`}
                  >
                    <span className="font-semibold text-muted-foreground">{idx + 1}</span>
                    <div className="flex-1">
                      <Textarea
                        value={complaint.complaint}
                        onChange={(e) => {
                          const updated = [...complaints]
                          updated[idx].complaint = e.target.value
                          setComplaints(updated)
                        }}
                        className="text-sm"
                      />
                    </div>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                onClick={() => {
                  setComplaints([...complaints, {
                    id: String(complaints.length + 1),
                    complaint: '',
                  }])
                }}
                variant="outline"
                size="sm"
                className="mt-3 gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Complaint
              </Button>
            </div>
          )}
        </div>

        {/* Diagnosis Section */}
        <div className="bg-white border border-border rounded-lg shadow-sm">
          <div
            className="p-4 border-b border-border flex items-center justify-between cursor-pointer hover:bg-muted"
            onClick={() => toggleSection('diagnosis')}
          >
            <h3 className="font-semibold text-foreground">Diagnosis</h3>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <Plus className="w-4 h-4" />
              </Button>
              {expandedSections.diagnosis ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </div>

          {expandedSections.diagnosis && (
            <div className="p-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2 font-semibold text-muted-foreground">#</th>
                    <th className="text-left py-2 px-2 font-semibold text-muted-foreground">Diagnosis</th>
                    <th className="text-left py-2 px-2 font-semibold text-muted-foreground">ICD Code</th>
                  </tr>
                </thead>
                <tbody>
                  {diagnosis.map((item, idx) => (
                    <tr key={item.id} className={`border-b border-border hover:bg-muted ${highlightedFields.has('diagnosis') ? 'bg-yellow-100' : ''}`}>
                      <td className="py-2 px-2">{idx + 1}</td>
                      <td className="py-2 px-2">
                        <Input
                          value={item.diagnosis}
                          onChange={(e) => {
                            const updated = [...diagnosis]
                            updated[idx].diagnosis = e.target.value
                            setDiagnosis(updated)
                          }}
                          className="text-sm"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <Input
                          value={item.code}
                          onChange={(e) => {
                            const updated = [...diagnosis]
                            updated[idx].code = e.target.value
                            setDiagnosis(updated)
                          }}
                          className="text-sm"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {diagnosis.length > 0 && (
                <Button
                  onClick={() => {
                    setDiagnosis([...diagnosis, {
                      id: String(diagnosis.length + 1),
                      diagnosis: '',
                      code: '',
                    }])
                  }}
                  variant="outline"
                  size="sm"
                  className="mt-3 gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Diagnosis
                </Button>
              )}
              {diagnosis.length === 0 && (
                <div className="text-sm text-muted-foreground py-4 text-center">
                  <Button
                    onClick={() => {
                      setDiagnosis([{
                        id: '1',
                        diagnosis: '',
                        code: '',
                      }])
                    }}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Diagnosis
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Medicines Section */}
        <div className="bg-white border border-border rounded-lg shadow-sm">
          <div
            className="p-4 border-b border-border flex items-center justify-between cursor-pointer hover:bg-muted"
            onClick={() => toggleSection('medicines')}
          >
            <h3 className="font-semibold text-foreground">Medicines</h3>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <Plus className="w-4 h-4" />
              </Button>
              {expandedSections.medicines ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </div>

          {expandedSections.medicines && (
            <div className="p-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2 font-semibold text-muted-foreground">#</th>
                    <th className="text-left py-2 px-2 font-semibold text-muted-foreground">Medicine</th>
                    <th className="text-left py-2 px-2 font-semibold text-muted-foreground">Dosage</th>
                    <th className="text-left py-2 px-2 font-semibold text-muted-foreground">When</th>
                    <th className="text-left py-2 px-2 font-semibold text-muted-foreground">Frequency</th>
                    <th className="text-left py-2 px-2 font-semibold text-muted-foreground">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((med, idx) => (
                    <tr key={med.id} className={`border-b border-border hover:bg-muted ${highlightedFields.has('medicines') ? 'bg-yellow-100' : ''}`}>
                      <td className="py-2 px-2">{idx + 1}</td>
                      <td className="py-2 px-2">
                        <Input value={med.name} onChange={(e) => {
                          const updated = [...medicines]
                          updated[idx].name = e.target.value
                          setMedicines(updated)
                        }} className="text-sm" />
                      </td>
                      <td className="py-2 px-2">
                        <Input value={med.dosage} onChange={(e) => {
                          const updated = [...medicines]
                          updated[idx].dosage = e.target.value
                          setMedicines(updated)
                        }} className="text-sm" />
                      </td>
                      <td className="py-2 px-2">
                        <Input value={med.when} onChange={(e) => {
                          const updated = [...medicines]
                          updated[idx].when = e.target.value
                          setMedicines(updated)
                        }} className="text-sm" />
                      </td>
                      <td className="py-2 px-2">
                        <Input value={med.frequency} onChange={(e) => {
                          const updated = [...medicines]
                          updated[idx].frequency = e.target.value
                          setMedicines(updated)
                        }} className="text-sm" />
                      </td>
                      <td className="py-2 px-2">
                        <Input value={med.duration} onChange={(e) => {
                          const updated = [...medicines]
                          updated[idx].duration = e.target.value
                          setMedicines(updated)
                        }} className="text-sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {medicines.length > 0 && (
                <Button
                  onClick={() => {
                    setMedicines([...medicines, {
                      id: String(medicines.length + 1),
                      name: '',
                      dosage: '',
                      when: '',
                      frequency: '',
                      duration: '',
                    }])
                  }}
                  variant="outline"
                  size="sm"
                  className="mt-3 gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Medicine
                </Button>
              )}
              {medicines.length === 0 && (
                <div className="text-sm text-muted-foreground py-4 text-center">
                  <Button
                    onClick={() => {
                      setMedicines([{
                        id: '1',
                        name: '',
                        dosage: '',
                        when: '',
                        frequency: '',
                        duration: '',
                      }])
                    }}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Medicine
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Advice Section */}
        <div className="bg-white border border-border rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="font-semibold text-foreground">Advice</h3>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Edit2 className="w-4 h-4" />
            </Button>
          </div>
          <Textarea
            value={advice}
            onChange={(e) => setAdvice(e.target.value)}
            placeholder="Add advice for the patient..."
            className={`min-h-20 ${highlightedFields.has('advice') ? 'bg-yellow-100' : ''}`}
          />
        </div>

        {/* Follow Up Section */}
        <div className="bg-white border border-border rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="font-semibold text-foreground">Follow Up</h3>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Edit2 className="w-4 h-4" />
            </Button>
          </div>
          <Textarea
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            placeholder="Add follow-up instructions..."
            className="min-h-20"
          />
        </div>

        {/* Save Buttons */}
        <div className="flex gap-2 justify-end">
          <Button variant="outline">Save as Template</Button>
          <Button className="bg-primary text-primary-foreground">Save Consultation</Button>
          <Button variant="destructive">End Consultation</Button>
        </div>
      </div>
    </div>
  )
}
