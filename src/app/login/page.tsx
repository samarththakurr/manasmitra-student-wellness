import { LoginForm } from "@/components/auth/LoginForm"

export const metadata = {
  title: "Login | Manasmitra",
  description: "Sign in to your Manasmitra account"
}

export default function Page(): JSX.Element {
  return (
    <>
      <LoginForm />
    </>
  )
}