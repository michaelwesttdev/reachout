"use client"
import { handleLogin, handleRegistration } from "@/actions/auth_actions";
import { createContext, useContext, useMemo, useState } from "react";
import { useToast } from "./use-toast";

interface AuthContextType {
    isLoggedIn:boolean,
    loading:boolean,
    user:any
    Login:(username:string,password:string)=>void;
    Register:(username:string,password:string)=>void;
}

const AuthContext = createContext<AuthContextType|null>(null);

export function AuthContextProvider({children}:{children:React.ReactNode}){
    const [isLoggedIn,setIsLoggedIn] = useState(false);
    const [loading,setLoading] = useState(false);
    const {showToast} = useToast()
    const user = useMemo(()=>{
        return {}
    },[isLoggedIn]);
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
    return (
        <AuthContext.Provider value={{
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