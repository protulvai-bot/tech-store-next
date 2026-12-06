import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";
export const metadata: Metadata = { title: "Sign in", robots: { index: false } };
export default function Login() { return <div className="w sec"><h1 className="t">Sign in or create an account</h1><LoginForm /></div>; }
