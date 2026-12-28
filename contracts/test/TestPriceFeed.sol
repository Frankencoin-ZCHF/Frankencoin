// SPDX-License-Identifier: MIT

pragma solidity ^0.8.0;

/// @notice Mimics the parts of a Chainlink price feed that are needed for testing.
contract TestPriceFeed {

    string public description;
    uint8 public decimals;

    int256 private price;
    uint256 private updatedAt;

    constructor(string memory description_, uint8 decimals_, int256 price_) {
        description = description_;
        decimals = decimals_;
        setPrice(price_);
    }

    function setPrice(int256 price_) public {
        price = price_;
        updatedAt = block.timestamp;
    }

    function latestRoundData() external view returns (uint80, int256, uint256, uint256, uint80) {
        return (1, price, updatedAt, updatedAt, 1);
    }
}
