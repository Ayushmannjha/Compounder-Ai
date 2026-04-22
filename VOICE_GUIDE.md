# Medical Form Voice Input Guide

## Overview
The Healthplix-style medical form now supports comprehensive voice-activated auto-fill. Simply speak patient information and the form fills automatically with highlighted fields.

## How to Use

### Step 1: Start Voice Input
Click the **"Start Voice Input"** button at the top of the form. The button will change to **"Stop Listening"** with a pulsing mic icon.

### Step 2: Speak Patient Information
Speak clearly and naturally. The form will transcribe your speech in real-time below the buttons.

### Step 3: Auto-Processing
When you stop speaking, the form automatically processes the voice input after 0.5 seconds and fills in detected fields with **yellow highlighting**.

### Step 4: Review & Edit
All filled fields are highlighted in yellow for 3 seconds so you can easily verify what was extracted. You can manually edit any field if needed.

---

## Voice Input Examples

### Example 1: Basic Vitals
**Say:** "Blood pressure 120 over 80, pulse 96, height 170 centimeters, weight 75 kilograms, temperature 98.6 fahrenheit, oxygen saturation 99 percent"

**Result:** All vitals fields are auto-filled
- BP: 120/80
- Pulse: 96 bpm
- Height: 170 cm
- Weight: 75 kg
- Temperature: 98.6°F
- SpO2: 99%

---

### Example 2: Patient Information
**Say:** "Patient name is John Smith, age 45, male, blood group B positive"

**Result:** Patient header updated
- Name: John Smith
- Age: 45
- Gender: Male
- Blood Group: B+

---

### Example 3: Complaints and Symptoms
**Say:** "Chief complaint is headache and fever. Symptoms are cough, body ache, and fatigue. Duration 3 days, severity moderate"

**Result:** Complaints section auto-filled
- Complaint 1: headache
- Complaint 2: fever
- Complaint 3: cough
- Complaint 4: body ache
- Complaint 5: fatigue

---

### Example 4: Diagnosis
**Say:** "Diagnosis is viral fever, upper respiratory infection, and migraine"

**Result:** Diagnosis section auto-filled with each diagnosis on separate rows
- Diagnosis 1: viral fever
- Diagnosis 2: upper respiratory infection
- Diagnosis 3: migraine

---

### Example 5: Medicines
**Say:** "Prescribe paracetamol 500 milligrams twice daily for 5 days, ibuprofen 400 milligrams three times daily for 7 days, cough syrup 10 milliliters at night for 10 days"

**Result:** Medicines section auto-filled
- Medicine 1: Paracetamol, Dosage: 500mg, Frequency: Twice daily, Duration: 5 days
- Medicine 2: Ibuprofen, Dosage: 400mg, Frequency: Three times daily, Duration: 7 days
- Medicine 3: Cough syrup, Dosage: 10ml, Frequency: At night, Duration: 10 days

---

### Example 6: Advice and Follow-up
**Say:** "Advice is take complete rest, stay hydrated, take medicines on time, avoid dairy products. Follow up after 5 days"

**Result:**
- Advice: Updated with instructions
- Follow-up: 5 days

---

### Example 7: Complete Patient Record
**Say:** "Patient name is Rajesh Kumar, age 35, male, blood group O positive. Blood pressure 130 over 85, pulse 88, height 175 centimeters, weight 80 kilograms, temperature 99.2 fahrenheit, oxygen saturation 97 percent. Chief complaint is persistent cough for one week. Symptoms include sore throat, fatigue, and slight fever. Diagnosis is acute bronchitis and pharyngitis. Prescribe azithromycin 500 milligrams once daily for 5 days, paracetamol 650 milligrams three times daily for 7 days, throat lozenges. Advice is complete bed rest, warm fluids, avoid smoking. Follow up after one week if symptoms persist."

**Result:** Complete form filled with:
- Patient info (name, age, gender, blood group)
- All vitals
- Complaints and symptoms
- Diagnosis
- Medicines with dosages
- Advice
- Follow-up instructions

---

## Supported Medical Terms

The AI recognizes common medical terminology:

### Units
- "milligrams" or "mg"
- "grams" or "g"
- "milliliters" or "ml"
- "centimeters" or "cm"
- "kilograms" or "kg"
- "fahrenheit" or "F"
- "celsius" or "C"
- "percent" or "%"

### Vital Signs
- "Blood pressure / BP"
- "Pulse / Heart rate"
- "Temperature / Temp"
- "Oxygen saturation / SpO2 / O2"
- "Height"
- "Weight"
- "Blood group / Blood type"

### Frequency Terms
- "Once daily" / "Once a day"
- "Twice daily" / "Two times a day"
- "Three times daily"
- "Four times daily"
- "Every morning"
- "Every night"
- "Before meals" / "After meals"

### Duration Terms
- "For 3 days"
- "For one week"
- "For 10 days"
- "For 2 weeks"
- "For one month"

---

## Tips for Best Results

1. **Speak Clearly:** Use clear pronunciation for medical terms
2. **Numbers as Words:** Say "one hundred twenty" instead of "120"
3. **Full Descriptions:** Say "blood pressure 120 over 80" rather than just "120 80"
4. **One Section at a Time:** Process vitals first, then complaints, then medicines (optional but recommended)
5. **Check Transcription:** Review the transcript box before it's processed
6. **Manual Corrections:** Always review yellow-highlighted fields and correct if needed

---

## Features

✓ Real-time speech-to-text transcription
✓ Auto-processing when listening stops
✓ Visual highlighting of filled fields (yellow background)
✓ Support for multiple medicines, diagnoses, and complaints
✓ Comprehensive vital signs capture
✓ Patient information extraction
✓ Medical history and advice notes
✓ Manual "Add" buttons for medicines, diagnoses, and complaints
✓ Edit and delete functionality for all entries
✓ Clear button to reset transcript

---

## Troubleshooting

### Voice Not Being Recognized?
- Check browser microphone permissions
- Ensure microphone is working
- Speak closer to microphone
- Restart browser if needed

### Form Not Filling?
- Check that you're speaking medical information (numbers, vitals, medicines, etc.)
- Review the transcript in the gray box - it should show what was captured
- Click "Process" button if auto-processing didn't trigger
- Check browser console for any errors

### Incorrect Extraction?
- The AI works best with clear, structured information
- Say "blood pressure 120 over 80" not just "120 80"
- Use full medication names and dosages
- Always verify and manually correct if needed

### Highlighted Fields Disappeared?
- The yellow highlighting auto-clears after 3 seconds to reduce visual clutter
- The data remains filled in the form

---

## Next Steps

- Review all auto-filled fields carefully
- Make any manual corrections needed
- Add additional information using the "Add" buttons
- Save the form when complete
- Use "Save as template" for future similar patients
