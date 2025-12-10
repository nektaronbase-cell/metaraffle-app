import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useWallet } from '@/hooks/useWallet';
import { Loader2, Wallet } from 'lucide-react';

interface WalletConnectProps {
  title?: string;
  description?: string;
}

export function WalletConnect({ 
  title = "Connect Wallet",
  description = "Connect your wallet to continue"
}: WalletConnectProps) {
  const { connectWallet, isConnecting } = useWallet();

  return (
    <div className="container max-w-md py-12">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            {title}
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={() => connectWallet('metamask')}
            disabled={isConnecting}
            className="w-full"
            size="lg"
          >
            {isConnecting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg" 
                  alt="MetaMask"
                  className="w-5 h-5 mr-2"
                />
                Connect MetaMask
              </>
            )}
          </Button>

          <Button
            onClick={() => connectWallet('coinbase')}
            disabled={isConnecting}
            variant="outline"
            className="w-full"
            size="lg"
          >
            {isConnecting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <svg 
                  className="w-5 h-5 mr-2" 
                  viewBox="0 0 48 48" 
                  fill="none"
                >
                  <circle cx="24" cy="24" r="24" fill="#0052FF"/>
                  <path 
                    d="M24 36C30.6274 36 36 30.6274 36 24C36 17.3726 30.6274 12 24 12C17.3726 12 12 17.3726 12 24C12 30.6274 17.3726 36 24 36Z" 
                    fill="white"
                  />
                  <path 
                    d="M21 21H27V27H21V21Z" 
                    fill="#0052FF"
                  />
                </svg>
                Connect Coinbase Wallet
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center pt-2">
            By connecting, you agree to use Base L2 network
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
