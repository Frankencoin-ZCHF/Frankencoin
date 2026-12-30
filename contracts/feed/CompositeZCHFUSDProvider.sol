// SPDX-License-Identifier: MIT

pragma solidity ^0.8.0;

import {AggregatorV3Interface} from "@chainlink/contracts-ccip/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";
import "./ITimestampedRateProvider.sol";

/**
 * @title CompositeZCHFUSDProvider
 * @notice Quotes the ZCHF/USD rate, i.e. the value of one ZCHF in USD, with 18 decimals. It is calculated by multiplying
 * a ZCHF/CHF rate with the CHF/USD rate of a Chainlink price feed. The ZCHF/CHF rate can come from a single
 * FrankencoinRateProvider or from a MedianRateProvider that combines three of them.
 *
 * This contract has no owner and its two sources cannot be changed. It is as trustworthy as these sources.
 *
 * Outdated rates are not rejected. Users that depend on a recent rate should check lastUpdated. When doing so, note that
 * Chainlink's CHF/USD feeds can go without an update for a day (their heartbeat) as long as the price does not move much.
 */
contract CompositeZCHFUSDProvider is IRateProvider {

    /// @notice The source of the ZCHF/CHF rate.
    ITimestampedRateProvider public immutable ZCHF_CHF;

    /// @notice The source of the CHF/USD rate.
    AggregatorV3Interface public immutable CHF_USD;

    uint256 private immutable CHF_USD_UNIT;

    error UnexpectedFeed(string description);
    error InvalidPrice(int256 price);

    /**
     * @param zchfChf The provider of the ZCHF/CHF rate
     * @param chfUsd The proxy address of the Chainlink CHF/USD price feed on the current chain
     */
    constructor(ITimestampedRateProvider zchfChf, AggregatorV3Interface chfUsd) {
        string memory description = chfUsd.description();
        if (keccak256(bytes(description)) != keccak256("CHF / USD")) revert UnexpectedFeed(description);
        ZCHF_CHF = zchfChf;
        CHF_USD = chfUsd;
        CHF_USD_UNIT = 10 ** chfUsd.decimals();
        getRate(); // ensure that both sources work
    }

    /// @notice The value of one ZCHF in USD, with 18 decimals, rounded down.
    function getRate() public view override returns (uint256) {
        (, int256 price, , , ) = CHF_USD.latestRoundData();
        if (price <= 0) revert InvalidPrice(price);
        return ZCHF_CHF.getRate() * uint256(price) / CHF_USD_UNIT;
    }

    /// @notice The timestamp of the last update of the source that has not been updated for longer.
    function lastUpdated() external view returns (uint256) {
        (, , , uint256 chfUsdUpdated, ) = CHF_USD.latestRoundData();
        uint256 zchfChfUpdated = ZCHF_CHF.lastUpdated();
        return chfUsdUpdated < zchfChfUpdated ? chfUsdUpdated : zchfChfUpdated;
    }
}
