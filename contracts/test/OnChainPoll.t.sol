// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {Test} from "forge-std/Test.sol";
import {OnChainPoll} from "../src/OnChainPoll.sol";

contract OnChainPollTest is Test {
    OnChainPoll public poll;
    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");
    address public charlie = makeAddr("charlie");

    function setUp() public {
        poll = new OnChainPoll();
    }

    function _createDefaultPoll() internal returns (uint256) {
        string[] memory options = new string[](3);
        options[0] = "Option A";
        options[1] = "Option B";
        options[2] = "Option C";

        vm.prank(alice);
        return poll.createPoll("What is best?", options, uint40(block.timestamp + 1 hours));
    }

    // ==================== Creation Tests ====================

    function test_createPoll_success() public {
        uint256 pollId = _createDefaultPoll();
        assertEq(pollId, 0);
        assertEq(poll.pollCount(), 1);

        (OnChainPoll.Poll memory p, OnChainPoll.Option[] memory opts) = poll.getPoll(0);
        assertEq(p.creator, alice);
        assertEq(p.question, "What is best?");
        assertEq(p.optionCount, 3);
        assertEq(p.totalVotes, 0);
        assertFalse(p.isClosed);
        assertEq(opts.length, 3);
        assertEq(opts[0].text, "Option A");
        assertEq(opts[1].text, "Option B");
        assertEq(opts[2].text, "Option C");
    }

    function test_createPoll_tooFewOptions_reverts() public {
        string[] memory options = new string[](1);
        options[0] = "Only one";

        vm.expectRevert("Need at least 2 options");
        poll.createPoll("Bad poll", options, uint40(block.timestamp + 1 hours));
    }

    function test_createPoll_tooManyOptions_reverts() public {
        string[] memory options = new string[](11);
        for (uint256 i = 0; i < 11; i++) {
            options[i] = "Option";
        }

        vm.expectRevert("Max 10 options");
        poll.createPoll("Too many", options, uint40(block.timestamp + 1 hours));
    }

    function test_createPoll_pastClosingTime_reverts() public {
        string[] memory options = new string[](2);
        options[0] = "A";
        options[1] = "B";

        vm.expectRevert("Closing time must be in the future");
        poll.createPoll("Past poll", options, uint40(block.timestamp - 1));
    }

    function test_createPoll_multiplePollsIncrementId() public {
        uint256 id0 = _createDefaultPoll();
        uint256 id1 = _createDefaultPoll();
        assertEq(id0, 0);
        assertEq(id1, 1);
        assertEq(poll.pollCount(), 2);
    }

    // ==================== Voting Tests ====================

    function test_vote_success() public {
        _createDefaultPoll();

        vm.prank(bob);
        poll.vote(0, 1);

        assertTrue(poll.hasVoted(0, bob));

        (OnChainPoll.Poll memory p, OnChainPoll.Option[] memory opts) = poll.getPoll(0);
        assertEq(p.totalVotes, 1);
        assertEq(opts[1].voteCount, 1);
    }

    function test_vote_doubleVote_reverts() public {
        _createDefaultPoll();

        vm.prank(bob);
        poll.vote(0, 0);

        vm.prank(bob);
        vm.expectRevert("Already voted");
        poll.vote(0, 1);
    }

    function test_vote_invalidOption_reverts() public {
        _createDefaultPoll();

        vm.prank(bob);
        vm.expectRevert("Invalid option");
        poll.vote(0, 5);
    }

    function test_vote_closedPoll_reverts() public {
        _createDefaultPoll();

        vm.prank(alice);
        poll.closePoll(0);

        vm.prank(bob);
        vm.expectRevert("Poll is closed");
        poll.vote(0, 0);
    }

    function test_vote_expiredPoll_reverts() public {
        _createDefaultPoll();

        vm.warp(block.timestamp + 2 hours);

        vm.prank(bob);
        vm.expectRevert("Voting period ended");
        poll.vote(0, 0);
    }

    function test_vote_nonExistentPoll_reverts() public {
        vm.prank(bob);
        vm.expectRevert("Poll does not exist");
        poll.vote(99, 0);
    }

    function test_vote_multipleVoters() public {
        _createDefaultPoll();

        vm.prank(bob);
        poll.vote(0, 0);

        vm.prank(charlie);
        poll.vote(0, 1);

        (OnChainPoll.Poll memory p, OnChainPoll.Option[] memory opts) = poll.getPoll(0);
        assertEq(p.totalVotes, 2);
        assertEq(opts[0].voteCount, 1);
        assertEq(opts[1].voteCount, 1);
    }

    // ==================== Close Tests ====================

    function test_closePoll_byCreator_success() public {
        _createDefaultPoll();

        vm.prank(alice);
        poll.closePoll(0);

        (OnChainPoll.Poll memory p,) = poll.getPoll(0);
        assertTrue(p.isClosed);
    }

    function test_closePoll_byNonCreator_reverts() public {
        _createDefaultPoll();

        vm.prank(bob);
        vm.expectRevert("Not poll creator");
        poll.closePoll(0);
    }

    function test_closePoll_alreadyClosed_reverts() public {
        _createDefaultPoll();

        vm.prank(alice);
        poll.closePoll(0);

        vm.prank(alice);
        vm.expectRevert("Already closed");
        poll.closePoll(0);
    }

    // ==================== View Tests ====================

    function test_getPollResults() public {
        _createDefaultPoll();

        vm.prank(bob);
        poll.vote(0, 2);

        vm.prank(charlie);
        poll.vote(0, 2);

        (string[] memory texts, uint32[] memory counts, uint32 total) = poll.getPollResults(0);
        assertEq(texts.length, 3);
        assertEq(texts[0], "Option A");
        assertEq(counts[0], 0);
        assertEq(counts[2], 2);
        assertEq(total, 2);
    }

    // ==================== Fuzz Tests ====================

    function testFuzz_vote_anyValidOption(uint256 optionIndex) public {
        _createDefaultPoll();
        optionIndex = bound(optionIndex, 0, 2);

        vm.prank(bob);
        poll.vote(0, optionIndex);

        assertTrue(poll.hasVoted(0, bob));
    }

    function testFuzz_createPoll_futureTime(uint40 closingTime) public {
        closingTime = uint40(bound(closingTime, block.timestamp + 1, type(uint40).max));

        string[] memory options = new string[](2);
        options[0] = "A";
        options[1] = "B";

        poll.createPoll("Fuzz poll", options, closingTime);
        assertEq(poll.pollCount(), 1);
    }

    // ==================== Event Tests ====================

    function test_emits_PollCreated() public {
        string[] memory options = new string[](2);
        options[0] = "A";
        options[1] = "B";

        vm.prank(alice);
        vm.expectEmit(true, true, false, true);
        emit OnChainPoll.PollCreated(0, alice, "Test?", options, uint40(block.timestamp + 1 hours));
        poll.createPoll("Test?", options, uint40(block.timestamp + 1 hours));
    }

    function test_emits_VoteCast() public {
        _createDefaultPoll();

        vm.prank(bob);
        vm.expectEmit(true, true, false, true);
        emit OnChainPoll.VoteCast(0, bob, 1);
        poll.vote(0, 1);
    }

    function test_emits_PollClosed() public {
        _createDefaultPoll();

        vm.prank(alice);
        vm.expectEmit(true, false, false, true);
        emit OnChainPoll.PollClosed(0, 0);
        poll.closePoll(0);
    }
}
