// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

// A deliberately vulnerable contract used to self-test the action: anyone can take ownership and sweep.
contract Vault {
    address public owner;

    constructor() payable {
        owner = msg.sender;
    }

    // Bug: no access control. Any caller becomes the owner.
    function claimOwnership() external {
        owner = msg.sender;
    }

    function sweep(address payable to) external {
        require(msg.sender == owner, "not owner");
        to.transfer(address(this).balance);
    }

    receive() external payable {}
}

// self-test: trigger the action on this PR
