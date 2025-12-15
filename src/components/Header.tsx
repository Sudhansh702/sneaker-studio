import Link from "next/link";

export default function Header(){
    return (
        <header className="flex justify-between items-center p-4">
            <Link href="/" className="text-2xl font-bold">Sneaker Studio</Link>
            <nav className="flex gap-4">
                <Link href="/login">Login</Link>
                <Link href="/signup">Signup</Link>
            </nav>
        </header>
    )
}