import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Mail,
  Monitor,
  Smartphone,
} from "lucide-react";
import { Brand } from "../../components/brand";

export const metadata = {
  title: "Get Started | FlowFits",
  description:
    "Start with FlowFits on mobile, get your AI-generated first week, then connect a trainer.",
};

const steps = [
  {
    title: "Open the mobile app",
    description:
      "FlowFits for clients is designed for the phone. Install the app and create your client account there.",
  },
  {
    title: "Complete onboarding",
    description:
      "Tell us your goal, body data, experience, equipment, and food preferences.",
  },
  {
    title: "Receive your AI week one",
    description:
      "Your first workout and meal plan is generated automatically after onboarding.",
  },
  {
    title: "Connect a trainer",
    description:
      "After week one, use a trainer invite code to continue with human coaching.",
  },
];

export default function GetStartedPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#17191A] text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-10">
          <Brand href="/" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#12E6DF]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-start gap-12 px-5 py-16 lg:grid-cols-2 lg:px-10 lg:py-24">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0F7C80] bg-[#0F7C80]/10 px-4 py-2">
            <Smartphone className="h-4 w-4 text-[#12E6DF]" />
            <span className="font-mono text-xs font-bold tracking-wider text-[#12E6DF]">
              FOR CLIENTS
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl">
            Start with FlowFits
            <span className="block text-[#12E6DF]">on your phone.</span>
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-8 text-gray-400">
            Client accounts are created inside the FlowFits mobile app. The web
            dashboard on this site is for personal trainers.
          </p>

          <ol className="mt-9 space-y-5">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#12E6DF]/10 font-mono text-sm font-bold text-[#12E6DF]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="font-semibold">{step.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-gray-400">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="min-w-0 space-y-5">
          <div className="rounded-3xl border border-white/10 bg-[#202324] p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#12E6DF]/10">
                <Smartphone className="h-6 w-6 text-[#12E6DF]" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#12E6DF]">
                  MOBILE APP
                </p>
                <h2 className="mt-1 text-xl font-bold">Get the install link</h2>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-gray-400">
              The client app is distributed directly by the FlowFits team.
              Request the install link, then sign in and complete onboarding.
            </p>

            <a
              href="mailto:flowfitsdev@gmail.com?subject=FlowFits%20mobile%20app%20access"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#12E6DF] px-6 py-3.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]"
            >
              <Mail className="h-4 w-4" />
              Request App Access
            </a>

            <div className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-sm text-gray-400">
              {[
                "Already installed? Open the app and sign in.",
                "New here? Create a client account in the app.",
                "Have a trainer code? Enter it after week one.",
              ].map((item) => (
                <p key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#12E6DF]" />
                  {item}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#0F7C80] bg-[#0F7C80]/10 p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#12E6DF]/10">
                <Monitor className="h-6 w-6 text-[#12E6DF]" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#12E6DF]">
                  PERSONAL TRAINER
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  Looking for the dashboard?
                </h2>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-gray-400">
              Trainers use the FlowFits web dashboard to monitor clients, review
              AI plans, and manage programs.
            </p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex flex-1 items-center justify-center rounded-full border border-[#12E6DF]/50 px-5 py-3 text-sm font-bold text-[#12E6DF] transition hover:bg-[#12E6DF]/10"
              >
                Trainer Login
              </Link>
              <Link
                href="/register"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#12E6DF] px-5 py-3 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]"
              >
                Register
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
