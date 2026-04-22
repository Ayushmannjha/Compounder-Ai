"use client"

import Link from "next/link"
import React from "react"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Menu } from "lucide-react"

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <span className="text-lg font-bold text-primary-foreground">C</span>
            </div>
            <div className="hidden sm:block">
              <h2 className="text-sm font-semibold text-foreground">Compunder AI</h2>
              <p className="text-xs text-muted-foreground">AI Medical Assistant</p>
            </div>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-2">
          <Link href="/" className="text-sm text-foreground hover:text-primary">Home</Link>
          <Link href="/dashboard" className="text-sm text-foreground hover:text-primary">Dashboard</Link>
          <Link href="/forms" className="text-sm text-foreground hover:text-primary">Forms</Link>
          <Link href="/voice" className="text-sm text-foreground hover:text-primary">Voice</Link>
        </nav>

        <div className="flex items-center gap-2">
          <div className="md:hidden">
            <Button variant="ghost" size="sm">
              <Menu className="h-4 w-4" />
            </Button>
          </div>
          <Link href="/profile">
            <Avatar className="h-8 w-8" />
          </Link>
        </div>
      </div>
    </header>
  )
}
