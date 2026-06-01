const features = [
  "Jobs",
  "Customers",
  "Quotes",
  "Invoices",
  "Reminders",
  "Money waiting",
  "AI business assistant",
  "Calendar",
  "Simple import",
  "Smart automations"
];

const workflow = [
  {
    title: "Capture the work",
    copy: "Add a job, customer, quote request, or reminder the moment it arrives."
  },
  {
    title: "Let Pocket OS organize it",
    copy: "Jobs, customers, quotes, invoices, reminders, and admin stay connected."
  },
  {
    title: "Know what to do next",
    copy: "See money waiting, work due today, quotes to follow up, and admin that needs attention."
  }
];

const pricing = [
  { name: "Free", price: "R0", copy: "Start with the basics and test Pocket OS with real work." },
  { name: "Starter", price: "R99/month", copy: "Unlimited daily admin for solo service providers." },
  { name: "Pro", price: "R199/month", copy: "AI assistance, smart reminders, imports, and business pulse." },
  { name: "Team", price: "R399/month", copy: "For small teams that need shared visibility and control." },
  { name: "Founding 100", price: "Pro for R99/month", copy: "Keep the founding price while subscribed.", featured: true }
];

const faqs = [
  {
    question: "Who is Pine X Pocket OS for?",
    answer: "Pocket OS is built for solo service providers who need a simple way to manage daily work without a complicated office system."
  },
  {
    question: "Is the homepage route ready for Vercel?",
    answer: "Yes. The landing page lives at / so the standalone project can be connected directly to pocket.pinexsystems.co.za."
  },
  {
    question: "What does Pine X Systems build?",
    answer: "Pine X Systems builds custom business systems, automation, dashboards, operations tools, and AI-powered management systems."
  },
  {
    question: "What is the Founding 100 offer?",
    answer: "The first 100 subscribers can get Pocket OS Pro for R99/month while subscribed."
  }
];

export default function Home() {
  return (
    <main>
      <Hero />
      <Problem />
      <HowItWorks />
      <Features />
      <Pricing />
      <FoundingOffer />
      <PineXUpsell />
      <FAQ />
      <Footer />
    </main>
  );
}

function Hero() {
  return (
    <section className="relative isolate min-h-[92svh] overflow-hidden bg-ink text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(200,169,90,0.20),transparent_30%),linear-gradient(180deg,rgba(22,61,42,0.92),rgba(16,21,18,0.98))]" />
      <div className="absolute inset-x-0 bottom-[-7rem] top-[22rem] sm:top-[18rem] lg:top-[15rem]">
        <ProductScene />
      </div>

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="#top" className="flex items-center gap-3" aria-label="Pine X Pocket OS home">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-sm font-black text-forest">PX</span>
          <span className="text-sm font-semibold tracking-[0.18em] text-white/78">PINE X POCKET OS</span>
        </a>
        <a href="#founding" className="hidden rounded-full bg-white px-5 py-3 text-sm font-bold text-ink shadow-soft transition hover:-translate-y-0.5 hover:bg-mist sm:inline-flex">
          Join the Founding 100
        </a>
      </header>

      <div id="top" className="relative z-10 mx-auto max-w-5xl px-5 pb-56 pt-20 text-center sm:px-8 sm:pb-72 sm:pt-24 lg:pb-[24rem]">
        <p className="mx-auto mb-5 w-fit rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white/75">
          Pine X Pocket OS
        </p>
        <h1 className="mx-auto max-w-4xl text-5xl font-semibold leading-[1.02] tracking-normal sm:text-7xl lg:text-8xl">
          Run your service business from your pocket.
        </h1>
        <p className="mx-auto mt-7 max-w-3xl text-lg leading-8 text-white/78 sm:text-xl">
          Pine X Pocket OS helps solo service providers manage jobs, customers, quotes, invoices, reminders, and daily admin from one simple app.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="#founding" className="w-full rounded-full bg-white px-7 py-4 text-center text-base font-bold text-ink shadow-soft transition hover:-translate-y-0.5 hover:bg-mist sm:w-auto">
            Join the Founding 100
          </a>
          <a href="#how-it-works" className="w-full rounded-full border border-white/25 px-7 py-4 text-center text-base font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10 sm:w-auto">
            See how it works
          </a>
        </div>
      </div>
    </section>
  );
}

function ProductScene() {
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 place-items-center px-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="hidden w-full max-w-sm rotate-[-6deg] rounded-lg border border-white/12 bg-white/10 p-4 shadow-phone backdrop-blur-md lg:block">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-white/55">Today</span>
          <span className="rounded-full bg-gold px-3 py-1 text-xs font-black text-ink">R8,420 waiting</span>
        </div>
        {["Geyser repair", "Quote follow-up", "Invoice overdue"].map((item) => (
          <div key={item} className="mb-3 rounded-lg bg-white/12 p-4">
            <div className="h-2 w-24 rounded-full bg-white/70" />
            <div className="mt-3 h-2 w-44 rounded-full bg-white/25" />
            <p className="mt-4 text-sm font-semibold text-white/85">{item}</p>
          </div>
        ))}
      </div>

      <div className="w-[min(92vw,390px)] rounded-[2rem] border border-white/20 bg-[#0B100D] p-3 shadow-phone">
        <div className="rounded-[1.55rem] bg-mist p-4 text-ink">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-leaf">Pocket OS</p>
              <p className="text-2xl font-semibold">Today</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-forest" />
          </div>
          <div className="rounded-lg bg-ink p-5 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Next best action</p>
            <p className="mt-2 text-xl font-semibold">Send invoice for completed job.</p>
            <p className="mt-3 text-sm text-white/65">R2,750 ready to collect</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ["Jobs", "6 open"],
              ["Customers", "42 saved"],
              ["Quotes", "3 waiting"],
              ["Invoices", "5 unpaid"]
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-line bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest/60">{label}</p>
                <p className="mt-2 text-lg font-semibold">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-line bg-white p-4">
            <p className="text-sm font-semibold">AI business assistant</p>
            <p className="mt-2 text-sm leading-6 text-ink/65">“What should I do next?”</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Problem() {
  return (
    <Section id="problem" eyebrow="Problem" title="Service work is mobile. Admin usually is not.">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          "Jobs get buried in WhatsApp threads.",
          "Quotes and invoices wait until night.",
          "Customer details, prices, and reminders live in too many places."
        ].map((copy) => (
          <Card key={copy}>
            <p className="text-lg font-semibold leading-7 text-ink">{copy}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

function HowItWorks() {
  return (
    <Section id="how-it-works" eyebrow="How it works" title="A simple daily operating system for one-person service businesses.">
      <div className="grid gap-4 lg:grid-cols-3">
        {workflow.map((step, index) => (
          <Card key={step.title}>
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-sky text-sm font-black text-forest">{index + 1}</span>
            <h3 className="mt-7 text-xl font-semibold">{step.title}</h3>
            <p className="mt-3 leading-7 text-ink/65">{step.copy}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

function Features() {
  return (
    <Section id="features" eyebrow="Features" title="Everything you need to keep work moving.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {features.map((feature) => (
          <div key={feature} className="rounded-lg border border-line bg-white px-4 py-5 text-center text-sm font-bold text-ink shadow-soft">
            {feature}
          </div>
        ))}
      </div>
    </Section>
  );
}

function Pricing() {
  return (
    <Section id="pricing" eyebrow="Pricing" title="Start free. Upgrade when Pocket OS becomes part of your day.">
      <div className="grid gap-4 lg:grid-cols-5">
        {pricing.map((plan) => (
          <Card key={plan.name} className={plan.featured ? "border-forest bg-forest text-white" : ""}>
            <p className={plan.featured ? "text-sm font-bold uppercase tracking-[0.18em] text-gold" : "text-sm font-bold uppercase tracking-[0.18em] text-forest/55"}>{plan.name}</p>
            <p className="mt-5 text-3xl font-semibold">{plan.price}</p>
            <p className={plan.featured ? "mt-4 leading-7 text-white/72" : "mt-4 leading-7 text-ink/62"}>{plan.copy}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

function FoundingOffer() {
  return (
    <section id="founding" className="bg-ink px-5 py-24 text-white sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_0.72fr] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">Founding 100 offer</p>
          <h2 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">Pro for R99/month while subscribed.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/72">
            Join the first 100 Pocket OS subscribers and lock in the founding Pro price while your subscription stays active.
          </p>
        </div>
        <div className="rounded-lg border border-white/14 bg-white/8 p-7 shadow-phone">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/55">Includes</p>
          <ul className="mt-5 space-y-3 text-white/82">
            <li>Jobs, customers, quotes, and invoices</li>
            <li>AI business assistant</li>
            <li>Simple import and smart automations</li>
            <li>Money waiting and reminder views</li>
          </ul>
          <a href="mailto:hello@pinexsystems.com?subject=Join%20the%20Pine%20X%20Pocket%20OS%20Founding%20100" className="mt-8 inline-flex w-full justify-center rounded-full bg-white px-6 py-4 font-bold text-ink transition hover:-translate-y-0.5 hover:bg-mist">
            Join the Founding 100
          </a>
        </div>
      </div>
    </section>
  );
}

function PineXUpsell() {
  return (
    <Section id="pine-x-systems" eyebrow="Pine X Systems" title="Pocket OS runs your day. Pine X Systems runs your business.">
      <div className="rounded-lg border border-line bg-white p-8 shadow-soft sm:p-12">
        <p className="max-w-3xl text-xl leading-8 text-ink/70">
          Pine X Systems builds custom business systems, automation, dashboards, operations tools, and AI-powered management systems for businesses that need more than a mobile app.
        </p>
        <a href="mailto:hello@pinexsystems.com?subject=Request%20a%20custom%20system" className="mt-8 inline-flex rounded-full bg-forest px-7 py-4 font-bold text-white transition hover:-translate-y-0.5 hover:bg-ink">
          Request a custom system
        </a>
      </div>
    </Section>
  );
}

function FAQ() {
  return (
    <Section id="faq" eyebrow="FAQ" title="Quick answers before you join.">
      <div className="grid gap-4 md:grid-cols-2">
        {faqs.map((faq) => (
          <Card key={faq.question}>
            <h3 className="text-lg font-semibold">{faq.question}</h3>
            <p className="mt-3 leading-7 text-ink/65">{faq.answer}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line px-5 py-10 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 text-sm text-ink/60 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-semibold text-ink">Pine X Pocket OS</p>
        <p>Built by Pine X Systems for solo service providers.</p>
      </div>
    </footer>
  );
}

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-leaf">{eyebrow}</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight text-ink sm:text-5xl">{title}</h2>
        </div>
        {children}
      </div>
    </section>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-line bg-white p-6 shadow-soft ${className}`}>
      {children}
    </div>
  );
}
