// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IFlarePriceOracle {
    function getUsdPrice(bytes32 symbol) external view returns (uint256 price, uint8 decimals, uint256 updatedAt);
}
