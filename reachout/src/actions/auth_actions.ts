"use server"

import { BACKEND__API_URL } from "@/lib/utils"

export async function handleLogin({username,password}:{username:string,password:string}){
    try {
        const res = await fetch(`${BACKEND__API_URL}/auth/login`,{
            method:"POST",
            headers:{
             "Content-Type":"application/json"
            },
            credentials:"include",
            body:JSON.stringify({username,password})
        });
        console.log(res)
        const data = await res.json();
        if(!data.ok){
            return false;
        }
        return true;
    } catch (error) {
        console.log(error)
        return false;
    }
}
export async function handleRegistration({username,password}:{username:string,password:string}){
    try {
        const res = await fetch(`${BACKEND__API_URL}/api/auth/register`,{
            method:"POST",
            body:JSON.stringify({username,password})
        });
        const data = await res.json();
        if(!data.ok){
            return false;
        }
        return true;
    } catch (error) {
        console.log(error)
        return false;
    }
}