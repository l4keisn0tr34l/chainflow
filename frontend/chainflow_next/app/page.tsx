import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Zap,
  Shield,
  BarChart3,
  Workflow,
  ChevronRight,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold tracking-tight">
            ChainFlow
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="#features"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              How it Works
            </Link>
            <Link
              href="#pricing"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Pricing
            </Link>
            <Link
              href="#company"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Company
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link href="/login">
              <Button size="sm" className="gap-1">
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-sm text-accent mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            Announcing $20M in Series A Funding
            <ChevronRight className="h-3.5 w-3.5" />
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight text-balance leading-[1.1] mb-6">
            Financial Automation
            <br />
            for Modern Teams
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-pretty leading-relaxed">
            Quickly deploy automated workflows for payments, invoicing, and
            financial operations. Our visual builder powers automation for firms
            managing $3T+ in assets.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="gap-2 px-8 h-12 text-base">
                Start Automating
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button
                variant="outline"
                size="lg"
                className="px-8 h-12 text-base"
              >
                Watch Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "50K+", label: "Active workflows" },
              { value: "99.9%", label: "Uptime SLA" },
              { value: "$12B+", label: "Processed monthly" },
              { value: "200+", label: "Enterprise clients" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-semibold mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-4">
              Everything you need to automate finance
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Build powerful workflows without writing code. Connect your
              systems and let ChainFlow handle the rest.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Workflow,
                title: "Visual Workflow Builder",
                description:
                  "Drag-and-drop interface to create complex automation flows. No coding required.",
                color: "bg-accent/10 text-accent",
              },
              {
                icon: Shield,
                title: "Bank-Grade Security",
                description:
                  "SOC 2 Type II certified with end-to-end encryption. Your data is always protected.",
                color: "bg-primary/10 text-primary",
              },
              {
                icon: BarChart3,
                title: "Real-time Analytics",
                description:
                  "Monitor every transaction and workflow execution with detailed dashboards.",
                color: "bg-chart-2/20 text-chart-2",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group p-8 rounded-2xl bg-card border border-border hover:border-foreground/20 transition-all"
              >
                <div
                  className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-6`}
                >
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 px-6 bg-secondary/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-sm font-medium text-accent mb-4 block">
                How it works
              </span>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-6 text-balance">
                Build automation that scales with your business
              </h2>
              <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
                Connect your existing tools, define triggers and actions, and
                let ChainFlow automate the rest. From payment reconciliation to
                invoice processing, we handle it all.
              </p>
              <div className="space-y-6">
                {[
                  {
                    step: "01",
                    title: "Connect your accounts",
                    description:
                      "Link your bank accounts, payment providers, and accounting software.",
                  },
                  {
                    step: "02",
                    title: "Build your workflow",
                    description:
                      "Use our visual builder to create automation rules and logic.",
                  },
                  {
                    step: "03",
                    title: "Deploy and monitor",
                    description:
                      "Launch your workflow and track performance in real-time.",
                  },
                ].map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <span className="text-sm font-mono text-muted-foreground">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-semibold mb-1">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square bg-card rounded-3xl border border-border p-8 flex items-center justify-center">
                <div className="relative w-full h-full">
                  {/* Workflow visualization */}
                  <div className="absolute top-8 left-8 w-32 h-16 bg-accent/10 border border-accent/30 rounded-xl flex items-center justify-center">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-accent" />
                      <span className="text-sm font-medium">Trigger</span>
                    </div>
                  </div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-16 bg-primary/10 border border-primary/30 rounded-xl flex items-center justify-center">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Validate</span>
                    </div>
                  </div>
                  <div className="absolute bottom-8 right-8 w-32 h-16 bg-chart-3/20 border border-chart-3/30 rounded-xl flex items-center justify-center">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-chart-3" />
                      <span className="text-sm font-medium">Execute</span>
                    </div>
                  </div>
                  {/* Connection lines */}
                  <svg
                    className="absolute inset-0 w-full h-full"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M 30 22 Q 50 35 50 50"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.3"
                      className="text-border"
                      strokeDasharray="2 2"
                    />
                    <path
                      d="M 50 50 Q 50 65 70 78"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.3"
                      className="text-border"
                      strokeDasharray="2 2"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-6 text-balance">
            Ready to automate your financial operations?
          </h2>
          <p className="text-muted-foreground text-lg mb-10 max-w-2xl mx-auto">
            Join hundreds of finance teams who have streamlined their workflows
            with ChainFlow.
          </p>
          <Link href="/login">
            <Button size="lg" className="gap-2 px-8 h-12 text-base">
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-xl font-semibold">ChainFlow</div>
            <div className="flex items-center gap-8 text-sm text-muted-foreground">
              <Link href="#" className="hover:text-foreground transition-colors">
                Privacy
              </Link>
              <Link href="#" className="hover:text-foreground transition-colors">
                Terms
              </Link>
              <Link href="#" className="hover:text-foreground transition-colors">
                Security
              </Link>
              <Link href="#" className="hover:text-foreground transition-colors">
                Contact
              </Link>
            </div>
            <div className="text-sm text-muted-foreground">
              2026 ChainFlow, Inc.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
