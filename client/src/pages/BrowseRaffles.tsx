import { useState, useMemo } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { trpc } from '@/lib/trpc';
import { Loader2, Clock, Users, Ticket } from 'lucide-react';

export default function BrowseRaffles() {
  const { data: raffles, isLoading } = trpc.raffles.list.useQuery();
  const [priceFilter, setPriceFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRaffles = useMemo(() => {
    if (!raffles) return [];

    return raffles.filter(raffle => {
      const matchesSearch = raffle.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           raffle.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesPrice = !priceFilter || parseFloat(raffle.ticketPriceEth) <= parseFloat(priceFilter);

      return matchesSearch && matchesPrice;
    });
  }, [raffles, searchTerm, priceFilter]);

  const getTimeRemaining = (endsAt: Date) => {
    const now = new Date();
    const end = new Date(endsAt);
    const diff = end.getTime() - now.getTime();

    if (diff <= 0) return 'Ended';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h`;
    return `${hours}h`;
  };

  if (isLoading) {
    return (
      <div className="container py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Browse Raffles</h1>
        <p className="text-muted-foreground">
          Discover active raffles and join for a chance to win amazing prizes
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            placeholder="Search raffles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="price">Max Price (ETH)</Label>
          <Input
            id="price"
            type="number"
            step="0.001"
            placeholder="Any price"
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
          />
        </div>
      </div>

      {filteredRaffles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No raffles found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRaffles.map((raffle) => (
            <Card key={raffle.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="line-clamp-2">{raffle.title}</CardTitle>
                <CardDescription className="line-clamp-3">
                  {raffle.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Ticket className="h-4 w-4" />
                  <span className="font-semibold">{raffle.ticketPriceEth} ETH</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>{raffle.currentParticipants} / {raffle.maxParticipants} joined</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{getTimeRemaining(raffle.endsAt)} remaining</span>
                </div>
              </CardContent>
              <CardFooter>
                <Link href={`/raffle/${raffle.id}`} className="w-full">
                  <Button className="w-full">View Details</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
