import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons";
import Link from "next/link";
import Image from "next/image";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-14 flex items-center bg-background">
        <Link href="/" className="flex items-center justify-center">
          <Logo className="h-6 w-6" />
          <span className="sr-only">Classmate AI</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link
            href="/login"
            className="text-sm font-medium hover:underline underline-offset-4"
          >
            Login
          </Link>
          <Button asChild>
            <Link href="/register">Register</Link>
          </Button>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-background">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline text-primary">
                    Revolutionize Your Classroom with Classmate AI
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Your AI-powered learning companion for automated grading, material summarization, and seamless class management.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/register">
                      Get Started
                    </Link>
                  </Button>
                </div>
              </div>
                <Image
                    src="https://picsum.photos/seed/landing-hero/600/400"
                    width="600"
                    height="400"
                    alt="Hero"
                    className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
                    data-ai-hint="education technology"
                />
            </div>
          </div>
        </section>
      </main>
      <footer className="flex items-center justify-center p-4 bg-muted">
        <p className="text-sm text-muted-foreground">&copy; 2024 Classmate AI. All rights reserved.</p>
      </footer>
    </div>
  );
}
