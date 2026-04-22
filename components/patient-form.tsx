"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { User, Heart, Activity, FileText, Phone } from "lucide-react"

export interface PatientData {
  name: string | null
  age: number | null
  gender: string | null
  weight: number | null
  height: number | null
  bloodPressureSystolic: number | null
  bloodPressureDiastolic: number | null
  pulse: number | null
  temperature: number | null
  oxygenSaturation: number | null
  bloodGroup: string | null
  allergies: string | null
  currentMedications: string | null
  chiefComplaint: string | null
  symptoms: string | null
  medicalHistory: string | null
  contactNumber: string | null
  emergencyContact: string | null
  insuranceId: string | null
}

interface PatientFormProps {
  data: PatientData
  onChange: (data: PatientData) => void
  highlightedFields?: string[]
}

export function PatientForm({
  data,
  onChange,
  highlightedFields = [],
}: PatientFormProps) {
  const updateField = <K extends keyof PatientData>(
    field: K,
    value: PatientData[K]
  ) => {
    onChange({ ...data, [field]: value })
  }

  const isHighlighted = (field: string) => highlightedFields.includes(field)

  const inputClass = (field: string) =>
    `transition-all duration-300 ${
      isHighlighted(field)
        ? "ring-2 ring-accent bg-accent/10 animate-pulse"
        : ""
    }`

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Personal Information */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <User className="h-5 w-5 text-primary" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="Enter patient name"
              value={data.name || ""}
              onChange={(e) => updateField("name", e.target.value || null)}
              className={inputClass("name")}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                type="number"
                placeholder="Years"
                value={data.age || ""}
                onChange={(e) =>
                  updateField("age", e.target.value ? Number(e.target.value) : null)
                }
                className={inputClass("age")}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="gender">Gender</Label>
              <Select
                value={data.gender || ""}
                onValueChange={(value) => updateField("gender", value || null)}
              >
                <SelectTrigger className={inputClass("gender")}>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                placeholder="kg"
                value={data.weight || ""}
                onChange={(e) =>
                  updateField("weight", e.target.value ? Number(e.target.value) : null)
                }
                className={inputClass("weight")}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="height">Height (cm)</Label>
              <Input
                id="height"
                type="number"
                placeholder="cm"
                value={data.height || ""}
                onChange={(e) =>
                  updateField("height", e.target.value ? Number(e.target.value) : null)
                }
                className={inputClass("height")}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="bloodGroup">Blood Group</Label>
            <Select
              value={data.bloodGroup || ""}
              onValueChange={(value) => updateField("bloodGroup", value || null)}
            >
              <SelectTrigger className={inputClass("bloodGroup")}>
                <SelectValue placeholder="Select blood group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="A+">A+</SelectItem>
                <SelectItem value="A-">A-</SelectItem>
                <SelectItem value="B+">B+</SelectItem>
                <SelectItem value="B-">B-</SelectItem>
                <SelectItem value="AB+">AB+</SelectItem>
                <SelectItem value="AB-">AB-</SelectItem>
                <SelectItem value="O+">O+</SelectItem>
                <SelectItem value="O-">O-</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Vital Signs */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <Heart className="h-5 w-5 text-destructive" />
            Vital Signs
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label>Blood Pressure (mmHg)</Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Systolic"
                value={data.bloodPressureSystolic || ""}
                onChange={(e) =>
                  updateField(
                    "bloodPressureSystolic",
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className={inputClass("bloodPressureSystolic")}
              />
              <span className="text-muted-foreground">/</span>
              <Input
                type="number"
                placeholder="Diastolic"
                value={data.bloodPressureDiastolic || ""}
                onChange={(e) =>
                  updateField(
                    "bloodPressureDiastolic",
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className={inputClass("bloodPressureDiastolic")}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="pulse">Pulse (bpm)</Label>
              <Input
                id="pulse"
                type="number"
                placeholder="bpm"
                value={data.pulse || ""}
                onChange={(e) =>
                  updateField("pulse", e.target.value ? Number(e.target.value) : null)
                }
                className={inputClass("pulse")}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="temperature">Temperature (°F)</Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                placeholder="°F"
                value={data.temperature || ""}
                onChange={(e) =>
                  updateField(
                    "temperature",
                    e.target.value ? Number(e.target.value) : null
                  )
                }
                className={inputClass("temperature")}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="oxygenSaturation">Oxygen Saturation (SpO2 %)</Label>
            <Input
              id="oxygenSaturation"
              type="number"
              placeholder="%"
              value={data.oxygenSaturation || ""}
              onChange={(e) =>
                updateField(
                  "oxygenSaturation",
                  e.target.value ? Number(e.target.value) : null
                )
              }
              className={inputClass("oxygenSaturation")}
            />
          </div>
        </CardContent>
      </Card>

      {/* Medical Information */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <Activity className="h-5 w-5 text-accent" />
            Medical Information
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="chiefComplaint">Chief Complaint</Label>
            <Textarea
              id="chiefComplaint"
              placeholder="Primary reason for visit"
              value={data.chiefComplaint || ""}
              onChange={(e) => updateField("chiefComplaint", e.target.value || null)}
              className={inputClass("chiefComplaint")}
              rows={2}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="symptoms">Current Symptoms</Label>
            <Textarea
              id="symptoms"
              placeholder="Describe current symptoms"
              value={data.symptoms || ""}
              onChange={(e) => updateField("symptoms", e.target.value || null)}
              className={inputClass("symptoms")}
              rows={2}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="allergies">Allergies</Label>
            <Input
              id="allergies"
              placeholder="Known allergies"
              value={data.allergies || ""}
              onChange={(e) => updateField("allergies", e.target.value || null)}
              className={inputClass("allergies")}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="currentMedications">Current Medications</Label>
            <Textarea
              id="currentMedications"
              placeholder="List current medications"
              value={data.currentMedications || ""}
              onChange={(e) =>
                updateField("currentMedications", e.target.value || null)
              }
              className={inputClass("currentMedications")}
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Contact & History */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <Phone className="h-5 w-5 text-primary" />
            Contact & History
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="contactNumber">Contact Number</Label>
            <Input
              id="contactNumber"
              type="tel"
              placeholder="Phone number"
              value={data.contactNumber || ""}
              onChange={(e) => updateField("contactNumber", e.target.value || null)}
              className={inputClass("contactNumber")}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="emergencyContact">Emergency Contact</Label>
            <Input
              id="emergencyContact"
              placeholder="Name and phone number"
              value={data.emergencyContact || ""}
              onChange={(e) =>
                updateField("emergencyContact", e.target.value || null)
              }
              className={inputClass("emergencyContact")}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="insuranceId">Insurance ID</Label>
            <Input
              id="insuranceId"
              placeholder="Insurance policy number"
              value={data.insuranceId || ""}
              onChange={(e) => updateField("insuranceId", e.target.value || null)}
              className={inputClass("insuranceId")}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="medicalHistory">
              <FileText className="mr-1 inline h-4 w-4" />
              Medical History
            </Label>
            <Textarea
              id="medicalHistory"
              placeholder="Relevant medical history"
              value={data.medicalHistory || ""}
              onChange={(e) => updateField("medicalHistory", e.target.value || null)}
              className={inputClass("medicalHistory")}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
