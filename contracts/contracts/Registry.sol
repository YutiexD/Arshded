// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Registry {
    struct Record {
        address product;
        address creator;
        string ticker;
        string metadataCid;
        uint256 createdAt;
    }

    mapping(address => Record) public records;
    address[] public products;

    event Registered(address indexed product, address indexed creator, string ticker);

    function register(address product, address creator, string calldata ticker, string calldata metadataCid) external {
        require(product != address(0), "INVALID_PRODUCT");
        require(records[product].product == address(0), "ALREADY_REGISTERED");
        records[product] = Record(product, creator, ticker, metadataCid, block.timestamp);
        products.push(product);
        emit Registered(product, creator, ticker);
    }
}
