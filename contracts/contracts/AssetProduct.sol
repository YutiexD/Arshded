// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./interfaces/IFlarePriceOracle.sol";
import "./interfaces/ITrustedEventConnector.sol";

contract AssetProduct {
    struct Allocation {
        bytes32 symbol;
        uint16 bps;
    }

    struct Rule {
        bytes32 kind;
        uint256 threshold;
        bytes32 action;
    }

    address public immutable creator;
    string public name;
    string public ticker;
    string public metadataCid;
    uint256 public version;
    IFlarePriceOracle public priceOracle;
    ITrustedEventConnector public eventConnector;

    Allocation[] private allocations;
    Rule[] private rules;

    event MetadataUpdated(string metadataCid, uint256 version);
    event TrustedEventExecuted(bytes32 indexed eventId, bytes32 action);
    event RebalanceRequested(bytes32 reason);

    modifier onlyCreator() {
        require(msg.sender == creator, "ONLY_CREATOR");
        _;
    }

    constructor(
        address creator_,
        string memory name_,
        string memory ticker_,
        string memory metadataCid_,
        Allocation[] memory allocations_,
        Rule[] memory rules_,
        address priceOracle_,
        address eventConnector_
    ) {
        require(_totalBps(allocations_) == 10_000, "ALLOCATIONS_MUST_TOTAL_100");
        creator = creator_;
        name = name_;
        ticker = ticker_;
        metadataCid = metadataCid_;
        priceOracle = IFlarePriceOracle(priceOracle_);
        eventConnector = ITrustedEventConnector(eventConnector_);

        for (uint256 i = 0; i < allocations_.length; i++) {
            allocations.push(allocations_[i]);
        }

        for (uint256 i = 0; i < rules_.length; i++) {
            rules.push(rules_[i]);
        }
    }

    function updateMetadata(string calldata nextMetadataCid) external onlyCreator {
        metadataCid = nextMetadataCid;
        version += 1;
        emit MetadataUpdated(nextMetadataCid, version);
    }

    function requestRebalance(bytes32 reason) external onlyCreator {
        emit RebalanceRequested(reason);
    }

    function executeTrustedEvent(bytes32 eventId, bytes32 payloadHash, bytes32 action) external onlyCreator {
        require(eventConnector.verifyEvent(eventId, payloadHash), "UNVERIFIED_EVENT");
        emit TrustedEventExecuted(eventId, action);
    }

    function getAllocations() external view returns (Allocation[] memory) {
        return allocations;
    }

    function getRules() external view returns (Rule[] memory) {
        return rules;
    }

    function portfolioUnitValue() external view returns (uint256 value) {
        for (uint256 i = 0; i < allocations.length; i++) {
            (uint256 price,,) = priceOracle.getUsdPrice(allocations[i].symbol);
            value += (price * allocations[i].bps) / 10_000;
        }
    }

    function _totalBps(Allocation[] memory allocations_) private pure returns (uint256 total) {
        for (uint256 i = 0; i < allocations_.length; i++) {
            total += allocations_[i].bps;
        }
    }
}
