import { LucideProps } from "lucide-react";
import { ForwardRefExoticComponent, RefAttributes } from "react";

export interface Feature {
    icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
    emoji: string;
    title: string;
    href: string;
    description: string;
    color: string;
    hoverColor: string;
}

export interface User{
    id:string
    createdAt: Date;
    username: string;
    password: string;
    email: string;
    profession: string;
    fullName: string;
    role: "User"|"Professional"|"Admin";
    updatedAt: Date;
    isActive: boolean;
}