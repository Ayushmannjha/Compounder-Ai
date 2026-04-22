"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { HealthplixForm } from "@/components/healthplix-form"

export default function HomePage() {
  const router = useRouter()
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null)

  useEffect(() => {
    try {
      const flag = localStorage.getItem("compunder_auth")
      if (flag === "true") {
        setIsAuthed(true)
      } else {
        setIsAuthed(false)
        router.push("/login")
      }
    } catch (err) {
      console.error("Auth check failed:", err)
      setIsAuthed(false)
      router.push("/login")
    }
  }, [router])

  if (isAuthed === null) return <div />
  if (!isAuthed) return <div />

  return <HealthplixForm />
}
