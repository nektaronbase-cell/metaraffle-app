import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { useWallet } from '@/hooks/useWallet';
import { Loader2 } from 'lucide-react';

export default function CreateRaffle() {
  const [, setLocation] = useLocation();
  const { address, isConnected, connectWallet } = useWallet();
  const createMutation = trpc.raffles.create.useMutation();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    prizeDescription: '',
    ticketPriceEth: '',
    maxParticipants: '',
    duration: '24', // hours
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }

    try {
      const endsAt = new Date();
      endsAt.setHours(endsAt.getHours() + parseInt(formData.duration));

      const result = await createMutation.mutateAsync({
        title: formData.title,
        description: formData.description,
        prizeDescription: formData.prizeDescription,
        ticketPriceEth: formData.ticketPriceEth,
        maxParticipants: parseInt(formData.maxParticipants),
        endsAt,
      });

      toast.success('Raffle created successfully!');
      setLocation(`/raffle/${result.raffleId}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create raffle');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  if (!isConnected) {
    return (
      <div className="container max-w-2xl py-12">
        <Card>
          <CardHeader>
            <CardTitle>Connect Wallet</CardTitle>
            <CardDescription>
              You need to connect your wallet to create a raffle
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-12">
      <Card>
        <CardHeader>
          <CardTitle>Create New Raffle</CardTitle>
          <CardDescription>
            Set up your raffle details. A 5% platform fee will be collected automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Raffle Title</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Win a Rare NFT"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your raffle..."
                rows={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prizeDescription">Prize Details</Label>
              <Textarea
                id="prizeDescription"
                name="prizeDescription"
                value={formData.prizeDescription}
                onChange={handleChange}
                placeholder="What will the winner receive?"
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ticketPriceEth">Ticket Price (ETH)</Label>
                <Input
                  id="ticketPriceEth"
                  name="ticketPriceEth"
                  type="number"
                  step="0.001"
                  min="0.001"
                  value={formData.ticketPriceEth}
                  onChange={handleChange}
                  placeholder="0.01"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxParticipants">Max Participants</Label>
                <Input
                  id="maxParticipants"
                  name="maxParticipants"
                  type="number"
                  min="2"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  placeholder="100"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (hours)</Label>
              <Input
                id="duration"
                name="duration"
                type="number"
                min="1"
                max="168"
                value={formData.duration}
                onChange={handleChange}
                required
              />
            </div>

            <Button 
              type="submit" 
              className="w-full"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Raffle'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
