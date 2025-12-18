import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="text-3xl font-bold ">Home Page</div>
      <Link href="/login">Login</Link>
      <Link href="/signup">Signup</Link>
      <Link href="/customiser">Customiser</Link>
    </div>
  )
}
