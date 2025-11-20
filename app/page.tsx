"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const user = localStorage.getItem("user")
    if (!user) {
      router.push("/login")
    } else {
      const userData = JSON.parse(user)
      if (userData.role === "Admin") {
        router.push("/dashboard/admin")
      } else {
        router.push("/dashboard/super-admin")
      }
    }
  }, [router])

  return null
}
