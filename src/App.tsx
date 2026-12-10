import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, BadgeCheck, CalendarDays, HandHeart, Landmark, Linkedin, Newspaper, Quote, Sparkles, UsersRound } from 'lucide-react';
import { AvatarCanvas } from './components/AvatarCanvas';
import { Chat } from './components/Chat';
import type { TwinMood } from './types';

const impactCards = [
  {
    icon: HandHeart,
    title: 'Where capital meets calling',
    copy: 'Fiixx connects high-profile people, brands, and capital with vetted nonprofit opportunities built for measurable, lasting impact.'
  },
  {
    icon: CalendarDays,
    title: 'Quarterly awareness engines',
    copy: 'Gala events, podcasts, creative gatherings, and health-and-wellness events raise awareness for target-specific campaigns.'
  },
  {
    icon: UsersRound,
    title: 'Reciprocating partner network',
    copy: 'The model generates infrastructure revenue while amplifying affiliate 501(c)(3) partners — then showing up for their events too.'
  }
] as const;

const milestones = [
  '501(c)(3) public charity — official May 2026',
  'TEDx Channelside District speaker — October 24, 2026',
  'Veterans, humanitarian aid, children, and education',
  'Film work alongside Liam Neeson, Adrien Brody, and Rob Lowe',
  'Built twelve GQ barbershops before entertainment',
  'Public mission: Ignite Hope. Inspire Action. Impact Eternity.'
] as const;

export default function App() {
  const [mood, setMood] = useState<TwinMood>('ready');

  return (
    <main className="min-h-screen overflow-hidden bg-midnight text-white">
      <div className="pointer-events-none fixed inset-0 opacity-70">
        <div className="absolute left-[-16rem] top-[-16rem] h-[34rem] w-[34rem] rounded-full bg-fiixxgold/14 blur-3xl" />
        <div className="absolute bottom-[-18rem] right-[-12rem] h-[38rem] w-[38rem] rounded-full bg-sky-500/16 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_34rem)]" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="#top" className="flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-fiixxgold rounded-full">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-fiixxgold/40 bg-fiixxgold/12 font-display text-xl text-fiixxgold">B</span>
          <span>
            <span className="block font-display text-xl tracking-wide">Bruce AI</span>
            <span className="block text-xs uppercase tracking-[0.28em] text-slate-400">Digital twin</span>
          </span>
        </a>
        <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex" aria-label="Primary navigation">
          <a className="transition hover:text-fiixxgold" href="#mission">Mission</a>
          <a className="transition hover:text-fiixxgold" href="#talk">Talk</a>
          <a className="transition hover:text-fiixxgold" href="#impact">Impact</a>
          <a className="transition hover:text-fiixxgold" href="https://thefiixx.org/" target="_blank" rel="noreferrer">Fiixx Foundation</a>
        </nav>
      </header>

      <section id="top" className="relative z-10 mx-auto grid max-w-7xl gap-10 px-5 pb-14 pt-8 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:pb-20 lg:pt-12">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }}>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-fiixxgold/25 bg-fiixxgold/10 px-4 py-2 text-sm text-champagne">
            <Sparkles className="h-4 w-4" />
            Relationships. Influence. Generosity. Impact.
          </div>
          <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-white sm:text-7xl">
            Meet Bruce <span className="text-fiixxgold">“Busta”</span> Soscia.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl sm:leading-9">
            Actor. Producer. Entrepreneur. Relationship builder. Founder of The Fiixx Foundation — connecting good people with good people to make great things happen.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#talk" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fiixxgold px-6 py-3 font-semibold text-midnight shadow-gold transition hover:bg-champagne focus:outline-none focus:ring-2 focus:ring-white">
              Talk to the twin <ArrowDownRight className="h-5 w-5" />
            </a>
            <a href="https://www.thefiixxfoundationnewsletter.org/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/8 px-6 py-3 font-semibold text-white transition hover:bg-white/14 focus:outline-none focus:ring-2 focus:ring-fiixxgold">
              <Newspaper className="h-5 w-5" /> Latest newsletter
            </a>
            <a href="https://www.linkedin.com/in/bruce-soscia-sr" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/8 px-6 py-3 font-semibold text-white transition hover:bg-white/14 focus:outline-none focus:ring-2 focus:ring-fiixxgold">
              <Linkedin className="h-5 w-5" /> LinkedIn
            </a>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {milestones.slice(0, 4).map((item) => (
              <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm leading-6 text-slate-300">
                <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-fiixxgold" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }} className="relative">
          <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-fiixxgold/24 via-sky-400/12 to-transparent blur-2xl" />
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/12 bg-deepsea shadow-aura">
            <div className="aspect-[4/4.7] sm:aspect-[4/4.35]">
              <AvatarCanvas mood={mood} imageSrc={`${import.meta.env.BASE_URL}assets/bruce-portrait.webp`} />
            </div>
            <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-gradient-to-t from-midnight via-midnight/82 to-transparent px-6 pb-5 pt-20">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-fiixxgold">Interactive photographic twin</p>
                  <h2 className="mt-1 font-display text-3xl text-white">Bruce “Busta” Soscia Sr.</h2>
                </div>
                <div className="rounded-full border border-emerald-300/25 bg-emerald-300/10 px-4 py-2 text-sm text-emerald-100">
                  {mood === 'speaking' ? 'Speaking' : mood === 'thinking' ? 'Thinking' : mood === 'listening' ? 'Listening' : 'Ready'}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm leading-6 text-slate-300">
            <Quote className="h-5 w-5 shrink-0 text-fiixxgold" />
            <p>“In this world, true change happens through our connections and shared dreams.” <span className="text-slate-500">— public launch-event quote attributed to Bruce Soscia</span></p>
          </div>
        </motion.div>
      </section>

      <section id="mission" className="relative z-10 border-y border-white/10 bg-white/[0.035] py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-fiixxgold">The essence</p>
            <h2 className="mt-3 font-display text-4xl text-white sm:text-5xl">A builder with a bridge-maker’s instinct.</h2>
            <p className="mt-5 text-lg leading-8 text-slate-300">
              Bruce’s public story is a rare blend: blue-collar barbershop operator, method actor, producer, strategic connector, and nonprofit founder. The through-line is faith, family, grit, and the belief that influence means nothing unless it is used to lift people.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {impactCards.map((card) => (
              <motion.article key={card.title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.55 }} className="rounded-[1.6rem] border border-white/10 bg-midnight/68 p-5 shadow-lg">
                <card.icon className="h-8 w-8 text-fiixxgold" />
                <h3 className="mt-4 font-display text-2xl text-white">{card.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{card.copy}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-18">
        <Chat setMood={setMood} />
      </section>

      <section id="impact" className="relative z-10 mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {milestones.map((item) => (
            <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 text-sm leading-6 text-slate-300">
              <Landmark className="mb-4 h-6 w-6 text-fiixxgold" />
              {item}
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 bg-black/20 px-5 py-8 text-sm text-slate-400 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p>Bruce AI is an AI-generated interactive representation based on public materials. Not Bruce himself. No commitments or private representations.</p>
          <div className="flex flex-wrap gap-4">
            <a className="text-champagne hover:text-white" href="https://thefiixx.org/" target="_blank" rel="noreferrer">The Fiixx Foundation</a>
            <a className="text-champagne hover:text-white" href="https://github.com/AEVentures/bruce-ai" target="_blank" rel="noreferrer">Source</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
