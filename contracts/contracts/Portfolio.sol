// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Portfolio {
    mapping(address => address[]) private ownedProducts;

    event ProductAdded(address indexed owner, address indexed product);

    function addProduct(address product) external {
        require(product != address(0), "INVALID_PRODUCT");
        ownedProducts[msg.sender].push(product);
        emit ProductAdded(msg.sender, product);
    }

    function productsOf(address owner) external view returns (address[] memory) {
        return ownedProducts[owner];
    }
}
