"use client"
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { generateUsername } from '../utils/user_name_generator'
import { ArrowLeft, Loader, User } from 'lucide-react'
import { PageType } from '../page'
import { useAuth } from '@/hooks/use-auth'

type Props = {
    handlePageChange: (page:PageType)=>void
}

export default function Signup({handlePageChange }: Props) {
    const [password, setPassword] = useState("")
    const [generatedUsername, setGeneratedUsername] = useState("")
    const [error, setError] = useState("")
    const router = useRouter();
    const auth = useAuth();
    const handleCreateAccount = async() => {
        if (!password.trim()) {
            setError("Please enter a password")
            return
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters")
            return
        }

        await auth?.Register(generatedUsername,password);
        clearForm()

        router.push("/dashboard")
    }
    const startRegistration = () => {
        const newUsername = generateUsername()
        setGeneratedUsername(newUsername)
        setError("")
    }

    const clearForm= ()=>{
        setGeneratedUsername("");
        setPassword("");
    }

    useEffect(()=>{
        startRegistration();
    },[handlePageChange])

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
                        <User className="h-12 w-12 text-primary" />
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-3xl font-bold text-foreground">Create Your Anonymous Account</h1>
                        <p className="text-muted-foreground">Your identity stays completely private</p>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-4 border border-border/50">
                            <label className="block text-sm font-medium text-foreground mb-2">Your Generated Username</label>
                            <div className="bg-primary/10 rounded-xl p-3 text-center">
                                <span className="text-lg font-bold text-primary">{generatedUsername}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">Save this username - you'll need it to login later</p>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-foreground">Create a Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter a secure password"
                                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                            <p className="text-xs text-muted-foreground">Use something only you know - avoid personal info</p>
                        </div>

                        {error && (
                            <p className="text-sm text-destructive">{error}</p>
                        )}

                        <button
                        disabled={auth?.loading}
                            onClick={handleCreateAccount}
                            className="w-full flex items-center justify-center select-none bg-primary text-primary-foreground py-4 px-8 rounded-2xl font-bold text-lg shadow-xl hover:bg-primary/90 transition-all duration-200"
                        >
                            {
                                auth?.loading?(
                                    <Loader className='animate-spin'/>
                                ):"Create Account & Continue"
                            }
                        </button>
                        <p className='mt-4'>Already have an account? <span onClick={()=>{
                            clearForm();
                            handlePageChange("login");
                        }} className='text-blue-600 underline underline-offset-2 cursor-pointer hover:text-blue-500 transition-colors'>login 😁</span></p>
                    </div>
                </div>
            </div>
        </div>
    )
}