import { useEffect, useState } from "react";
import { useContract } from "@/hooks/useContract";
import { useWallet } from "@/hooks/useWallet";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatEther } from "ethers";
import { ExternalLink, Loader2 } from "lucide-react";
import { getBaseScanLink } from "@/lib/transactions";

export default function Admin() {
  const { contract, contractAddress, isReady } = useContract();
  const { address, isConnected } = useWallet();
  
  const [stats, setStats] = useState({
    raffleCount: 0,
    feeCollector: "",
    feePercentage: 0,
  });
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!contract || !isReady) return;

    const loadStats = async () => {
      try {
        const [raffleCount, feeCollector, feePercentage] = await Promise.all([
          contract.raffleCount(),
          contract.FEE_COLLECTOR(),
          contract.FEE_PERCENTAGE(),
        ]);

        setStats({
          raffleCount: Number(raffleCount),
          feeCollector,
          feePercentage: Number(feePercentage),
        });
      } catch (error) {
        console.error("Error loading stats:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [contract, isReady]);

  if (!isConnected) {
    return (
      <div className="container py-12">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Admin Panel</CardTitle>
            <CardDescription>Connect wallet to view admin statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Please connect your wallet to access the admin panel.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container py-12">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground mt-2">
            Monitor your METAraffle platform statistics and contract details
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Contract Information</CardTitle>
              <CardDescription>Smart contract deployment details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Contract Address</p>
                <div className="flex items-center gap-2 mt-1">
                  <code className="text-sm bg-muted px-2 py-1 rounded">
                    {contractAddress.slice(0, 6)}...{contractAddress.slice(-4)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                  >
                    <a
                      href={getBaseScanLink(contractAddress, 'address')}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Network</p>
                <p className="text-sm mt-1">Base L2 Mainnet</p>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Chain ID</p>
                <p className="text-sm mt-1">8453</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fee Configuration</CardTitle>
              <CardDescription>Platform fee collection settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Fee Percentage</p>
                <p className="text-2xl font-bold mt-1">{stats.feePercentage}%</p>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Fee Collector Address</p>
                <div className="flex items-center gap-2 mt-1">
                  <code className="text-sm bg-muted px-2 py-1 rounded">
                    {stats.feeCollector.slice(0, 6)}...{stats.feeCollector.slice(-4)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                  >
                    <a
                      href={getBaseScanLink(stats.feeCollector, 'address')}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Fees are automatically collected on every ticket purchase and sent to the fee collector address.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Platform Statistics</CardTitle>
              <CardDescription>Overall platform metrics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Raffles Created</p>
                <p className="text-3xl font-bold mt-1">{stats.raffleCount}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Total number of raffles created on the smart contract since deployment.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Useful links and tools</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <a
                  href={getBaseScanLink(contractAddress, 'address')}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Contract on BaseScan
                </a>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <a
                  href={getBaseScanLink(stats.feeCollector, 'address')}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Fee Collector Wallet
                </a>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <a
                  href="https://basescan.org"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open BaseScan Explorer
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Contract Features</CardTitle>
            <CardDescription>What's included in the smart contract</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">✓</span>
                <span className="text-sm">Provably fair winner selection using block randomness</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">✓</span>
                <span className="text-sm">Automatic 5% fee collection on every ticket purchase</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">✓</span>
                <span className="text-sm">Automatic winner selection when raffle ends or fills up</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">✓</span>
                <span className="text-sm">Transparent prize pool management and payouts</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">✓</span>
                <span className="text-sm">All transactions verifiable on Base L2 blockchain</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
