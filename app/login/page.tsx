"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      if (!username || !password) {
        setError("Username dan password harus diisi")
        setLoading(false)
        return
      }

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Login gagal, silakan coba lagi")
        setLoading(false)
        return
      }

      // Simpan user data ke localStorage
      localStorage.setItem("user", JSON.stringify(data.data))

      if (data.data.role === "Admin") {
        router.push("/dashboard/admin")
      } else if (data.data.role === "Super Admin") {
        router.push("/dashboard/super-admin")
      } else {
        setError("Role tidak dikenali")
        setLoading(false)
        return
      }
    } catch (err) {
      console.error("[v0] Login error:", err)
      setError("Terjadi kesalahan, silakan coba lagi")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-border/50 shadow-2xl">
          <div className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/20 mb-4">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4m0 0L4 7m16 0l-8 4m0 0l8 4m-8-4v10l8-4m0 0l-8-4m0 0L4 15m16 0l-8 4"
                  />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-2">SI Pengadaan</h1>
              <p className="text-muted-foreground text-sm">Sistem Informasi Pengadaan Barang & Jasa</p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Username</label>
                <Input
                  type="text"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-input border-border"
                  disabled={loading}
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-input border-border"
                  disabled={loading}
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-6"
              >
                {loading ? "Sedang Login..." : "Login"}
              </Button>
            </form>

            <p className="text-xs text-muted-foreground text-center mt-6">
              Test Credentials:
              <br />
              Username: <strong>admin</strong> | Password: <strong>hashed_password_admin</strong>
              <br />
              Username: <strong>super admin</strong> | Password: <strong>hashed_password_superadmin</strong>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
