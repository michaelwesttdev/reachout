"use server"
import { api } from "@/lib/axios";
import { cookies } from "next/headers";

export async function createUser(data:any){
    const coocies = await cookies();
    const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
    if(!cookie) return null;
    try {
        console.log(data)
        const res = await api.post("/users",data,{
            headers:{
                Authorization:`Bearer ${cookie.value}`
            }
        });

        if(!res.data.ok){
            throw new Error(res.data.message);
        }
        return true
    } catch (error) {
        return false;
    }
}
export async function updateUser(id:string,data:any){
    const coocies = await cookies();
    const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
    if(!cookie) return null;
    try {
        const res = await api.put(`/users/${id}`,data,{
            headers:{
                Authorization:`Bearer ${cookie.value}`
            }
        });

        if(!res.data.ok){
            throw new Error(res.data.message);
        }
        return true
    } catch (error) {
        return false;
    }
}
export async function getAllUsers(){
    const coocies = await cookies();
    const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
    if(!cookie) return null;
    try {
        const res = await api.get("/users",{
            headers:{
                Authorization:`Bearer ${cookie.value}`
            }
        });

        if(!res.data.ok){
            throw new Error(res.data.message);
        }
        return res.data.users
    } catch (error) {
        return [];
    }
}
export async function getAllProfessionals(){
    const coocies = await cookies();
    const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
    if(!cookie) return null;
    try {
        const res = await api.get("/users/prof",{
            headers:{
                Authorization:`Bearer ${cookie.value}`
            }
        });

        if(!res.data.ok){
            throw new Error(res.data.message);
        }
        return res.data.professionals
    } catch (error) {
        return [];
    }
}
export async function deleteUser(id:string){
    const coocies = await cookies();
    const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
    if(!cookie) return false;
    try {
        const res = await api.delete(`/users${id}`,{
            headers:{
                Authorization:`Bearer ${cookie.value}`
            }
        });

        if(!res.data.ok){
            throw new Error(res.data.message);
        }
        return true;
    } catch (error) {
        return false;
    }
}
export async function deactivateUser(id:string){
    const coocies = await cookies();
    const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
    if(!cookie) return false;
    try {
        const res = await api.put(`/users/deactivate/${id}`,{
            headers:{
                Authorization:`Bearer ${cookie.value}`
            }
        });

        if(!res.data.ok){
            throw new Error(res.data.message);
        }
        return true
    } catch (error) {
        return false;
    }
}