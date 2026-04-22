# Healthplix Medical Form with AI Voice Input

A professional medical consultation form application with intelligent voice-activated auto-fill powered by Groq AI and Web Speech API.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat-square)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-cyan?style=flat-square)](https://tailwindcss.com)
[![Groq AI](https://img.shields.io/badge/Groq%20AI-Llama%203.3-orange?style=flat-square)](https://groq.com)

## Features

### Voice-Activated Auto-Fill
- 🎤 Click "Start Voice Input" and speak patient information
- 🤖 AI automatically extracts and fills form fields
- 💛 Yellow highlighting shows newly filled fields
- ⚡ Auto-processes when you stop speaking

### Professional Medical Form
Comprehensive form with organized sections:
- **Patient Information:** Name, age, gender, contact, insurance
- **Vitals:** BP, pulse, height, weight, temperature, SpO2, blood group
- **Complaints:** Numbered list of symptoms
- **Diagnosis:** With ICD code support
- **Medicines:** Dosage, frequency, duration
- **Advice:** Doctor recommendations
- **Follow-up:** Scheduling information

### Smart AI Extraction
The integrated Groq Llama 3.3 model recognizes:
- Medical terminology (blood pressure, pulse, etc.)
- Units and measurements (mg, cm, kg, etc.)
- Multiple medicines as separate entries
- Symptoms and diagnoses as lists
- Healthcare-specific context

### User-Friendly Interface
- Expandable sections for better organization
- Add/Edit/Delete buttons for all entries
- Manual override for any auto-filled field
- Clear, professional Healthplix-inspired design
- Responsive layout for all screen sizes

## Quick Start

### Prerequisites
- Node.js 18+
- Groq API key (free at [groq.com](https://console.groq.com))

### Installation

```bash
# Clone or download the project
cd your-project

# Install dependencies
pnpm install

# Set environment variables
echo "GROQ_API_KEY=your_groq_api_key_here" > .env.local

# Start development server
pnpm dev
```

Visit `http://localhost:3000` and start speaking!

## Usage Examples

### Example 1: Quick Vitals
**Say:** "Blood pressure 120 over 80, pulse 96, height 170 centimeters, weight 75 kilograms"

**Result:** All vitals fields auto-filled ✓

### Example 2: Complete Patient
**Say:** "Patient name John Smith, age 45, male, blood pressure 130 over 85, pulse 88, chief complaint headache and fever, diagnosis migraine, prescribe paracetamol 500 milligrams twice daily"

**Result:** Multiple sections auto-populated ✓

### Example 3: Multiple Medicines
**Say:** "Prescribe paracetamol 500 milligrams twice daily for 5 days, ibuprofen 400 milligrams three times daily for 7 days, cough syrup 10 milliliters at night"

**Result:** Three separate medicine entries created ✓

For more detailed examples, see `VOICE_GUIDE.md`.

## How It Works

```
User speaks → Browser captures audio → Web Speech API transcribes
    ↓
Transcript sent to /api/extract-patient
    ↓
Groq Llama 3.3 model extracts structured data
    ↓
Form fields auto-populated with yellow highlight
    ↓
Data persists for editing
```

## Project Structure

```
├── app/
│   ├── api/extract-patient/route.ts    # AI extraction API
│   ├── page.tsx                         # Main page
│   ├── layout.tsx                       # Root layout
│   └── globals.css                      # Theme & styles
├── components/
│   ├── healthplix-form.tsx              # Main form component
│   └── ui/                              # shadcn/ui components
├── hooks/
│   └── use-speech-recognition.ts        # Speech API hook
├── VOICE_GUIDE.md                       # Voice examples & tips
├── SETUP.md                             # Technical documentation
└── README.md                            # This file
```

## Configuration

### Environment Variables
Required in `.env.local`:
```env
GROQ_API_KEY=your_groq_api_key_here
```

### Customization
Edit colors in `app/globals.css`:
```css
:root {
  --primary: oklch(0.32 0.18 235);    /* Medical blue */
  --accent: oklch(0.48 0.22 250);     /* Cyan accent */
  /* ... other colors ... */
}
```

## API

### POST /api/extract-patient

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
    "pulse": null,
    "currentMedications": ["Medicine1", "Medicine2"],
    "diagnosis": ["Condition1", "Condition2"],
    ...
  }
}
```

## Technology Stack

- **Frontend:** Next.js 16, React 19, TypeScript
- **UI:** shadcn/ui, Radix UI, Tailwind CSS
- **Speech:** Web Speech API (native browser)
- **AI:** Groq with Llama 3.3 70B model
- **Backend:** Next.js API Routes
- **Tools:** pnpm, Turbopack, ESLint

## Browser Support

| Browser | Microphone | Speech-to-Text | Status |
|---------|-----------|-----------------|--------|
| Chrome  | ✓         | ✓               | Full support |
| Edge    | ✓         | ✓               | Full support |
| Safari  | ✓         | ✓               | Full support (iOS 14.5+) |
| Firefox | ✓         | ~               | Limited support |

**Note:** Web Speech API requires HTTPS in production.

## Performance

- ⚡ Turbopack bundler for instant builds
- 🎯 Streaming AI responses
- 💾 Optimized CSS with Tailwind purging
- 🔄 Efficient state management with React hooks
- 📦 Code splitting for faster initial load

## Tips for Best Results

1. **Speak Clearly:** Use clear pronunciation for medical terms
2. **Full Context:** Say "blood pressure 120 over 80" not just "120 80"
3. **Medical Terms:** Use standard medical terminology
4. **One Section:** Process vitals first, then complaints, then medicines
5. **Review:** Always verify yellow-highlighted fields
6. **Edit:** Manually correct any misrecognized data

## Troubleshooting

### Microphone Not Working
- Check browser permissions for microphone access
- Verify microphone is working in browser settings
- Test with another microphone app
- Restart browser and try again

### Form Not Filling
- Review transcript in the gray box below buttons
- Ensure you're speaking medical information
- Click "Process" button if auto-processing didn't trigger
- Check browser console for API errors

### Poor Extraction
- Speak more clearly and slowly
- Use full medical terms
- Provide complete information (e.g., "120 over 80" for BP)
- Check transcript is accurate before processing

## Documentation

- **Voice Guide:** See `VOICE_GUIDE.md` for detailed usage and examples
- **Setup Guide:** See `SETUP.md` for technical documentation
- **Code Comments:** TypeScript interfaces and functions are documented inline

## Development

```bash
# Install dependencies
pnpm install

# Start development server (hot reload)
pnpm dev

# Build for production
pnpm build

# Run production build
pnpm start

# Type checking
pnpm tsc --noEmit

# Formatting
pnpm format
```

## Future Roadmap

- [ ] Multi-language support
- [ ] PDF export functionality
- [ ] Patient history tracking
- [ ] Template management
- [ ] Offline mode with sync
- [ ] Database integration
- [ ] Advanced analytics
- [ ] Batch import/export
- [ ] Mobile app version
- [ ] Real-time collaboration

## Contributing

This is a demonstration project. Feel free to fork and customize for your needs.

## License

MIT License - See LICENSE file for details

## Support

- Check `VOICE_GUIDE.md` for usage examples
- Review `SETUP.md` for technical details
- Check browser console for debugging information
- Verify Groq API key is correctly configured

## Credits

Built with:
- [Next.js](https://nextjs.org/) - React framework
- [React](https://react.dev/) - UI library
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [shadcn/ui](https://ui.shadcn.com/) - Component library
- [Groq](https://groq.com/) - AI inference
- [Vercel AI SDK](https://sdk.vercel.ai/) - AI integration

---

**Ready to start?** Click "Start Voice Input" above and try one of these examples:

> "Patient name is John Smith, age 45, male, blood pressure 120 over 80, pulse 96, height 175 centimeters, weight 75 kilograms, chief complaint headache, diagnosis migraine"

Enjoy using Healthplix Medical Form with AI Voice Input! 🏥🎤
# Compounder-Ai
