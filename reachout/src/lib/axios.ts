import axios from "axios";
import { BACKEND__API_URL } from "./utils";

export const api = axios.create({
  baseURL: BACKEND__API_URL, 
  withCredentials: true, // 🔑 ensures cookies are sent & received
  headers: {
    "Content-Type": "application/json",
  },
});