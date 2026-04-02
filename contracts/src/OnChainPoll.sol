// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

contract OnChainPoll {
    struct Poll {
        address creator;
        string question;
        uint40 closingTime;
        bool isClosed;
        uint32 totalVotes;
        uint8 optionCount;
    }

    struct Option {
        string text;
        uint32 voteCount;
    }

    uint256 public pollCount;

    mapping(uint256 => Poll) internal _polls;
    mapping(uint256 => mapping(uint256 => Option)) internal _pollOptions;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event PollCreated(
        uint256 indexed pollId,
        address indexed creator,
        string question,
        string[] options,
        uint40 closingTime
    );
    event VoteCast(uint256 indexed pollId, address indexed voter, uint256 optionIndex);
    event PollClosed(uint256 indexed pollId, uint32 totalVotes);

    modifier onlyCreator(uint256 pollId) {
        require(msg.sender == _polls[pollId].creator, "Not poll creator");
        _;
    }

    modifier pollExists(uint256 pollId) {
        require(pollId < pollCount, "Poll does not exist");
        _;
    }

    modifier pollOpen(uint256 pollId) {
        require(!_polls[pollId].isClosed, "Poll is closed");
        require(block.timestamp < _polls[pollId].closingTime, "Voting period ended");
        _;
    }

    function createPoll(
        string calldata question,
        string[] calldata options,
        uint40 closingTime
    ) external returns (uint256 pollId) {
        require(options.length >= 2, "Need at least 2 options");
        require(options.length <= 10, "Max 10 options");
        require(closingTime > block.timestamp, "Closing time must be in the future");

        pollId = pollCount++;

        _polls[pollId] = Poll({
            creator: msg.sender,
            question: question,
            closingTime: closingTime,
            isClosed: false,
            totalVotes: 0,
            optionCount: uint8(options.length)
        });

        for (uint256 i = 0; i < options.length; i++) {
            _pollOptions[pollId][i] = Option({text: options[i], voteCount: 0});
        }

        emit PollCreated(pollId, msg.sender, question, options, closingTime);
    }

    function vote(uint256 pollId, uint256 optionIndex) external pollExists(pollId) pollOpen(pollId) {
        require(!hasVoted[pollId][msg.sender], "Already voted");
        require(optionIndex < _polls[pollId].optionCount, "Invalid option");

        hasVoted[pollId][msg.sender] = true;
        _pollOptions[pollId][optionIndex].voteCount++;
        _polls[pollId].totalVotes++;

        emit VoteCast(pollId, msg.sender, optionIndex);
    }

    function closePoll(uint256 pollId) external pollExists(pollId) onlyCreator(pollId) {
        require(!_polls[pollId].isClosed, "Already closed");

        _polls[pollId].isClosed = true;

        emit PollClosed(pollId, _polls[pollId].totalVotes);
    }

    function getPoll(uint256 pollId)
        external
        view
        pollExists(pollId)
        returns (Poll memory poll, Option[] memory options)
    {
        poll = _polls[pollId];
        options = new Option[](poll.optionCount);
        for (uint256 i = 0; i < poll.optionCount; i++) {
            options[i] = _pollOptions[pollId][i];
        }
    }

    function getPollResults(uint256 pollId)
        external
        view
        pollExists(pollId)
        returns (string[] memory optionTexts, uint32[] memory voteCounts, uint32 totalVotes)
    {
        Poll storage poll = _polls[pollId];
        uint8 count = poll.optionCount;

        optionTexts = new string[](count);
        voteCounts = new uint32[](count);
        totalVotes = poll.totalVotes;

        for (uint256 i = 0; i < count; i++) {
            optionTexts[i] = _pollOptions[pollId][i].text;
            voteCounts[i] = _pollOptions[pollId][i].voteCount;
        }
    }
}
