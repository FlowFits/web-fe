import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Personalized Workout Plans",
    description:
      "Get workout recommendations tailored to your fitness goals, condition, and progress.",
  },
  {
    number: "02",
    title: "Smart Nutrition Planning",
    description:
      "Stay on track with daily meal and calorie recommendations based on your personal needs.",
  },
  {
    number: "03",
    title: "Progress Tracking",
    description:
      "Monitor workouts, steps, calories, and weight progress in one organized platform.",
  },
  {
    number: "04",
    title: "AI-Assisted Planning",
    description:
      "Use AI-generated recommendations based on your health and activity data.",
  },
  {
    number: "05",
    title: "Trainer Guidance",
    description:
      "Personal Trainers can review, adjust, and approve plans before they are applied.",
  },
  {
    number: "06",
    title: "Daily Feedback",
    description:
      "Receive evaluations and recommendations to help you stay consistent.",
  },
];

const steps = [
  {
    number: "01",
    title: "Build Your Profile",
    description:
      "Enter your basic information, fitness goals, injury history, and allergies.",
  },
  {
    number: "02",
    title: "Get Your Plan",
    description:
      "FlowFits generates personalized workout and nutrition recommendations.",
  },
  {
    number: "03",
    title: "Track & Improve",
    description:
      "Complete your daily targets, monitor your progress, and receive feedback.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#17191A] text-white">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#17191A]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F7C80]">
              <div className="h-4 w-4 rotate-45 rounded-[4px] bg-[#12E6DF]" />
            </div>

            <div>
              <p className="text-lg font-bold leading-none">FlowFits</p>
              <p className="mt-1 font-mono text-[10px] tracking-wide text-gray-500">
                Better Plan, Healthier You
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-9 md:flex">
            <a
              href="#features"
              className="text-sm text-gray-400 transition hover:text-[#12E6DF]"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="text-sm text-gray-400 transition hover:text-[#12E6DF]"
            >
              How It Works
            </a>

            <a
              href="#about"
              className="text-sm text-gray-400 transition hover:text-[#12E6DF]"
            >
              About Us
            </a>
          </div>

          <Link
            href="#features"
            className="rounded-full bg-[#12E6DF] px-5 py-2.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#0F7C80]/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-2 lg:px-10 lg:py-32">
          <div>
            <div className="inline-flex items-center rounded-full border border-[#0F7C80] bg-[#0F7C80]/10 px-4 py-2">
              <span className="mr-2 h-2 w-2 rounded-full bg-[#12E6DF]" />
              <span className="font-mono text-xs font-semibold tracking-wider text-[#12E6DF]">
                PERSONALIZED FITNESS PLATFORM
              </span>
            </div>

            <h1 className="mt-7 max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Your Fitness Journey.
              <span className="block text-[#12E6DF]">
                Made Personal.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-gray-400">
              FlowFits helps you build a healthier routine with personalized
              workout plans, nutrition guidance, progress tracking, and
              AI-assisted recommendations.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="#features"
                className="rounded-full bg-[#12E6DF] px-7 py-3.5 text-center text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]"
              >
                Explore FlowFits
              </Link>

              <a
                href="#how-it-works"
                className="rounded-full border border-white/15 px-7 py-3.5 text-center text-sm font-semibold transition hover:border-[#12E6DF] hover:text-[#12E6DF]"
              >
                How It Works
              </a>
            </div>
          </div>

          {/* DASHBOARD PREVIEW */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="rounded-[28px] border border-white/10 bg-[#222526] p-5 shadow-2xl">
              {/* Preview Header */}
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="font-mono text-xs text-gray-500">Today&apos;s Target</p>
                  <h2 className="mt-1 text-xl font-bold">Your Progress</h2>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-full border-[5px] border-[#12E6DF] font-mono text-sm font-bold text-[#12E6DF]">
                  68%
                </div>
              </div>

              {/* Workout */}
              <div className="rounded-2xl bg-[#303334] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">Workout</p>
                    <p className="mt-1 text-xs text-gray-500">
                      Day 1 - Upper Body Push
                    </p>
                  </div>

                  <p className="font-mono text-sm font-bold text-[#12E6DF]">50%</p>
                </div>

                <div className="mt-3 h-2 rounded-full bg-[#454849]">
                  <div className="h-2 w-1/2 rounded-full bg-[#12E6DF]" />
                </div>
              </div>

              {/* Meal */}
              <div className="mt-4 rounded-2xl bg-[#303334] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">Meal Plan</p>
                    <p className="mt-1 text-xs text-gray-500">
                      1,450 / 2,100 kcal
                    </p>
                  </div>

                  <p className="font-mono text-sm font-bold text-[#12E6DF]">69%</p>
                </div>

                <div className="mt-3 h-2 rounded-full bg-[#454849]">
                  <div className="h-2 w-[69%] rounded-full bg-[#0F9EA2]" />
                </div>
              </div>

              {/* Steps */}
              <div className="mt-4 rounded-2xl bg-[#303334] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">Daily Steps</p>
                    <p className="mt-1 text-xs text-gray-500">
                      6,420 / 10,000 steps
                    </p>
                  </div>

                  <p className="font-mono text-sm font-bold text-[#12E6DF]">64%</p>
                </div>

                <div className="mt-3 h-2 rounded-full bg-[#454849]">
                  <div className="h-2 w-[64%] rounded-full bg-[#0F7C80]" />
                </div>
              </div>

              {/* Stats */}
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#303334] p-4">
                  <p className="text-xs text-gray-500">Weight</p>
                  <p className="mt-2 text-xl font-bold">65.5 kg</p>
                </div>

                <div className="rounded-2xl bg-[#303334] p-4">
                  <p className="text-xs text-gray-500">Workout Streak</p>
                  <p className="mt-2 text-xl font-bold">7 Days</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="border-y border-white/10 bg-[#1D2021]">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            FITNESS THAT ADAPTS TO YOU
          </p>

          <h2 className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">
            A smarter way to manage your fitness journey.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-400 sm:text-lg">
            FlowFits brings health data, fitness planning, daily activity,
            nutrition, and trainer feedback together in one platform.
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
              FEATURES
            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight">
              Everything you need to stay on track.
            </h2>

            <p className="mt-5 leading-8 text-gray-400">
              Designed to make fitness planning and progress monitoring
              simpler and more personalized.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="group rounded-3xl border border-white/10 bg-[#202324] p-7 transition hover:border-[#0F7C80] hover:bg-[#242728]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-[#12E6DF]">
                    {feature.number}
                  </span>

                  <span className="text-xl text-gray-600 transition group-hover:text-[#12E6DF]">
                    +
                  </span>
                </div>

                <h3 className="mt-8 text-xl font-bold">{feature.title}</h3>

                <p className="mt-4 leading-7 text-gray-400">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-[#1D2021] py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center">
            <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
              HOW IT WORKS
            </p>

            <h2 className="mt-4 text-4xl font-bold">
              Start your journey in three steps.
            </h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.number}
                className="relative rounded-3xl border border-white/10 bg-[#242728] p-8"
              >
                <span className="font-mono text-5xl font-bold text-[#0F7C80]">
                  {step.number}
                </span>

                <h3 className="mt-7 text-xl font-bold">{step.title}</h3>

                <p className="mt-4 leading-7 text-gray-400">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CLIENT / TRAINER */}
      <section id="about" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-[#202324] p-8 sm:p-10">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#12E6DF]">
                FOR CLIENTS
              </p>

              <h2 className="mt-5 text-3xl font-bold">
                Stay consistent with a plan made for you.
              </h2>

              <p className="mt-5 max-w-lg leading-8 text-gray-400">
                Keep your workout, nutrition, daily targets, and progress
                organized while building healthier routines.
              </p>
            </div>

            <div className="rounded-3xl border border-[#0F7C80] bg-[#0F7C80]/10 p-8 sm:p-10">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#12E6DF]">
                FOR PERSONAL TRAINERS
              </p>

              <h2 className="mt-5 text-3xl font-bold">
                Manage your clients with better insights.
              </h2>

              <p className="mt-5 max-w-lg leading-8 text-gray-400">
                Monitor client progress, review AI-assisted plans, and adjust
                programs before sending them to clients.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24 lg:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-[#0F7C80] px-8 py-16 text-center sm:px-12">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#B7FFFC]">
            FLOWFITS
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-4xl font-bold text-white sm:text-5xl">
            Ready to build a healthier routine?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#D6FFFD]">
            Start your personalized fitness journey with FlowFits.
          </p>

          <a
            href="#features"
            className="mt-8 inline-block rounded-full bg-[#12E6DF] px-7 py-3.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]"
          >
            Explore Features
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#141617]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div>
            <p className="font-bold text-white">FlowFits</p>
            <p className="mt-1 text-sm text-gray-500">
              Better Plan, Healthier You.
            </p>
          </div>

          <p className="text-sm text-gray-600">
            © 2026 FlowFits. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}