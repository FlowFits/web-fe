import Link from "next/link";

export default function TestComponents() {
  return (
    <main className="min-h-screen bg-[#17191A] text-white">
      <div className="mx-auto max-w-7xl space-y-12 px-6 py-12 lg:px-16 lg:py-20">
        {/* HEADER */}
        <div>
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#12E6DF]"
          >
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold tracking-tight">
            Component Library
          </h1>
          <p className="mt-3 text-gray-400">
            FlowFits design system &amp; reusable components
          </p>
        </div>

        {/* ==================== COLORS ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            COLORS
          </p>
          <h2 className="mt-3 text-2xl font-bold">Color Palette</h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#17191A] p-5">
              <div className="h-16 rounded-xl bg-[#17191A] border border-white/10" />
              <p className="mt-3 font-mono text-xs text-gray-400">#17191A</p>
              <p className="text-sm font-semibold">Surface 1 (Base)</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#202324] p-5">
              <div className="h-16 rounded-xl bg-[#202324]" />
              <p className="mt-3 font-mono text-xs text-gray-400">#202324</p>
              <p className="text-sm font-semibold">Surface 3</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#242728] p-5">
              <div className="h-16 rounded-xl bg-[#242728]" />
              <p className="mt-3 font-mono text-xs text-gray-400">#242728</p>
              <p className="text-sm font-semibold">Surface 4</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#303334] p-5">
              <div className="h-16 rounded-xl bg-[#303334]" />
              <p className="mt-3 font-mono text-xs text-gray-400">#303334</p>
              <p className="text-sm font-semibold">Surface 5</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#12E6DF] p-5">
              <div className="h-16 rounded-xl bg-[#12E6DF]" />
              <p className="mt-3 font-mono text-xs text-gray-400">#12E6DF</p>
              <p className="text-sm font-semibold">Primary</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0F7C80] p-5">
              <div className="h-16 rounded-xl bg-[#0F7C80]" />
              <p className="mt-3 font-mono text-xs text-gray-400">#0F7C80</p>
              <p className="text-sm font-semibold">Primary Dark</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#67F2ED] p-5">
              <div className="h-16 rounded-xl bg-[#67F2ED]" />
              <p className="mt-3 font-mono text-xs text-gray-400">#67F2ED</p>
              <p className="text-sm font-semibold">Primary Hover</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#454849] p-5">
              <div className="h-16 rounded-xl bg-[#454849]" />
              <p className="mt-3 font-mono text-xs text-gray-400">#454849</p>
              <p className="text-sm font-semibold">Surface 6</p>
            </div>
          </div>
        </section>

        {/* ==================== TYPOGRAPHY ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            TYPOGRAPHY
          </p>
          <h2 className="mt-3 text-2xl font-bold">Font System</h2>

          <div className="mt-6 space-y-4">
            <div className="border-b border-white/10 pb-4">
              <p className="font-mono text-xs text-gray-500">
                Headline — Plus Jakarta Sans
              </p>
              <h1 className="text-5xl font-bold tracking-tight">
                The quick brown fox
              </h1>
            </div>
            <div className="border-b border-white/10 pb-4">
              <p className="font-mono text-xs text-gray-500">
                H2 — Plus Jakarta Sans Bold
              </p>
              <h2 className="text-3xl font-bold">
                Jumped over the lazy dog
              </h2>
            </div>
            <div className="border-b border-white/10 pb-4">
              <p className="font-mono text-xs text-gray-500">
                H3 — Plus Jakarta Sans Bold
              </p>
              <h3 className="text-xl font-bold">
                A faster way to manage fitness
              </h3>
            </div>
            <div className="border-b border-white/10 pb-4">
              <p className="font-mono text-xs text-gray-500">
                Body — Plus Jakarta Sans Regular
              </p>
              <p className="text-base leading-8 text-gray-400">
                FlowFits helps you build a healthier routine with personalized
                workout plans, nutrition guidance, progress tracking, and
                AI-assisted recommendations.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-gray-500">
                Label — JetBrains Mono
              </p>
              <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
                PERSONALIZED FITNESS PLATFORM
              </p>
            </div>
          </div>
        </section>

        {/* ==================== BUTTONS ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            BUTTONS
          </p>
          <h2 className="mt-3 text-2xl font-bold">Button Variants</h2>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button className="rounded-full bg-[#12E6DF] px-7 py-3.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]">
              Primary
            </button>
            <button className="rounded-full border border-white/15 px-7 py-3.5 text-sm font-semibold transition hover:border-[#12E6DF] hover:text-[#12E6DF]">
              Secondary
            </button>
            <button className="rounded-full bg-[#0F7C80] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#0F9EA2]">
              Secondary Solid
            </button>
            <button className="rounded-full bg-red-500/10 border border-red-500/30 px-7 py-3.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/20">
              Danger
            </button>
            <button className="rounded-full bg-white/5 px-7 py-3.5 text-sm font-semibold text-gray-400 transition hover:bg-white/10 hover:text-white">
              Ghost
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button className="rounded-full bg-[#12E6DF] px-5 py-2.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]">
              Small Primary
            </button>
            <button className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold transition hover:border-[#12E6DF] hover:text-[#12E6DF]">
              Small Secondary
            </button>
            <button className="rounded-full bg-[#12E6DF] px-10 py-4 text-base font-bold text-[#101313] transition hover:bg-[#67F2ED]">
              Large Primary
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button className="rounded-2xl bg-[#12E6DF] px-7 py-3.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]">
              Rounded-2xl
            </button>
            <button className="rounded-xl bg-[#12E6DF] px-7 py-3.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]">
              Rounded-xl
            </button>
            <button className="rounded-lg bg-[#12E6DF] px-7 py-3.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]">
              Rounded-lg
            </button>
          </div>
        </section>

        {/* ==================== CARDS ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            CARDS
          </p>
          <h2 className="mt-3 text-2xl font-bold">Card Variants</h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <article className="group rounded-3xl border border-white/10 bg-[#242728] p-7 transition hover:border-[#0F7C80] hover:bg-[#303334]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-[#12E6DF]">
                  01
                </span>
                <span className="text-xl text-gray-600 transition group-hover:text-[#12E6DF]">
                  +
                </span>
              </div>
              <h3 className="mt-8 text-xl font-bold">Feature Card</h3>
              <p className="mt-4 leading-7 text-gray-400">
                Description text with hover border effect and icon animation.
              </p>
            </article>

            <article className="relative rounded-3xl border border-white/10 bg-[#242728] p-8">
              <span className="font-mono text-5xl font-bold text-[#0F7C80]">
                02
              </span>
              <h3 className="mt-7 text-xl font-bold">Step Card</h3>
              <p className="mt-4 leading-7 text-gray-400">
                Numbered step card for walkthrough sections.
              </p>
            </article>

            <article className="rounded-3xl border border-[#0F7C80] bg-[#0F7C80]/10 p-8">
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#12E6DF]">
                HIGHLIGHT
              </p>
              <h3 className="mt-5 text-3xl font-bold">Highlighted Card</h3>
              <p className="mt-5 max-w-lg leading-8 text-gray-400">
                Card with primary border and tinted background for emphasis.
              </p>
            </article>
          </div>
        </section>

        {/* ==================== PROGRESS BARS ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            PROGRESS BARS
          </p>
          <h2 className="mt-3 text-2xl font-bold">Progress Variants</h2>

          <div className="mt-6 space-y-4">
            <div className="rounded-2xl bg-[#303334] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Workout</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Day 1 - Upper Body Push
                  </p>
                </div>
                <p className="font-mono text-sm font-bold text-[#12E6DF]">
                  50%
                </p>
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#454849]">
                <div className="h-2 w-1/2 rounded-full bg-[#12E6DF]" />
              </div>
            </div>

            <div className="rounded-2xl bg-[#303334] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Meal Plan</p>
                  <p className="mt-1 text-xs text-gray-500">
                    1,450 / 2,100 kcal
                  </p>
                </div>
                <p className="font-mono text-sm font-bold text-[#12E6DF]">
                  69%
                </p>
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#454849]">
                <div className="h-2 w-[69%] rounded-full bg-[#0F9EA2]" />
              </div>
            </div>

            <div className="rounded-2xl bg-[#303334] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Daily Steps</p>
                  <p className="mt-1 text-xs text-gray-500">
                    6,420 / 10,000 steps
                  </p>
                </div>
                <p className="font-mono text-sm font-bold text-[#12E6DF]">
                  64%
                </p>
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#454849]">
                <div className="h-2 w-[64%] rounded-full bg-[#0F7C80]" />
              </div>
            </div>

            <div className="rounded-2xl bg-[#303334] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Low Progress</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Example warning state
                  </p>
                </div>
                <p className="font-mono text-sm font-bold text-yellow-400">
                  25%
                </p>
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#454849]">
                <div className="h-2 w-1/4 rounded-full bg-yellow-400" />
              </div>
            </div>
          </div>
        </section>

        {/* ==================== STATS CARDS ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            STATS
          </p>
          <h2 className="mt-3 text-2xl font-bold">Stats Cards</h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#303334] p-5">
              <p className="text-xs text-gray-500">Weight</p>
              <p className="mt-2 font-mono text-2xl font-bold">65.5 kg</p>
            </div>
            <div className="rounded-2xl bg-[#303334] p-5">
              <p className="text-xs text-gray-500">Workout Streak</p>
              <p className="mt-2 font-mono text-2xl font-bold">7 Days</p>
            </div>
            <div className="rounded-2xl bg-[#303334] p-5">
              <p className="text-xs text-gray-500">Daily Steps</p>
              <p className="mt-2 font-mono text-2xl font-bold">6,420</p>
            </div>
            <div className="rounded-2xl bg-[#303334] p-5">
              <p className="text-xs text-gray-500">Calories</p>
              <p className="mt-2 font-mono text-2xl font-bold">2,100</p>
            </div>
          </div>

          <p className="mt-8 font-mono text-xs text-gray-500">
            Circular Progress
          </p>
          <div className="mt-4 flex items-center gap-6">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-[5px] border-[#12E6DF] font-mono text-xl font-bold text-[#12E6DF]">
              68%
            </div>
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-[5px] border-[#0F7C80] font-mono text-xl font-bold text-[#0F7C80]">
              42%
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-[4px] border-yellow-400 font-mono text-sm font-bold text-yellow-400">
              25%
            </div>
          </div>
        </section>

        {/* ==================== BADGES / STATUS ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            BADGES
          </p>
          <h2 className="mt-3 text-2xl font-bold">Status Badges</h2>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 border border-green-500/30 px-3 py-1.5 text-xs font-semibold text-green-400">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Green — Active
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/30 px-3 py-1.5 text-xs font-semibold text-yellow-400">
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
              Yellow — Warning
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 border border-red-500/30 px-3 py-1.5 text-xs font-semibold text-red-400">
              <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
              Red — Danger
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#12E6DF]/10 border border-[#0F7C80]/30 px-3 py-1.5 text-xs font-semibold text-[#12E6DF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#12E6DF]" />
              Primary — Info
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="inline-flex rounded-full bg-[#12E6DF]/10 border border-[#0F7C80]/30 px-4 py-2">
              <span className="mr-2 h-2 w-2 rounded-full bg-[#12E6DF]" />
              <span className="font-mono text-xs font-semibold tracking-wider text-[#12E6DF]">
                PERSONALIZED FITNESS PLATFORM
              </span>
            </span>
          </div>
        </section>

        {/* ==================== FORM INPUTS ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            FORM INPUTS
          </p>
          <h2 className="mt-3 text-2xl font-bold">Input Variants</h2>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-400">
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#303334] px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition focus:border-[#12E6DF] focus:ring-1 focus:ring-[#12E6DF]"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-400">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-[#303334] px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition focus:border-[#12E6DF] focus:ring-1 focus:ring-[#12E6DF]"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-400">
                Select
              </label>
              <select className="w-full rounded-xl border border-white/10 bg-[#303334] px-4 py-3 text-sm text-white outline-none transition focus:border-[#12E6DF] focus:ring-1 focus:ring-[#12E6DF]">
                <option value="">Choose option</option>
                <option value="weight_loss">Weight Loss</option>
                <option value="maintenance">Maintenance</option>
                <option value="muscle_gain">Muscle Gain</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-400">
                Textarea
              </label>
              <textarea
                rows={3}
                placeholder="Type your notes..."
                className="w-full rounded-xl border border-white/10 bg-[#303334] px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition focus:border-[#12E6DF] focus:ring-1 focus:ring-[#12E6DF] resize-none"
              />
            </div>
          </div>
        </section>

        {/* ==================== TABLE ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            TABLE
          </p>
          <h2 className="mt-3 text-2xl font-bold">Data Table</h2>

          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#242728]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-[#303334]">
                <tr>
                  <th className="px-6 py-4 font-semibold text-gray-400">
                    Name
                  </th>
                  <th className="px-6 py-4 font-semibold text-gray-400">
                    Role
                  </th>
                  <th className="px-6 py-4 font-semibold text-gray-400">
                    Status
                  </th>
                  <th className="px-6 py-4 font-semibold text-gray-400">
                    Progress
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr className="transition hover:bg-white/5">
                  <td className="px-6 py-4 font-semibold">Sarah</td>
                  <td className="px-6 py-4 text-gray-400">Client</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 border border-green-500/30 px-2.5 py-1 text-xs font-semibold text-green-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-24 rounded-full bg-[#454849]">
                        <div className="h-2 w-[80%] rounded-full bg-[#12E6DF]" />
                      </div>
                      <span className="font-mono text-xs text-gray-400">
                        80%
                      </span>
                    </div>
                  </td>
                </tr>
                <tr className="transition hover:bg-white/5">
                  <td className="px-6 py-4 font-semibold">Bima</td>
                  <td className="px-6 py-4 text-gray-400">Client</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/30 px-2.5 py-1 text-xs font-semibold text-yellow-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
                      Warning
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-24 rounded-full bg-[#454849]">
                        <div className="h-2 w-[50%] rounded-full bg-yellow-400" />
                      </div>
                      <span className="font-mono text-xs text-gray-400">
                        50%
                      </span>
                    </div>
                  </td>
                </tr>
                <tr className="transition hover:bg-white/5">
                  <td className="px-6 py-4 font-semibold">Andra</td>
                  <td className="px-6 py-4 text-gray-400">Trainer</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#12E6DF]/10 border border-[#0F7C80]/30 px-2.5 py-1 text-xs font-semibold text-[#12E6DF]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#12E6DF]" />
                      Trainer
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-24 rounded-full bg-[#454849]">
                        <div className="h-2 w-full rounded-full bg-[#12E6DF]" />
                      </div>
                      <span className="font-mono text-xs text-gray-400">
                        100%
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ==================== DIALOG / MODAL ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            DIALOG
          </p>
          <h2 className="mt-3 text-2xl font-bold">Modal / Dialog</h2>

          <div className="mt-6">
            <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#242728] p-8 shadow-2xl">
              <h3 className="text-xl font-bold">Confirm Action</h3>
              <p className="mt-3 text-sm leading-7 text-gray-400">
                Are you sure you want to approve this weekly plan? This action
                will notify the client.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button className="rounded-full bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-400 transition hover:bg-white/10 hover:text-white">
                  Cancel
                </button>
                <button className="rounded-full bg-[#12E6DF] px-5 py-2.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]">
                  Approve
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== TOAST ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            TOAST
          </p>
          <h2 className="mt-3 text-2xl font-bold">Toast Notifications</h2>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-green-500/30 bg-green-500/10 px-5 py-4">
              <span className="text-green-400">✓</span>
              <p className="text-sm font-semibold text-green-400">
                Success — Plan berhasil di-approve!
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4">
              <span className="text-red-400">✕</span>
              <p className="text-sm font-semibold text-red-400">
                Error — Gagal menyimpan data
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 px-5 py-4">
              <span className="text-yellow-400">!</span>
              <p className="text-sm font-semibold text-yellow-400">
                Warning — Data belum lengkap
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[#0F7C80]/30 bg-[#12E6DF]/10 px-5 py-4">
              <span className="text-[#12E6DF]">ℹ</span>
              <p className="text-sm font-semibold text-[#12E6DF]">
                Info — Menunggu persetujuan trainer
              </p>
            </div>
          </div>
        </section>

        {/* ==================== LOADING ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            LOADING
          </p>
          <h2 className="mt-3 text-2xl font-bold">Loading States</h2>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#242728] p-8">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#454849] border-t-[#12E6DF]" />
              <span className="font-mono text-xs text-gray-400">Spinner</span>
            </div>

            <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#242728] p-8">
              <div className="flex gap-1.5">
                <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#12E6DF] [animation-delay:-0.3s]" />
                <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#12E6DF] [animation-delay:-0.15s]" />
                <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#12E6DF]" />
              </div>
              <span className="font-mono text-xs text-gray-400">Dots</span>
            </div>

            <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#242728] p-8">
              <div className="flex gap-2">
                <div className="h-3 w-3 animate-pulse rounded-full bg-[#12E6DF]" />
                <div className="h-3 w-3 animate-pulse rounded-full bg-[#12E6DF] [animation-delay:0.2s]" />
                <div className="h-3 w-3 animate-pulse rounded-full bg-[#12E6DF] [animation-delay:0.4s]" />
              </div>
              <span className="font-mono text-xs text-gray-400">Pulse</span>
            </div>
          </div>

          <p className="mt-8 font-mono text-xs text-gray-500">Skeleton</p>
          <div className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-[#242728] p-6">
            <div className="h-4 w-1/3 animate-pulse rounded bg-[#303334]" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-[#303334]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#303334]" />
            <div className="mt-4 h-20 animate-pulse rounded-2xl bg-[#303334]" />
          </div>
        </section>

        {/* ==================== EMPTY STATE ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            EMPTY STATE
          </p>
          <h2 className="mt-3 text-2xl font-bold">Empty State</h2>

          <div className="mt-6 rounded-2xl border-2 border-dashed border-white/10 bg-[#17191A] p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#303334]">
              <span className="text-2xl text-gray-500">📋</span>
            </div>
            <h3 className="mt-5 text-lg font-bold">No data yet</h3>
            <p className="mt-2 text-sm text-gray-400">
              Belum ada data yang tersedia. Mulai dengan menambahkan data baru.
            </p>
            <button className="mt-6 rounded-full bg-[#12E6DF] px-6 py-2.5 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]">
              Add Data
            </button>
          </div>
        </section>

        {/* ==================== NAVBAR ==================== */}
        <section className="rounded-3xl border border-white/10 bg-[#202324] p-8">
          <p className="font-mono text-xs font-bold tracking-[0.25em] text-[#12E6DF]">
            NAVBAR
          </p>
          <h2 className="mt-3 text-2xl font-bold">Navigation Bar</h2>

          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
            <nav className="border-b border-white/10 bg-[#17191A]">
              <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F7C80]">
                    <div className="h-4 w-4 rotate-45 rounded-[4px] bg-[#12E6DF]" />
                  </div>
                  <p className="text-lg font-bold">FlowFits</p>
                </div>
                <div className="hidden items-center gap-6 md:flex">
                  <a
                    href="#"
                    className="text-sm text-gray-400 transition hover:text-[#12E6DF]"
                  >
                    Dashboard
                  </a>
                  <a href="#" className="text-sm text-[#12E6DF]">
                    Clients
                  </a>
                  <a
                    href="#"
                    className="text-sm text-gray-400 transition hover:text-[#12E6DF]"
                  >
                    Plans
                  </a>
                </div>
                <button className="rounded-full bg-white/5 px-4 py-2 text-sm font-semibold text-gray-400 transition hover:bg-white/10 hover:text-white">
                  Profile ▾
                </button>
              </div>
            </nav>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-white/10 pt-8 text-center">
          <p className="font-mono text-xs text-gray-600">
            FlowFits Component Library — v1.0
          </p>
        </footer>
      </div>
    </main>
  );
}
