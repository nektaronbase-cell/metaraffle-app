# METAraffle Project TODO

## Core Features
- [x] Wallet authentication (MetaMask + Coinbase Wallet)
- [x] Raffle creation form with prize, price, duration, max participants
- [x] Browse page with active raffles and filters
- [x] Join raffle with ticket purchase
- [x] Raffle detail page with participants, countdown, prize info
- [x] Automatic winner selection with verifiable randomness
- [x] User dashboard (created raffles, joined raffles, win history)
- [x] Base L2 blockchain integration
- [x] 5% fee collection to 0xdF716e29b299775Dbc7A0C72AeD5B72bcACa57Cf
- [x] Real-time status updates and countdown timers
- [x] Responsive design (mobile + desktop)
- [x] Purple gradient theme matching existing branding

## Smart Contract Deployment
- [x] Create Solidity raffle contract with fee collection
- [x] Set up Hardhat deployment environment
- [x] Deploy to Base L2 mainnet
- [x] Verify contract on BaseScan
- [x] Update frontend to use deployed contract
- [x] Test end-to-end contract interaction

## Contract Integration & Enhancements
- [x] Update Create Raffle page to call smart contract
- [x] Update Browse Raffles to read from contract
- [x] Update Join Raffle to purchase tickets via contract
- [x] Add transaction status tracking with toast notifications
- [x] Add BaseScan links for transaction transparency
- [x] Create admin panel for fee monitoring
- [x] Add contract statistics dashboard
- [x] Add emergency pause functionality

## Wallet Connection Fix
- [x] Rewrite useWallet hook with proper Web3 integration
- [x] Test MetaMask connection
- [x] Test Coinbase Wallet connection
- [x] Update all pages to use fixed wallet hook

## Farcaster Mini App Integration
- [x] Read Farcaster publishing documentation
- [x] Configure Farcaster Frame metadata
- [x] Add Farcaster authentication
- [x] Implement Farcaster user context
- [ ] Test in Warpcast
- [ ] Publish to Farcaster

## Vercel Deployment
- [x] Prepare project for Vercel
- [ ] Deploy to Vercel
- [ ] Get production URL
- [ ] Update Farcaster manifest with production domain
- [ ] Verify ownership on Farcaster
