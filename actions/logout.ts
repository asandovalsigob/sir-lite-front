"use server"

import { signOut } from "@/auth"
import { redirect } from "next/navigation"

export const logout = async () => {
    try {
        await signOut({ redirect: false });
        redirect("/login");
    } catch (error) {
        console.error("Error durante el logout:", error);
        redirect("/login");
    }
}