import Link from "next/link";
import { ArrowRight, Users, Repeat, CalendarCheck } from "lucide-react";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-4">
          <span className="text-lg font-bold">Skill Swap</span>
          <div className="flex items-center gap-2">
            <ModeToggle />
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/register">Sign up</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-6 py-20 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Teach what you know.
            <br />
            Learn what you don&apos;t.
          </h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            Post the skills you can teach and the skills you want to learn. Find a match,
            send a swap request, and schedule a session — all in one place.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/auth/register">
                Get started <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/auth/login">Log in</Link>
            </Button>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-6 pb-20 grid gap-6 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <Users className="size-6 mb-2 text-primary" />
              <CardTitle>Find your match</CardTitle>
              <CardDescription>
                Browse members by the skills they offer or want, and filter by location.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Repeat className="size-6 mb-2 text-primary" />
              <CardTitle>Send a swap request</CardTitle>
              <CardDescription>
                Offer one of your skills in exchange for something you want to learn.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CalendarCheck className="size-6 mb-2 text-primary" />
              <CardTitle>Schedule a session</CardTitle>
              <CardDescription>
                Once accepted, agree on a date and time and keep it on your dashboard.
              </CardDescription>
            </CardHeader>
          </Card>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        Community Skill-Swap
      </footer>
    </div>
  );
}
