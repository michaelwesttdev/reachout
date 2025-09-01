"use client"
import React, { useState } from 'react'
import Login from './_components/Login';
import Signup from './_components/Signup';

export type PageType = "login"|"register";

export default function AuthPage() {
    const [currentPage,setCurrentPage]=useState<"login"|"register">("login");
    function handlePageChange(page:typeof currentPage){
        setCurrentPage(page);
    }
    return currentPage==="login"? <Login handlePageChange={handlePageChange}/>:<Signup handlePageChange={handlePageChange}/>
}