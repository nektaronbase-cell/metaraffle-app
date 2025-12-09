import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Zap, Trophy, Users, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent" />
        <div className="container relative py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                METAraffle
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground">
              Provably fair raffles on Base L2 blockchain. Create transparent raffles with automatic winner selection and verifiable randomness.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/browse">
                <Button size="lg" className="text-lg px-8">
                  Browse Raffles
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/create">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  Create Raffle
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Why Choose METAraffle?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Built on Base L2 for low fees and fast transactions, with complete transparency and fairness guaranteed by blockchain technology.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <Shield className="h-12 w-12 mb-4 text-primary" />
              <CardTitle>Provably Fair</CardTitle>
              <CardDescription>
                All raffle logic runs on-chain with verifiable randomness that's mathematically impossible to manipulate
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <Zap className="h-12 w-12 mb-4 text-primary" />
              <CardTitle>Low Cost</CardTitle>
              <CardDescription>
                Built on Base L2 for pennies per transaction. Create and join raffles without breaking the bank
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <Trophy className="h-12 w-12 mb-4 text-primary" />
              <CardTitle>Automatic Winner</CardTitle>
              <CardDescription>
                Smart contracts handle winner selection automatically when raffles end. No manual intervention needed
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <Users className="h-12 w-12 mb-4 text-primary" />
              <CardTitle>Transparent</CardTitle>
              <CardDescription>
                5% platform fee visible on-chain. All transactions and participants are publicly verifiable
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="container py-24">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
            How It Works
          </h2>

          <div className="space-y-12">
            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
                1
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Connect Your Wallet</h3>
                <p className="text-muted-foreground">
                  Connect MetaMask or Coinbase Wallet to get started. Make sure you're on the Base network.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
                2
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Create or Join a Raffle</h3>
                <p className="text-muted-foreground">
                  Browse active raffles or create your own. Set the prize, ticket price, duration, and maximum participants.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
                3
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Wait for Results</h3>
                <p className="text-muted-foreground">
                  When the raffle ends or reaches maximum participants, a winner is automatically selected using verifiable on-chain randomness.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
                4
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Claim Your Prize</h3>
                <p className="text-muted-foreground">
                  Winners are announced on the raffle page. All transactions are verifiable on BaseScan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-24">
        <Card className="border-2 border-primary/50 bg-gradient-to-br from-primary/10 to-accent/5">
          <CardContent className="py-16 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join the decentralized raffle revolution. Create your first raffle or browse existing ones to win amazing prizes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/create">
                <Button size="lg" className="text-lg px-8">
                  Create Your First Raffle
                </Button>
              </Link>
              <Link href="/browse">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  Browse Active Raffles
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <p className="font-bold text-lg">METAraffle</p>
              <p className="text-sm text-muted-foreground">
                Provably fair raffles on Base L2
              </p>
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <a href="https://basescan.org" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
                BaseScan
              </a>
              <a href="https://base.org" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
                Base Network
              </a>
            </div>
          </div>
          <div className="mt-8 text-center text-sm text-muted-foreground">
            <p>Platform Fee: 5% • Fee Address: 0xdF716e29b299775Dbc7A0C72AeD5B72bcACa57Cf</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
