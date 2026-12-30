// SPDX-License-Identifier: MIT

pragma solidity ^0.8.0;

import "./IRateProvider.sol";

/// @notice A rate provider that also tells how recent its rate is.
interface ITimestampedRateProvider is IRateProvider {

    /// @notice The timestamp of when the current rate was last reported or confirmed.
    function lastUpdated() external view returns (uint64);
}
