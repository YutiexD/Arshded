// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Marketplace {
    struct Listing {
        address product;
        address creator;
        bool active;
    }

    mapping(address => Listing) public listings;
    address[] public listedProducts;

    event Listed(address indexed product, address indexed creator);
    event Unlisted(address indexed product);

    function list(address product) external {
        require(product != address(0), "INVALID_PRODUCT");
        listings[product] = Listing({ product: product, creator: msg.sender, active: true });
        listedProducts.push(product);
        emit Listed(product, msg.sender);
    }

    function unlist(address product) external {
        Listing storage listing = listings[product];
        require(listing.creator == msg.sender, "ONLY_CREATOR");
        listing.active = false;
        emit Unlisted(product);
    }
}
