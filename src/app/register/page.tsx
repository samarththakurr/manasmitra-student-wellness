import { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Register | Manasmitra",
  description: "Create your Manasmitra account",
};

export default function Page(): JSX.Element {
  return <RegisterForm />;
}