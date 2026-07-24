// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface ITrustedEventConnector {
    function verifyEvent(bytes32 eventId, bytes32 payloadHash) external view returns (bool);
}
