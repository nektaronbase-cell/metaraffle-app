import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/lib/trpc';
import { getLoginUrl } from '@/const';
import { Link } from 'wouter';
import { Loader2, Plus, Trophy, Ticket, Clock } from 'lucide-react';

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const { data: createdRaffles, isLoading: loadingCreated } = trpc.raffles.myCreated.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const { data: joinedRaffles, isLoading: loadingJoined } = trpc.raffles.myJoined.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (loading) {
    return (
      <div className="container py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-12">
        <Card>
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              Please sign in to view your dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const wonRaffles = joinedRaffles?.filter(r => r.winnerId === user?.id) || [];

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

  return (
    <div className="container py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">My Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your raffles and track your participation
          </p>
        </div>
        <Link href="/create">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Raffle
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Created Raffles</CardTitle>
            <Plus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{createdRaffles?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Joined Raffles</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{joinedRaffles?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wins</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{wonRaffles.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="created" className="space-y-6">
        <TabsList>
          <TabsTrigger value="created">Created</TabsTrigger>
          <TabsTrigger value="joined">Joined</TabsTrigger>
          <TabsTrigger value="won">Won</TabsTrigger>
        </TabsList>

        <TabsContent value="created" className="space-y-4">
          {loadingCreated ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : !createdRaffles || createdRaffles.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">You haven't created any raffles yet</p>
                <Link href="/create">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Raffle
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {createdRaffles.map((raffle) => (
                <Card key={raffle.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="line-clamp-1">{raffle.title}</CardTitle>
                      <Badge variant={raffle.status === 'active' ? 'default' : 'secondary'}>
                        {raffle.status}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {raffle.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Participants</p>
                        <p className="font-semibold">
                          {raffle.currentParticipants} / {raffle.maxParticipants}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Time Left</p>
                        <p className="font-semibold">{getTimeRemaining(raffle.endsAt)}</p>
                      </div>
                    </div>
                    <Link href={`/raffle/${raffle.id}`}>
                      <Button variant="outline" className="w-full">
                        View Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="joined" className="space-y-4">
          {loadingJoined ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : !joinedRaffles || joinedRaffles.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">You haven't joined any raffles yet</p>
                <Link href="/browse">
                  <Button>Browse Raffles</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {joinedRaffles.map((raffle) => (
                <Card key={raffle.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="line-clamp-1">{raffle.title}</CardTitle>
                      <Badge variant={raffle.status === 'active' ? 'default' : 'secondary'}>
                        {raffle.status}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {raffle.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Ticket Price</p>
                        <p className="font-semibold">{raffle.ticketPriceEth} ETH</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Time Left</p>
                        <p className="font-semibold">{getTimeRemaining(raffle.endsAt)}</p>
                      </div>
                    </div>
                    {raffle.winnerId === user?.id && (
                      <Badge className="w-full justify-center" variant="default">
                        <Trophy className="mr-2 h-4 w-4" />
                        You Won!
                      </Badge>
                    )}
                    <Link href={`/raffle/${raffle.id}`}>
                      <Button variant="outline" className="w-full">
                        View Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="won" className="space-y-4">
          {wonRaffles.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Trophy className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">No wins yet, but keep trying!</p>
                <Link href="/browse">
                  <Button>Browse Raffles</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {wonRaffles.map((raffle) => (
                <Card key={raffle.id} className="border-primary">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="line-clamp-1">{raffle.title}</CardTitle>
                      <Trophy className="h-5 w-5 text-primary" />
                    </div>
                    <CardDescription className="line-clamp-2">
                      {raffle.prizeDescription}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href={`/raffle/${raffle.id}`}>
                      <Button variant="outline" className="w-full">
                        View Prize Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
