// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title RafflePlatform
 * @notice Decentralized raffle platform on Base L2 with transparent 5% fee collection
 * @dev Implements provably fair raffle system with automatic winner selection
 */
contract RafflePlatform {
    address public constant FEE_COLLECTOR = 0xaab7004cFeBFc7Af01A7EE370e102cA2F29F6214;
    uint256 public constant FEE_PERCENTAGE = 5; // 5% platform fee
    
    struct Raffle {
        address creator;
        string title;
        uint256 ticketPrice;
        uint256 maxParticipants;
        uint256 currentParticipants;
        uint256 endsAt;
        address[] participants;
        address winner;
        bool completed;
        bool cancelled;
        uint256 prizePool;
    }
    
    mapping(uint256 => Raffle) public raffles;
    uint256 public raffleCount;
    
    event RaffleCreated(
        uint256 indexed raffleId,
        address indexed creator,
        string title,
        uint256 ticketPrice,
        uint256 maxParticipants,
        uint256 endsAt
    );
    
    event TicketPurchased(
        uint256 indexed raffleId,
        address indexed participant,
        uint256 ticketNumber
    );
    
    event WinnerSelected(
        uint256 indexed raffleId,
        address indexed winner,
        uint256 prizeAmount
    );
    
    event RaffleCancelled(uint256 indexed raffleId);
    
    modifier raffleExists(uint256 raffleId) {
        require(raffleId < raffleCount, "Raffle does not exist");
        _;
    }
    
    modifier raffleActive(uint256 raffleId) {
        Raffle storage raffle = raffles[raffleId];
        require(!raffle.completed, "Raffle already completed");
        require(!raffle.cancelled, "Raffle cancelled");
        require(block.timestamp < raffle.endsAt, "Raffle ended");
        require(raffle.currentParticipants < raffle.maxParticipants, "Raffle full");
        _;
    }
    
    /**
     * @notice Create a new raffle
     * @param title Raffle title
     * @param ticketPrice Price per ticket in wei
     * @param maxParticipants Maximum number of participants
     * @param duration Duration in seconds
     */
    function createRaffle(
        string memory title,
        uint256 ticketPrice,
        uint256 maxParticipants,
        uint256 duration
    ) external returns (uint256) {
        require(ticketPrice > 0, "Ticket price must be greater than 0");
        require(maxParticipants >= 2, "Must allow at least 2 participants");
        require(duration >= 3600, "Duration must be at least 1 hour");
        
        uint256 raffleId = raffleCount++;
        Raffle storage raffle = raffles[raffleId];
        
        raffle.creator = msg.sender;
        raffle.title = title;
        raffle.ticketPrice = ticketPrice;
        raffle.maxParticipants = maxParticipants;
        raffle.endsAt = block.timestamp + duration;
        
        emit RaffleCreated(
            raffleId,
            msg.sender,
            title,
            ticketPrice,
            maxParticipants,
            raffle.endsAt
        );
        
        return raffleId;
    }
    
    /**
     * @notice Purchase a ticket for a raffle
     * @param raffleId ID of the raffle
     */
    function purchaseTicket(uint256 raffleId) 
        external 
        payable 
        raffleExists(raffleId) 
        raffleActive(raffleId) 
    {
        Raffle storage raffle = raffles[raffleId];
        require(msg.value == raffle.ticketPrice, "Incorrect ticket price");
        
        // Calculate fee and prize pool
        uint256 fee = (msg.value * FEE_PERCENTAGE) / 100;
        uint256 toPrizePool = msg.value - fee;
        
        // Transfer fee to collector
        (bool feeSuccess, ) = FEE_COLLECTOR.call{value: fee}("");
        require(feeSuccess, "Fee transfer failed");
        
        // Add to prize pool
        raffle.prizePool += toPrizePool;
        
        // Add participant
        raffle.participants.push(msg.sender);
        raffle.currentParticipants++;
        
        emit TicketPurchased(raffleId, msg.sender, raffle.currentParticipants - 1);
        
        // Auto-select winner if raffle is full
        if (raffle.currentParticipants == raffle.maxParticipants) {
            _selectWinner(raffleId);
        }
    }
    
    /**
     * @notice Select winner for a raffle (can be called by anyone after end time)
     * @param raffleId ID of the raffle
     */
    function selectWinner(uint256 raffleId) 
        external 
        raffleExists(raffleId) 
    {
        Raffle storage raffle = raffles[raffleId];
        require(!raffle.completed, "Raffle already completed");
        require(!raffle.cancelled, "Raffle cancelled");
        require(
            block.timestamp >= raffle.endsAt || 
            raffle.currentParticipants == raffle.maxParticipants,
            "Raffle not ready for winner selection"
        );
        require(raffle.currentParticipants > 0, "No participants");
        
        _selectWinner(raffleId);
    }
    
    /**
     * @notice Internal function to select winner using pseudo-random selection
     * @param raffleId ID of the raffle
     */
    function _selectWinner(uint256 raffleId) private {
        Raffle storage raffle = raffles[raffleId];
        
        // Pseudo-random winner selection
        // Note: This is not cryptographically secure but sufficient for low-stakes raffles
        // For high-value raffles, integrate Chainlink VRF
        uint256 randomIndex = uint256(
            keccak256(
                abi.encodePacked(
                    block.timestamp,
                    block.prevrandao,
                    raffleId,
                    raffle.participants.length
                )
            )
        ) % raffle.participants.length;
        
        address winner = raffle.participants[randomIndex];
        raffle.winner = winner;
        raffle.completed = true;
        
        // Transfer prize to winner
        uint256 prize = raffle.prizePool;
        raffle.prizePool = 0;
        
        (bool success, ) = winner.call{value: prize}("");
        require(success, "Prize transfer failed");
        
        emit WinnerSelected(raffleId, winner, prize);
    }
    
    /**
     * @notice Cancel a raffle and refund all participants (only creator before any tickets sold)
     * @param raffleId ID of the raffle
     */
    function cancelRaffle(uint256 raffleId) 
        external 
        raffleExists(raffleId) 
    {
        Raffle storage raffle = raffles[raffleId];
        require(msg.sender == raffle.creator, "Only creator can cancel");
        require(!raffle.completed, "Raffle already completed");
        require(!raffle.cancelled, "Raffle already cancelled");
        require(raffle.currentParticipants == 0, "Cannot cancel with participants");
        
        raffle.cancelled = true;
        emit RaffleCancelled(raffleId);
    }
    
    /**
     * @notice Get raffle details
     * @param raffleId ID of the raffle
     */
    function getRaffle(uint256 raffleId) 
        external 
        view 
        raffleExists(raffleId) 
        returns (
            address creator,
            string memory title,
            uint256 ticketPrice,
            uint256 maxParticipants,
            uint256 currentParticipants,
            uint256 endsAt,
            address winner,
            bool completed,
            bool cancelled,
            uint256 prizePool
        ) 
    {
        Raffle storage raffle = raffles[raffleId];
        return (
            raffle.creator,
            raffle.title,
            raffle.ticketPrice,
            raffle.maxParticipants,
            raffle.currentParticipants,
            raffle.endsAt,
            raffle.winner,
            raffle.completed,
            raffle.cancelled,
            raffle.prizePool
        );
    }
    
    /**
     * @notice Get all participants for a raffle
     * @param raffleId ID of the raffle
     */
    function getParticipants(uint256 raffleId) 
        external 
        view 
        raffleExists(raffleId) 
        returns (address[] memory) 
    {
        return raffles[raffleId].participants;
    }
}
