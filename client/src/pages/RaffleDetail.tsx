import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { trpc } from '@/lib/trpc';
import { useWallet } from '@/hooks/useWallet';
import { toast } from 'sonner';
import { Loader2, Clock, Users, Ticket, Trophy, ExternalLink } from 'lucide-react';
import { parseEther } from 'ethers';

export default function RaffleDetail() {
  const [, params] = useRoute('/raffle/:id');
  const [, setLocation] = useLocation();
  const raffleId = params?.id ? parseInt(params.id) : 0;
  
  const { data: raffle, isLoading, refetch } = trpc.raffles.getById.useQuery({ id: raffleId });
  const { data: tickets } = trpc.tickets.getByRaffle.useQuery({ raffleId });
  const purchaseMutation = trpc.tickets.purchase.useMutation();
  
  const { address, isConnected, connectWallet, signer } = useWallet();
  const [timeRemaining, setTimeRemaining] = useState('');
  const [isPurchasing, setIsPurchasing] = useState(false);

  useEffect(() => {
    if (!raffle) return;

    const updateTimer = () => {
      const now = new Date();
      const end = new Date(raffle.endsAt);
      const diff = end.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeRemaining('Ended');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeRemaining(`${days}d ${hours}h ${minutes}m`);
      } else if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
      } else {
        setTimeRemaining(`${minutes}m ${seconds}s`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [raffle]);

  const handleJoinRaffle = async () => {
    if (!isConnected || !signer || !raffle || !address) {
      toast.error('Please connect your wallet first');
      return;
    }

    setIsPurchasing(true);
    try {
      // Send ETH transaction
      const tx = await signer.sendTransaction({
        to: '0xdF716e29b299775Dbc7A0C72AeD5B72bcACa57Cf', // Fee collection address
        value: parseEther(raffle.ticketPriceEth),
      });

      toast.info('Transaction submitted, waiting for confirmation...');
      await tx.wait();

      // Record ticket purchase
      await purchaseMutation.mutateAsync({
        raffleId: raffle.id,
        walletAddress: address,
        transactionHash: tx.hash,
      });

      toast.success('Successfully joined raffle!');
      refetch();
    } catch (error: any) {
      console.error('Join raffle error:', error);
      toast.error(error.message || 'Failed to join raffle');
    } finally {
      setIsPurchasing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!raffle) {
    return (
      <div className="container py-12">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Raffle not found</p>
            <Button onClick={() => setLocation('/browse')} className="mt-4">
              Browse Raffles
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isFull = raffle.currentParticipants >= raffle.maxParticipants;
  const isEnded = new Date(raffle.endsAt) <= new Date();
  const canJoin = !isFull && !isEnded && raffle.status === 'active';

  return (
    <div className="container py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-3xl mb-2">{raffle.title}</CardTitle>
                  <CardDescription>{raffle.description}</CardDescription>
                </div>
                <Badge variant={raffle.status === 'active' ? 'default' : 'secondary'}>
                  {raffle.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  Prize Details
                </h3>
                <p className="text-muted-foreground">{raffle.prizeDescription}</p>
              </div>

              <Separator />

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Ticket Price</p>
                  <p className="text-xl font-bold">{raffle.ticketPriceEth} ETH</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Participants</p>
                  <p className="text-xl font-bold">{raffle.currentParticipants} / {raffle.maxParticipants}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Time Left</p>
                  <p className="text-xl font-bold">{timeRemaining}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Status</p>
                  <p className="text-xl font-bold capitalize">{raffle.status}</p>
                </div>
              </div>

              {raffle.contractAddress && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Contract:</span>
                  <a
                    href={`https://basescan.org/address/${raffle.contractAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1"
                  >
                    {raffle.contractAddress.slice(0, 6)}...{raffle.contractAddress.slice(-4)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Participants ({tickets?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!tickets || tickets.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No participants yet. Be the first to join!
                </p>
              ) : (
                <div className="space-y-2">
                  {tickets.map((ticket, index) => (
                    <div key={ticket.id} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm">#{index + 1}</span>
                        <span className="font-mono text-sm">
                          {ticket.walletAddress.slice(0, 6)}...{ticket.walletAddress.slice(-4)}
                        </span>
                      </div>
                      <a
                        href={`https://basescan.org/tx/${ticket.transactionHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        View TX
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Join Raffle</CardTitle>
              <CardDescription>
                Purchase a ticket to enter this raffle
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isConnected ? (
                <>
                  <Button 
                    onClick={() => connectWallet('metamask')}
                    className="w-full"
                  >
                    Connect MetaMask
                  </Button>
                  <Button 
                    onClick={() => connectWallet('coinbase')}
                    variant="outline"
                    className="w-full"
                  >
                    Connect Coinbase Wallet
                  </Button>
                </>
              ) : (
                <>
                  <div className="p-4 rounded-lg bg-muted space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Ticket Price</span>
                      <span className="font-semibold">{raffle.ticketPriceEth} ETH</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Platform Fee (5%)</span>
                      <span className="font-semibold">
                        {(parseFloat(raffle.ticketPriceEth) * 0.05).toFixed(4)} ETH
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="font-semibold">Total</span>
                      <span className="font-bold">{raffle.ticketPriceEth} ETH</span>
                    </div>
                  </div>

                  <Button 
                    onClick={handleJoinRaffle}
                    disabled={!canJoin || isPurchasing}
                    className="w-full"
                  >
                    {isPurchasing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : isFull ? (
                      'Raffle Full'
                    ) : isEnded ? (
                      'Raffle Ended'
                    ) : (
                      'Join Raffle'
                    )}
                  </Button>

                  {canJoin && (
                    <p className="text-xs text-muted-foreground text-center">
                      By joining, you agree to the 5% platform fee
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {raffle.winnerId && (
            <Card className="border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-primary" />
                  Winner Announced!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-2">Winner ID:</p>
                <p className="font-mono font-semibold">#{raffle.winnerId}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
