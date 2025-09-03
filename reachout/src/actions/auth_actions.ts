"use server"
import { api } from "@/lib/axios";
import { cookies } from "next/headers";

export async function handleLogin({ username, password }: { username: string, password: string }) {
    try {
        const res = await api.post(`/auth/login`, {
            username,
            password
        })
        const coocies = await cookies();
        const setCookie = res.headers["set-cookie"];
        if (setCookie?.length) {
            setCookie.forEach((cookieStr) => {
                const [pair, ...rest] = cookieStr.split(";");
                const [name, value] = pair.split("=");
                const exp = rest.find(item=>item.toLowerCase().startsWith("expires"));
                const [_,expDate] = exp?.split("=")??[];

                coocies.set({
                    name: name.trim(),
                    value: value.trim(),
                    path: "/",
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax", // or match your backend
                    expires:new Date(expDate)
                })
            })
        }
        const data = await res.data;
        if (!data.ok) {
            return false;
        }
        return true;
    } catch (error) {
        console.log(error)
        return false;
    }
}
export async function handleRegistration({ username, password }: { username: string, password: string }) {
    try {
        const res = await api.post(`/auth/register`, {
            username,
            password
        })
        const setCookie = res.headers["set-cookie"];
        const coocies = await cookies();
        if (setCookie) {
            // Parse and re-set them inside Next.js
            // If backend sends multiple cookies, split them
            setCookie.forEach((cookieStr) => {
                const [pair, ...rest] = cookieStr.split(";");
                const [name, value] = pair.split("=");
                const exp = rest.find(item=>item.toLowerCase().startsWith("expires"));
                const [_,expDate] = exp?.split("=")??[];
                coocies.set({
                    name: name.trim(),
                    value: value.trim(),
                    path: "/",
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax", // or match your backend
                    expires:new Date(expDate)
                })
            })
        }
        const data = await res.data;
        if (!data.ok) {
            return false;
        }
        return true;
    } catch (error) {
        console.log(error)
        return false;
    }
}

export async function getProfile(){
    const coocies = await cookies();
    const cookie = await coocies.get(process.env.SESSION_COOKIE_KEY||"");
    if(!cookie) return null;
    try {
        const res = await api.get("/auth/profile",{
            headers:{
                Authorization:`Bearer ${cookie.value}`
            }
        });
        if(!res.data.ok){
            throw new Error(res.data.message);
        }
        return {user:res.data.profile,token:cookie.value};
    } catch (error) {
        return null;
    }
}