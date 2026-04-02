// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {Script, console} from "forge-std/Script.sol";
import {OnChainPoll} from "../src/OnChainPoll.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        OnChainPoll poll = new OnChainPoll();
        console.log("OnChainPoll deployed at:", address(poll));

        vm.stopBroadcast();
    }
}
