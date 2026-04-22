"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Simple client-side auth simulation. Replace with real API call as needed.
    if (!email || !password) {
      setError("Please enter email and password")
      return
    }

    // Fake auth: store a flag in localStorage and navigate to the form
    try {
      localStorage.setItem("compunder_auth", "true")
      router.push("/")
    } catch (err) {
      console.error("Storage error:", err)
      setError("Failed to sign in")
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-lg border bg-card p-6">
        <h1 className="mb-2 text-lg font-semibold">Sign in to Compunder AI</h1>
        <p className="mb-4 text-sm text-muted-foreground">Enter any credentials to continue (demo)</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border px-3 py-2 bg-transparent text-sm"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border px-3 py-2 bg-transparent text-sm"
              placeholder="password"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex items-center justify-between">
            <Button type="submit">Sign in</Button>
            <Button variant="ghost" onClick={() => { setEmail("demo@demo.com"); setPassword("demo") }}>
              Fill demo
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
