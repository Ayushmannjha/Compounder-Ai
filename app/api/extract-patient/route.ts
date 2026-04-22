import { generateText } from "ai"
import { createGroq } from "@ai-sdk/groq"

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
})

export async function POST(req: Request) {
  try {
    const { text } = await req.json()

    if (!text || typeof text !== "string") {
      return Response.json({ error: "No text provided" }, { status: 400 })
    }

    const { text: responseText } = await generateText({
      model: groq("llama-3.3-70b-versatile"),
      messages: [
        {
          role: "system",
          content: `You are a medical data extraction assistant. Extract patient information from spoken text and return it as a JSON object.

You MUST return ONLY a valid JSON object with these fields (use null for fields not mentioned):
{
  "name": string or null,
  "age": number or null,
  "gender": string or null (Male/Female/Other),
  "weight": number or null (in kg),
  "height": number or null (in cm),
  "bloodPressureSystolic": number or null,
  "bloodPressureDiastolic": number or null,
  "pulse": number or null (beats per minute),
  "temperature": number or null (Fahrenheit),
  "oxygenSaturation": number or null (percentage),
  "bloodGroup": string or null (A+, A-, B+, B-, AB+, AB-, O+, O-),
  "allergies": string or null,
  "currentMedications": string[] or null (array of medication names),
  "medicationDosages": string[] or null (array of dosages matching medications),
  "medicationFrequencies": string[] or null (array of frequencies matching medications),
  "chiefComplaint": string or null,
  "symptoms": string[] or null (array of individual symptoms),
  "diagnosis": string[] or null (array of diagnoses),
  "medicalHistory": string or null,
  "advice": string or null,
  "contactNumber": string or null,
  "emergencyContact": string or null,
  "insuranceId": string or null
}

IMPORTANT:
- Extract ONLY information explicitly mentioned
- Return null for any field not mentioned
- For blood pressure like "120 over 80", extract systolic=120, diastolic=80
- Convert units if necessary (pounds to kg, feet/inches to cm)
- For medications, extract each medication separately in arrays
- For symptoms, split multiple symptoms into separate array items
- For diagnosis, extract each diagnosis separately
- Be precise with medical data - don't guess
- Return ONLY the JSON object, no other text`,
        },
        {
          role: "user",
          content: `Extract patient information from this spoken text:\n\n"${text}"`,
        },
      ],
    })

    // Parse the JSON from the response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      console.error("No JSON found in response:", responseText)
      return Response.json({ error: "Failed to parse AI response" }, { status: 500 })
    }

    const result = JSON.parse(jsonMatch[0])
    return Response.json({ result })
  } catch (error) {
    console.error("AI processing error:", error)
    return Response.json({ error: "AI processing failed" }, { status: 500 })
  }
}
