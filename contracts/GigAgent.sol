// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title GigAgent — Freelance escrow contract with AI-powered verification
contract GigAgent is ReentrancyGuard, Ownable {

    // ─────────────────────────────────────────
    // Types
    // ─────────────────────────────────────────

    enum JobStatus { Open, InProgress, Submitted, Completed, Disputed }

    struct Job {
        uint256 jobId;
        address client;
        string  description;
        uint256 deadline;
        uint256 payment;
        address freelancer;
        string  submissionURI;
        JobStatus status;
        bool    exists;
    }

    // ─────────────────────────────────────────
    // State
    // ─────────────────────────────────────────

    address public aiVerifier;

    /// Basis points — 200 = 2 %
    uint256 public platformFeePercent;

    uint256 public jobCounter;

    mapping(uint256 => Job)                          private _jobs;
    mapping(uint256 => address[])                    private _applicants;
    mapping(uint256 => mapping(address => bool))     private _hasApplied;

    uint256 public constant MAX_FEE        = 1000;   // 10 %
    uint256 public constant FEE_DENOM      = 10_000;

    // ─────────────────────────────────────────
    // Events
    // ─────────────────────────────────────────

    event JobPosted(
        uint256 indexed jobId,
        address indexed client,
        string  description,
        uint256 deadline,
        uint256 payment
    );

    event FreelancerApplied(uint256 indexed jobId, address indexed freelancer);

    event FreelancerSelected(uint256 indexed jobId, address indexed freelancer);

    event WorkSubmitted(
        uint256 indexed jobId,
        address indexed freelancer,
        string  submissionURI
    );

    event PaymentReleased(
        uint256 indexed jobId,
        address indexed freelancer,
        uint256 amount,
        uint256 platformFee
    );

    event DisputeRaised(uint256 indexed jobId, address indexed raiser);

    event DisputeResolved(
        uint256 indexed jobId,
        address indexed winner,
        uint256 amount
    );

    event PlatformFeeUpdated(uint256 newFeePercent);

    event AiVerifierUpdated(address indexed newVerifier);

    // ─────────────────────────────────────────
    // Modifiers
    // ─────────────────────────────────────────

    modifier onlyAiVerifier() {
        require(msg.sender == aiVerifier, "GigAgent: not AI verifier");
        _;
    }

    modifier jobExists(uint256 jobId) {
        require(_jobs[jobId].exists, "GigAgent: job does not exist");
        _;
    }

    // ─────────────────────────────────────────
    // Constructor
    // ─────────────────────────────────────────

    constructor(address _aiVerifier) Ownable(msg.sender) {
        require(_aiVerifier != address(0), "GigAgent: zero verifier address");
        aiVerifier        = _aiVerifier;
        platformFeePercent = 200; // 2 %
    }

    // ─────────────────────────────────────────
    // Client actions
    // ─────────────────────────────────────────

    /// @notice Post a new job. Sends QIE as escrow payment.
    function postJob(string calldata description, uint256 deadline)
        external
        payable
    {
        require(msg.value > 0,                       "GigAgent: payment required");
        require(deadline > block.timestamp,          "GigAgent: deadline in past");
        require(bytes(description).length > 0,       "GigAgent: empty description");

        uint256 jobId = ++jobCounter;

        _jobs[jobId] = Job({
            jobId:         jobId,
            client:        msg.sender,
            description:   description,
            deadline:      deadline,
            payment:       msg.value,
            freelancer:    address(0),
            submissionURI: "",
            status:        JobStatus.Open,
            exists:        true
        });

        emit JobPosted(jobId, msg.sender, description, deadline, msg.value);
    }

    /// @notice Client selects a freelancer from the applicant pool.
    function selectFreelancer(uint256 jobId, address freelancer)
        external
        jobExists(jobId)
    {
        Job storage job = _jobs[jobId];
        require(msg.sender == job.client,             "GigAgent: not client");
        require(job.status == JobStatus.Open,         "GigAgent: job not open");
        require(freelancer != address(0),             "GigAgent: zero address");
        require(_hasApplied[jobId][freelancer],       "GigAgent: freelancer did not apply");

        job.freelancer = freelancer;
        job.status     = JobStatus.InProgress;

        emit FreelancerSelected(jobId, freelancer);
    }

    // ─────────────────────────────────────────
    // Freelancer actions
    // ─────────────────────────────────────────

    /// @notice Freelancer expresses interest in an open job.
    function applyForJob(uint256 jobId) external jobExists(jobId) {
        Job storage job = _jobs[jobId];
        require(job.status == JobStatus.Open,         "GigAgent: job not open");
        require(msg.sender != job.client,             "GigAgent: client cannot apply");
        require(!_hasApplied[jobId][msg.sender],      "GigAgent: already applied");

        _hasApplied[jobId][msg.sender] = true;
        _applicants[jobId].push(msg.sender);

        emit FreelancerApplied(jobId, msg.sender);
    }

    /// @notice Freelancer submits completed work via URI.
    function submitWork(uint256 jobId, string calldata submissionURI)
        external
        jobExists(jobId)
    {
        Job storage job = _jobs[jobId];
        require(msg.sender == job.freelancer,         "GigAgent: not freelancer");
        require(job.status == JobStatus.InProgress,   "GigAgent: job not in progress");
        require(bytes(submissionURI).length > 0,      "GigAgent: empty URI");

        job.submissionURI = submissionURI;
        job.status        = JobStatus.Submitted;

        emit WorkSubmitted(jobId, msg.sender, submissionURI);
    }

    // ─────────────────────────────────────────
    // AI Verifier actions
    // ─────────────────────────────────────────

    /// @notice Release escrowed funds to the freelancer after AI verification.
    function releasePayment(uint256 jobId)
        external
        nonReentrant
        onlyAiVerifier
        jobExists(jobId)
    {
        Job storage job = _jobs[jobId];
        require(
            job.status == JobStatus.Submitted || job.status == JobStatus.Disputed,
            "GigAgent: payment not releasable"
        );

        uint256 total           = job.payment;
        uint256 fee             = (total * platformFeePercent) / FEE_DENOM;
        uint256 freelancerShare = total - fee;
        address freelancer      = job.freelancer;

        job.status  = JobStatus.Completed;
        job.payment = 0;

        (bool okFreelancer,) = payable(freelancer).call{value: freelancerShare}("");
        require(okFreelancer, "GigAgent: freelancer transfer failed");

        if (fee > 0) {
            (bool okOwner,) = payable(owner()).call{value: fee}("");
            require(okOwner, "GigAgent: fee transfer failed");
        }

        emit PaymentReleased(jobId, freelancer, freelancerShare, fee);
    }

    /// @notice Resolve a dispute. Winner receives funds (fee taken if freelancer wins).
    function resolveDispute(uint256 jobId, address winner)
        external
        nonReentrant
        onlyAiVerifier
        jobExists(jobId)
    {
        Job storage job = _jobs[jobId];
        require(job.status == JobStatus.Disputed,    "GigAgent: not disputed");
        require(
            winner == job.client || winner == job.freelancer,
            "GigAgent: winner must be client or freelancer"
        );

        uint256 total  = job.payment;
        job.payment    = 0;
        job.status     = JobStatus.Completed;

        if (winner == job.freelancer) {
            uint256 fee             = (total * platformFeePercent) / FEE_DENOM;
            uint256 freelancerShare = total - fee;

            (bool okF,) = payable(job.freelancer).call{value: freelancerShare}("");
            require(okF, "GigAgent: freelancer transfer failed");

            if (fee > 0) {
                (bool okO,) = payable(owner()).call{value: fee}("");
                require(okO, "GigAgent: fee transfer failed");
            }

            emit DisputeResolved(jobId, winner, freelancerShare);
        } else {
            // Refund client — no fee on cancelled work
            (bool okC,) = payable(job.client).call{value: total}("");
            require(okC, "GigAgent: client refund failed");

            emit DisputeResolved(jobId, winner, total);
        }
    }

    // ─────────────────────────────────────────
    // Shared dispute trigger
    // ─────────────────────────────────────────

    /// @notice Either the client or freelancer can flag a job for human/AI review.
    function raiseDispute(uint256 jobId) external jobExists(jobId) {
        Job storage job = _jobs[jobId];
        require(
            msg.sender == job.client || msg.sender == job.freelancer,
            "GigAgent: not a party"
        );
        require(
            job.status == JobStatus.InProgress || job.status == JobStatus.Submitted,
            "GigAgent: not disputable"
        );

        job.status = JobStatus.Disputed;

        emit DisputeRaised(jobId, msg.sender);
    }

    // ─────────────────────────────────────────
    // Owner configuration
    // ─────────────────────────────────────────

    /// @notice Set the platform fee in basis points (max 10 %).
    function setPlatformFee(uint256 fee) external onlyOwner {
        require(fee <= MAX_FEE, "GigAgent: fee too high");
        platformFeePercent = fee;
        emit PlatformFeeUpdated(fee);
    }

    /// @notice Update the AI verifier address.
    function setAiVerifier(address verifier) external onlyOwner {
        require(verifier != address(0), "GigAgent: zero address");
        aiVerifier = verifier;
        emit AiVerifierUpdated(verifier);
    }

    // ─────────────────────────────────────────
    // View
    // ─────────────────────────────────────────

    function getJob(uint256 jobId)
        external
        view
        jobExists(jobId)
        returns (
            uint256   id,
            address   client,
            string memory description,
            uint256   deadline,
            uint256   payment,
            address   freelancer,
            string memory submissionURI,
            JobStatus status,
            address[] memory applicants
        )
    {
        Job storage job = _jobs[jobId];
        return (
            job.jobId,
            job.client,
            job.description,
            job.deadline,
            job.payment,
            job.freelancer,
            job.submissionURI,
            job.status,
            _applicants[jobId]
        );
    }

    function getApplicants(uint256 jobId)
        external
        view
        jobExists(jobId)
        returns (address[] memory)
    {
        return _applicants[jobId];
    }
}
