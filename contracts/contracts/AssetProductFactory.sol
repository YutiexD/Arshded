// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./AssetProduct.sol";
import "./Registry.sol";

contract AssetProductFactory {
    Registry public immutable registry;
    address public priceOracle;
    address public eventConnector;

    event ProductCreated(address indexed product, address indexed creator, string ticker, string metadataCid);

    constructor(address registry_, address priceOracle_, address eventConnector_) {
        registry = Registry(registry_);
        priceOracle = priceOracle_;
        eventConnector = eventConnector_;
    }

    function createProduct(
        string calldata name,
        string calldata ticker,
        string calldata metadataCid,
        AssetProduct.Allocation[] calldata allocations,
        AssetProduct.Rule[] calldata rules
    ) external returns (address product) {
        product = address(new AssetProduct(msg.sender, name, ticker, metadataCid, allocations, rules, priceOracle, eventConnector));
        registry.register(product, msg.sender, ticker, metadataCid);
        emit ProductCreated(product, msg.sender, ticker, metadataCid);
    }
}
