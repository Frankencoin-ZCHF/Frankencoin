// SPDX-License-Identifier: MIT

pragma solidity ^0.8.0;

import "./ITimestampedRateProvider.sol";
import "../utils/Ownable.sol";

/**
 * @title FrankencoinRateProvider
 * @notice Quotes the ZCHF/CHF rate, i.e. the value of one ZCHF in CHF, with 18 decimals. A rate of 0.998 * 10^18 means
 * that one Frankencoin is worth 0.998 Swiss francs.
 *
 * The rate is reported by the owner of this contract, the market maker. Users must trust the owner to report correct
 * rates in a timely manner. The contract neither limits how far the rate can move nor rejects outdated rates. Users that
 * depend on a recent rate should check lastUpdated.
 *
 * The owner can appoint a confirmer, who can confirm that the current rate is still valid, but cannot change it.
 *
 * The Frankencoin system does not rely on any oracles. This contract is intended to be used by external parties that
 * choose to rely on the market maker's reporting. The Frankencoin system itself does not depend on this contract.
 */
contract FrankencoinRateProvider is ITimestampedRateProvider, Ownable {

    uint192 private rate;

    /// @notice The timestamp of the most recent report.
    uint64 public override lastUpdated;

    /// @notice The address that is allowed to confirm the current rate, zero if there is none.
    address public confirmer;

    event RateReported(uint256 rate);
    event ConfirmerChanged(address indexed previousConfirmer, address indexed newConfirmer);

    error InvalidRate(uint256 rate);
    error Unauthorized();

    /**
     * @notice Creates the rate provider with an initial rate of 1.00.
     * @param marketMaker The initial owner, who is allowed to report rates
     */
    constructor(address marketMaker) {
        _setOwner(marketMaker);
        _setRate(1 ether);
    }

    /// @notice The most recently reported value of one ZCHF in CHF, with 18 decimals.
    function getRate() external view override returns (uint256) {
        return rate;
    }

    /**
     * @notice Reports a new rate. Can also be used to confirm an unchanged rate, thereby refreshing lastUpdated.
     * @param newRate The value of one ZCHF in CHF, with 18 decimals
     */
    function reportRate(uint256 newRate) external onlyOwner {
        _setRate(newRate);
    }

    /// @notice Appoints a new confirmer, replacing the previous one. Set to zero to remove the confirmer.
    function setConfirmer(address newConfirmer) external onlyOwner {
        emit ConfirmerChanged(confirmer, newConfirmer);
        confirmer = newConfirmer;
    }

    /// @notice Confirms that the current rate is still valid, thereby refreshing lastUpdated without changing the rate.
    function heartbeat() external {
        if (msg.sender != confirmer) revert Unauthorized();
        _setRate(rate);
    }

    function _setRate(uint256 newRate) internal {
        if (newRate == 0 || newRate > type(uint192).max) revert InvalidRate(newRate);
        rate = uint192(newRate);
        lastUpdated = uint64(block.timestamp);
        emit RateReported(newRate);
    }
}
