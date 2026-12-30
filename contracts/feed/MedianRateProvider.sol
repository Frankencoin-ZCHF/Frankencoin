// SPDX-License-Identifier: MIT

pragma solidity ^0.8.0;

import "./ITimestampedRateProvider.sol";

/**
 * @title MedianRateProvider
 * @notice A "two out of three" oracle that quotes the median of the rates provided by three independent sources.
 *
 * As long as two of the three sources are correct, the median is always between their two rates, regardless of what the
 * third one reports. Conversely, the median can be wrong as soon as two sources are wrong or outdated.
 *
 * This contract has no owner and its sources cannot be changed. It cannot verify that the sources are independent of each
 * other and that they all quote the same pair. Both should be checked before relying on it.
 *
 * Outdated rates are not rejected. Users that depend on a recent rate should check lastUpdated.
 */
contract MedianRateProvider is ITimestampedRateProvider {

    ITimestampedRateProvider public immutable SOURCE_A;
    ITimestampedRateProvider public immutable SOURCE_B;
    ITimestampedRateProvider public immutable SOURCE_C;

    error DuplicateSource();

    constructor(ITimestampedRateProvider a, ITimestampedRateProvider b, ITimestampedRateProvider c) {
        if (a == b || b == c || a == c) revert DuplicateSource();
        SOURCE_A = a;
        SOURCE_B = b;
        SOURCE_C = c;
        // ensure that all sources work
        getRate();
        lastUpdated();
    }

    /// @notice The median of the three rates, with 18 decimals.
    function getRate() public view override returns (uint256) {
        return _median(SOURCE_A.getRate(), SOURCE_B.getRate(), SOURCE_C.getRate());
    }

    /// @notice The median of the three timestamps, i.e. at least two sources have been updated at this time or later.
    function lastUpdated() public view override returns (uint64) {
        return uint64(_median(SOURCE_A.lastUpdated(), SOURCE_B.lastUpdated(), SOURCE_C.lastUpdated()));
    }

    function _median(uint256 a, uint256 b, uint256 c) internal pure returns (uint256) {
        if (a > b) (a, b) = (b, a);
        // now a <= b, so the median is c limited to the range from a to b
        if (c < a) return a;
        return c > b ? b : c;
    }
}
