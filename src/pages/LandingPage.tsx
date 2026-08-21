import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Shield,
  PieChart,
  Target,
  Wallet,
  TrendingUp,
  Bell,
  Smartphone,
  BarChart3,
  Star,
  Quote,
  Github,
  Twitter,
  Linkedin,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/Logo';

const features = [
  { icon: PieChart, title: 'Smart Analytics', description: 'Visualize income vs expense with beautiful, interactive charts and real-time insights.' },
  { icon: Target, title: 'Budget Tracking', description: 'Set monthly budgets per category and get alerts before you overspend.' },
  { icon: Wallet, title: 'Transaction Management', description: 'Record, categorize, and search every transaction with powerful filters.' },
  { icon: TrendingUp, title: 'Financial Health Score', description: 'Get a personalized score and recommendations to improve your finances.' },
  { icon: Bell, title: 'Budget Alerts', description: 'Never miss a budget limit with timely notifications and warning badges.' },
  { icon: Smartphone, title: 'Fully Responsive', description: 'Access your money dashboard from any device, anywhere, anytime.' },
];

const testimonials = [
  { name: 'Sarah Johnson', role: 'Freelance Designer', quote: 'Money Manager transformed how I track my freelance income. The charts make it so easy to see where my money goes.', rating: 5 },
  { name: 'Michael Chen', role: 'Startup Founder', quote: 'The budget alerts saved me from overspending multiple times. Best personal finance tool I have used.', rating: 5 },
  { name: 'Priya Patel', role: 'Software Engineer', quote: 'Clean, fast, and beautiful. The financial health score is a game changer for my monthly planning.', rating: 5 },
];

const pricingTiers = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Everything you need to manage your personal finances.',
    features: ['Unlimited transactions', 'Unlimited categories', 'Budget tracking', 'Interactive charts', 'Reports & exports', 'Dark mode'],
    cta: 'Get Started',
    highlighted: true,
  },
];

export function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-blue-500/5 via-transparent to-transparent" />
        <div className="absolute left-1/2 top-0 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Badge variant="secondary" className="mb-6 gap-1.5 rounded-full px-4 py-1.5">
                <span className="flex h-2 w-2 rounded-full bg-success" />
                Now with Financial Health Score
              </Badge>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
            >
              Take control of your <span className="gradient-text">money</span>,<br /> one transaction at a day.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted-foreground"
            >
              The modern personal finance dashboard. Track income, expenses, and budgets with
              beautiful charts, smart alerts, and a financial health score that actually makes sense.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <Button size="lg" asChild className="h-12 px-8 text-base">
                <Link to="/register">
                  Start for free <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 px-8 text-base">
                <Link to="/login">Sign in</Link>
              </Button>
            </motion.div>
            <p className="mt-4 text-sm text-muted-foreground">No credit card required. Free forever.</p>
          </div>

          {/* Hero preview card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mx-auto mt-16 max-w-5xl"
          >
            <Card className="overflow-hidden border shadow-2xl shadow-blue-500/10">
              <CardContent className="p-0">
                <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-red-400" />
                    <div className="h-3 w-3 rounded-full bg-amber-400" />
                    <div className="h-3 w-3 rounded-full bg-emerald-400" />
                  </div>
                  <p className="ml-2 text-xs text-muted-foreground">app.moneymanager.io/dashboard</p>
                </div>
                <div className="grid gap-4 p-6 lg:grid-cols-3">
                  {[
                    { label: 'Total Income', value: '$12,450', color: 'text-emerald-600', icon: TrendingUp },
                    { label: 'Total Expense', value: '$7,820', color: 'text-red-600', icon: BarChart3 },
                    { label: 'Savings', value: '$4,630', color: 'text-blue-600', icon: Wallet },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border bg-card p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                        <s.icon className={`h-4 w-4 ${s.color}`} />
                      </div>
                      <p className="mt-2 text-2xl font-bold">{s.value}</p>
                    </div>
                  ))}
                  <div className="lg:col-span-3 rounded-xl border bg-card p-4">
                    <div className="flex h-40 items-end gap-2">
                      {[40, 65, 50, 80, 60, 90, 70, 95, 75, 85, 60, 88].map((h, i) => (
                        <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-blue-500 to-blue-400" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/20 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="outline" className="mb-4">Features</Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Everything you need to manage money</h2>
            <p className="mt-4 text-muted-foreground">Powerful tools wrapped in a clean, intuitive interface.</p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <Card className="h-full transition-shadow hover:shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <f.icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{f.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="outline" className="mb-4">Pricing</Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Simple, transparent pricing</h2>
            <p className="mt-4 text-muted-foreground">Start free. Stay free. No hidden fees.</p>
          </div>
          <div className="mx-auto mt-14 max-w-md">
            {pricingTiers.map((tier) => (
              <Card key={tier.name} className="relative overflow-hidden border-2 border-primary shadow-xl">
                {tier.highlighted && (
                  <Badge className="absolute right-4 top-4">Most popular</Badge>
                )}
                <CardContent className="p-8">
                  <h3 className="text-xl font-semibold">{tier.name}</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-5xl font-bold">{tier.price}</span>
                    <span className="text-muted-foreground">/{tier.period}</span>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">{tier.description}</p>
                  <ul className="mt-6 space-y-3">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-3 text-sm">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success/15 text-success">
                          <Check className="h-3 w-3" />
                        </span>
                        {feat}
                      </li>
                    ))}
                  </ul>
                  <Button size="lg" className="mt-8 w-full" asChild>
                    <Link to="/register">{tier.cta}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="border-t bg-muted/20 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge variant="outline" className="mb-4">About</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Built for people who care about their money</h2>
              <p className="mt-4 text-muted-foreground">
                Money Manager was created to make personal finance simple, beautiful, and actionable.
                We believe everyone deserves clear insight into their financial life without spreadsheets
                or complicated tools.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-6">
                {[
                  { label: 'Active users', value: '50K+' },
                  { label: 'Transactions tracked', value: '2M+' },
                  { label: 'Uptime', value: '99.9%' },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="text-3xl font-bold text-primary">{s.value}</p>
                    <p className="text-sm text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-4">
              {[
                { icon: Shield, title: 'Bank-grade security', description: 'JWT authentication keeps your data private and secure.' },
                { icon: BarChart3, title: 'Real-time insights', description: 'See your financial picture update instantly as you log transactions.' },
                { icon: Smartphone, title: 'Works everywhere', description: 'Responsive design works flawlessly on desktop, tablet, and mobile.' },
              ].map((item) => (
                <Card key={item.title}>
                  <CardContent className="flex items-start gap-4 p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="outline" className="mb-4">Testimonials</Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Loved by people like you</h2>
          </div>
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6">
                    <Quote className="h-8 w-8 text-primary/30" />
                    <p className="mt-4 text-sm leading-relaxed">{t.quote}</p>
                    <div className="mt-4 flex gap-0.5">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <div className="mt-4 flex items-center gap-3 border-t pt-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.role}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 lg:px-8">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 p-10 text-center text-white shadow-2xl shadow-blue-500/30 lg:p-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to take control of your finances?</h2>
          <p className="mx-auto mt-4 max-w-xl text-blue-100">Join thousands of people managing their money smarter with Money Manager.</p>
          <Button size="lg" variant="secondary" asChild className="mt-8 h-12 px-8 text-base">
            <Link to="/register">Get started for free <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <Logo />
              <p className="text-sm text-muted-foreground">The modern personal finance dashboard.</p>
              <div className="flex gap-3">
                <a href="#" className="text-muted-foreground hover:text-foreground"><Twitter className="h-5 w-5" /></a>
                <a href="#" className="text-muted-foreground hover:text-foreground"><Github className="h-5 w-5" /></a>
                <a href="#" className="text-muted-foreground hover:text-foreground"><Linkedin className="h-5 w-5" /></a>
              </div>
            </div>
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Dashboard', 'Reports'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers', 'Contact'] },
              { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies'] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-semibold">{col.title}</h4>
                <ul className="mt-3 space-y-2">
                  {col.links.map((l) => (
                    <li key={l}><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row">
            <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Money Manager. All rights reserved.</p>
            <p className="text-sm text-muted-foreground">Built with care for better financial health.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
