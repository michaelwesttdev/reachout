"use client"
import { ArrowLeft, Loader, Lock } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { PageType } from '../page'
import { useAuth } from '@/hooks/use-auth'

type Props = {
    handlePageChange: (page:PageType)=>void
}

export default function Login({handlePageChange }: Props) {
    const [loginUsername, setLoginUsername] = useState("")
    const [loginPassword, setLoginPassword] = useState("")
    const [error, setError] = useState("")
    const router = useRouter();
    const auth = useAuth();
    const handleLogin = async() => {
        if (!loginUsername.trim() || !loginPassword.trim()) {
            setError("Please enter both username and password")
            return
        }
        await auth?.Login(loginUsername,loginPassword);
        clearForm()
        router.push("/dashboard")
    }
    const clearForm= ()=>{
        setLoginPassword("");
        setLoginUsername("");
    }
    return (
        <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
            <div className="flex flex-col items-center justify-center min-h-screen px-6 pb-20">
                <div className="text-center space-y-8 max-w-sm w-full">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back
                    </button>

                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                        <Lock className="h-12 w-12 text-primary" />
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-3xl font-bold text-foreground">Welcome Back</h1>
                        <p className="text-muted-foreground">Login to your anonymous account</p>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-foreground">Username</label>
                            <input
                                type="text"
                                value={loginUsername}
                                onChange={(e) => setLoginUsername(e.target.value)}
                                placeholder="Enter your username"
                                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-foreground">Password</label>
                            <input
                                type="password"
                                value={loginPassword}
                                onChange={(e) => setLoginPassword(e.target.value)}
                                placeholder="Enter your password"
                                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>

                        {error && (
                            <p className="text-sm text-destructive">{error}</p>
                        )}

                        <button
                        disabled={auth?.loading}
                            onClick={handleLogin}
                            className="w-full flex items-center justify-center select-none bg-primary text-primary-foreground py-4 px-8 rounded-2xl font-bold text-lg shadow-xl hover:bg-primary/90 transition-all duration-200"
                        >
                            {
                                auth?.loading?(
                                    <Loader className='animate-spin'/>
                                ):"Login"
                            }
                        </button>
                        <p className='mt-4'>Don't have an account? <span onClick={()=>{
                            clearForm();
                            handlePageChange("register");
                        }} className='text-blue-600 underline underline-offset-2 cursor-pointer hover:text-blue-500 transition-colors'>Create one 😎</span></p>
                    </div>
                </div>
            </div>
        </div>
    )
}