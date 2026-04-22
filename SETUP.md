# Healthplix Medical Form with Voice Input - Setup & Features

## Project Overview
A professional medical form application inspired by Healthplix EHR system with AI-powered voice-activated auto-fill capabilities. Built with Next.js 16, React 19, TypeScript, and Groq AI.

---

## Key Features

### 1. Professional Medical Form Layout
- **Patient Header:** Name, age, gender, ID, contact info
- **Vitals Section:** BP, pulse, height, weight, temperature, SpO2, BMI, blood group
- **Quick Notes:** Medical history and observations
- **Complaints:** Numbered list of patient complaints and symptoms
- **Diagnosis:** ICD code support for diagnoses
- **Medicines:** Dosage, frequency, duration tracking
- **Advice:** Doctor recommendations and advice
- **Follow-up:** Follow-up scheduling

### 2. Voice-Activated Auto-Fill
- **Start/Stop Voice:** One-click voice recording with visual feedback
- **Real-time Transcription:** Live speech-to-text display
- **Auto-Processing:** Automatic form filling when listening stops
- **Yellow Highlighting:** Newly filled fields highlighted for 3 seconds
- **Multiple Entries:** Auto-creates separate rows for medicines, diagnoses, and complaints

### 3. Smart Extraction
The Groq AI model extracts:
- Patient demographics (name, age, gender, blood group)
- All vital signs with proper unit conversion
- Chief complaints and symptoms as separate entries
- Multiple diagnoses automatically
- Medicines with dosages, frequencies, and durations
- Advice and medical history
- Contact and insurance information

### 4. User-Friendly Interface
- **Expandable Sections:** Collapse/expand sections with chevron buttons
- **Add Buttons:** Manually add more entries for medicines, diagnoses, complaints
- **Edit & Delete:** Modify or remove any entry
- **Clear Transcript:** Reset voice input if needed
- **Manual Override:** Edit any auto-filled field

---

## Technical Stack

### Frontend
- **Framework:** Next.js 16 with App Router
- **UI Framework:** React 19 with TypeScript
- **Component Library:** shadcn/ui with Radix UI
- **Styling:** Tailwind CSS v4 with custom theme
- **Icons:** Lucide React
- **Speech Recognition:** Web Speech API (browser native)

### Backend
- **Runtime:** Node.js via Next.js API Routes
- **AI Provider:** Groq with Llama 3.3 70B model
- **AI SDK:** Vercel AI SDK 6

### Development
- **Package Manager:** pnpm
- **Bundler:** Turbopack (Next.js 16 default)
- **Type Checking:** TypeScript 5.7

---

## Project Structure

```
/vercel/share/v0-project/
├── app/
│   ├── page.tsx              # Main page
│   ├── layout.tsx            # Root layout with metadata
│   ├── globals.css           # Global styles and theme
│   └── api/
│       └── extract-patient/  # AI extraction API
│           └── route.ts      # API route handler
├── components/
│   ├── healthplix-form.tsx   # Main medical form component
│   ├── ui/                   # shadcn/ui components
│   └── ...
├── hooks/
│   └── use-speech-recognition.ts  # Speech-to-text hook
├── VOICE_GUIDE.md            # Voice input guide with examples
├── SETUP.md                  # This file
└── package.json
```

---

## API Integration

### `/api/extract-patient` (POST)
Extracts structured patient data from voice transcription.

**Request:**
```json
{
  "text": "Patient name is John Smith, age 45, blood pressure 120 over 80..."
}
```

**Response:**
```json
{
  "result": {
    "name": "John Smith",
    "age": 45,
    "bloodPressureSystolic": 120,
    "bloodPressureDiastolic": 80,
    "currentMedications": ["Paracetamol", "Ibuprofen"],
    "medicationDosages": ["500mg", "400mg"],
    "medicationFrequencies": ["Twice daily", "Three times daily"],
    "diagnosis": ["Viral fever", "Headache"],
    "symptoms": ["Cough", "Fever", "Fatigue"],
    ...
  }
}
```

---

## Color Theme

The application uses a professional medical blue color scheme:
- **Primary:** Blue (oklch 0.32, 0.18, 235) - Professional authority
- **Secondary:** Light blue-gray (oklch 0.92, 0.02, 225)
- **Accent:** Cyan (oklch 0.48, 0.22, 250) - Medical precision
- **Background:** Very light blue (oklch 0.96, 0.01, 225)
- **Success:** Teal (oklch 0.58, 0.2, 160) - Positive actions
- **Warning:** Amber (oklch 0.72, 0.18, 70) - Important alerts

---

## Voice Input Examples

### Basic Vitals
"Blood pressure 120 over 80, pulse 96, height 170 centimeters, weight 75 kilograms"

### Complete Patient
"Patient name John Smith, age 45, male, blood group B positive. Blood pressure 130 over 85, pulse 88, height 175 cm, weight 80 kg. Diagnosis viral fever and migraine. Prescribe paracetamol 500mg twice daily, advice rest."

### Multiple Medicines
"Prescribe paracetamol 500 milligrams twice daily for 5 days, ibuprofen 400 milligrams three times daily for 7 days, cough syrup 10 milliliters at night for 10 days"

See `VOICE_GUIDE.md` for more detailed examples.

---

## Environment Variables

### Required
- `GROQ_API_KEY` - Groq API key for accessing Llama 3.3 model

The API key must be set in your Vercel project environment variables.

---

## Installation & Running

### Prerequisites
- Node.js 18+ 
- pnpm (or npm/yarn)
- Groq API key

### Local Development
```bash
# Install dependencies
pnpm install

# Set up environment variables
# Create .env.local with: GROQ_API_KEY=your_key

# Run development server
pnpm dev

# Open http://localhost:3000
```

### Production Deployment
```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

---

## Browser Compatibility

Voice input requires browser support for Web Speech API:
- **Chrome/Edge:** Full support
- **Firefox:** Limited support (consider enabling flag)
- **Safari:** Full support on iOS 14.5+, macOS 10.15+
- **Mobile Browsers:** Variable support - test before deployment

---

## Features by Section

### Vitals Auto-Fill
- [x] Blood Pressure (systolic/diastolic)
- [x] Pulse/Heart Rate
- [x] Height
- [x] Weight
- [x] Temperature
- [x] Oxygen Saturation
- [x] Blood Group
- [x] BMI (calculated)

### Patient Info Auto-Fill
- [x] Name
- [x] Age
- [x] Gender
- [x] Blood Group
- [x] Contact Number
- [x] Emergency Contact
- [x] Insurance ID

### Medical Info Auto-Fill
- [x] Chief Complaint
- [x] Symptoms (as separate entries)
- [x] Diagnosis (as separate entries)
- [x] Medical History
- [x] Allergies
- [x] Current Medications
- [x] Medication Dosages
- [x] Medication Frequencies
- [x] Advice
- [x] Follow-up

---

## Customization

### Modifying Colors
Edit `/app/globals.css` CSS variables:
```css
:root {
  --primary: oklch(0.32 0.18 235); /* Change primary color */
  --accent: oklch(0.48 0.22 250);  /* Change accent color */
  /* ... other colors ... */
}
```

### Adding New Fields
1. Add state in `healthplix-form.tsx`
2. Add extraction logic in `/api/extract-patient/route.ts`
3. Add UI input in form JSX
4. Add highlighting support

### Modifying AI Behavior
Edit the system prompt in `/api/extract-patient/route.ts` to change extraction rules and priorities.

---

## Performance Optimization

- **Streaming:** API uses streaming for faster response
- **Memoization:** useCallback prevents unnecessary re-renders
- **Code Splitting:** Components lazy-loaded where appropriate
- **CSS:** Tailwind CSS optimized with purge
- **Bundling:** Turbopack provides fast builds

---

## Troubleshooting

### Voice Not Working
1. Check browser microphone permissions
2. Ensure HTTPS (required for Web Speech API)
3. Test microphone in browser settings
4. Try different browser (Chrome recommended)

### Form Not Filling
1. Check Groq API key is set correctly
2. Verify network request in browser DevTools
3. Check browser console for errors
4. Ensure microphone captured clear audio
5. Try speaking more clearly with full context

### Slow Performance
1. Check network connectivity
2. Monitor API response time in DevTools Network tab
3. Clear browser cache if needed
4. Restart development server

---

## Support & Documentation

- **Voice Input Guide:** See `VOICE_GUIDE.md` for detailed usage examples
- **API Documentation:** Check `/api/extract-patient/route.ts` for technical details
- **Component Props:** All components have TypeScript interfaces defined
- **Styling:** Tailwind CSS utility classes with custom theme

---

## Future Enhancements

- [ ] Real-time transcript editing during recording
- [ ] Export to PDF functionality
- [ ] Template management (save/load consultation templates)
- [ ] Integration with EHR database
- [ ] Multi-language support
- [ ] Offline mode with sync
- [ ] Prescription printing
- [ ] Patient history tracking
- [ ] Batch import from CSV
- [ ] Advanced analytics and reporting

---

## License & Attribution

Built with Next.js, React, Tailwind CSS, shadcn/ui, Groq AI, and Vercel AI SDK.

---

## Contact & Support

For issues or feature requests, check the browser console logs and verify your Groq API configuration.
