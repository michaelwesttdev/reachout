"use client"
import { getProfile, handleLogin, handleRegistration } from "@/actions/auth_actions";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useToast } from "./use-toast";
import { User } from "@/lib/types";

interface AuthContextType {
    isLoggedIn:boolean,
    loading:boolean,
    user:any,
    token:string|null
    Login:(username:string,password:string)=>void;
    Register:(username:string,password:string)=>void;
}

const AuthContext = createContext<AuthContextType|null>(null);

export function AuthContextProvider({children}:{children:React.ReactNode}){
    const [isLoggedIn,setIsLoggedIn] = useState(false);
    const [loading,setLoading] = useState(false);
    const {showToast} = useToast()
    const [user,setUser] = useState<User|null>(null);
    const [token,setToken] = useState<string|null>(null);
    async function Login(username:string,password:string){
        setLoading(true);
        const res = await handleLogin({username,password});
        if(res){
            setIsLoggedIn(true)
            showToast({
                title:"Success",
                description:"Login Successfull",
                variant:"success"
            })
        }else{
            setIsLoggedIn(false);
            showToast({
                title:"Failed",
                description:"Login Has Failed",
                variant:"error"
            })
        }
        setLoading(false)
    }
    async function Register(username:string,password:string){
        setLoading(true);
        const res = await handleRegistration({username,password});
        if(res){
            setIsLoggedIn(true)
            showToast({
                title:"Success",
                description:"Registration Successfull",
                variant:"success"
            })
        }else{
            setIsLoggedIn(false);
            showToast({
                title:"Failed",
                description:"Registration Has Failed",
                variant:"error"
            })
        }
        setLoading(false)
    }

    useEffect(()=>{
        getProfile().then(res=>{
            if(res===null){
                setIsLoggedIn(false)
            }
            console.log("called profile")
            setUser(typeof res==="object"?res?.user:null);
            setToken(typeof res==="object"?res?.token as string:null);
        }).catch(e=>{
            setUser(null);
            console.error(e)
        })
    },[isLoggedIn])
    return (
        <AuthContext.Provider value={{
            token,
            loading,
            isLoggedIn,
            user,
            Register,
            Login
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = ()=>{
    const context = useContext(AuthContext);
    if(!context){
        console.error("useAuth must be used withing the AuthContextProvider");
    }
    return context;
}