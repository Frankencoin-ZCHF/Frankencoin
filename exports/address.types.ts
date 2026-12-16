import {
  arbitrum,
  avalanche,
  base,
  gnosis,
  mainnet,
  optimism,
  polygon,
  sonic,
} from "viem/chains";
import { Address, Chain } from "viem";

// network and chains
export const ChainMain = { mainnet } as const;
export const ChainSide = {
  polygon,
  arbitrum,
  optimism,
  base,
  avalanche,
  gnosis,
  sonic,
} as const;

// chain ids
export type ChainIdMain = typeof mainnet.id;

export type ChainIdSide =
  | typeof polygon.id
  | typeof arbitrum.id
  | typeof optimism.id
  | typeof base.id
  | typeof gnosis.id
  /** @deprecated Avalanche (43114) is retired (CCIP lane removed, no longer indexed). Kept for type conformance; may be removed in a later major release. */
  | typeof avalanche.id
  /** @deprecated Sonic (146) is retired (CCIP lane removed, no longer indexed). Kept for type conformance; may be removed in a later major release. */
  | typeof sonic.id;

export type ChainId = ChainIdMain | ChainIdSide;

// supported chains
export const SupportedChains = { ...ChainMain, ...ChainSide } as const;
export type SupportedChain =
  (typeof SupportedChains)[keyof typeof SupportedChains];

export const SupportedChainsMap: { [K in ChainId]: SupportedChain | Chain } = {
  [mainnet.id]: mainnet,
  [polygon.id]: polygon,
  [arbitrum.id]: arbitrum,
  [optimism.id]: optimism,
  [base.id]: base,
  [gnosis.id]: gnosis,
  [avalanche.id]: avalanche,
  [sonic.id]: sonic,
} as const;

export const SupportedChainIds = Object.values(SupportedChains).map(
  (chain) => chain.id
);

// chain Address
export type ChainAddressMainnet = {
  // identifier
  chainId: typeof mainnet.id;
  chainSelector: string;

  // core
  frankencoin: Address; // ZCHF token
  equity: Address; // FPS token

  // minting hub v1
  mintingHubV1: Address;
  positionFactoryV1: Address;

  // minting hub v2 + utils v2
  savingsV2: Address;
  rollerV2: Address;
  mintingHubV2: Address;
  positionFactoryV2: Address;
  cloneHelper: Address;

  // stablecoin swap bridges
  stablecoinBridgeXCHF: Address;
  xchfToken: Address;
  stablecoinBridgeVCHF: Address;
  vchfToken: Address;
  stablecoinBridgeCHFAU: Address;
  chfauToken: Address;

  // multi chain support
  transferReference: Address; // separate SC for mainnet transfers
  savingsReferral: Address; // detached, implements referral

  // ccip support
  ccipAdmin: Address;
  ccipTokenPool: Address;
  ccipBridgeAccounting: Address;
  ccipGovernanceSender: Address;
  ccipLeadrateSender: Address;
  ccipTokenAdminRegistry: Address;
  ccipRmnProxy: Address;
  ccipRouter: Address;
  linkToken: Address;

  // FCS
  fcs: Address;
  governanceFactory: Address;
  mainnetVotes: Address;
  interestGovernance: Address;
  minterGovernance: Address;
  ccipGovernance: Address;

  // amplifier
  uniswapAmplifier: Address;
  uniswapAmplifierPositionImplementation: Address;

  // utils
  wFPS: Address; // wrapped FPS
  uniswapPoolV3ZCHFUSDT: Address;
  chainlinkOCR2Aggregator: Address;
  transferWithAuthorization: Address;

  // custom
  svZCHF: Address;
};

export type ChainAddressPolygon = {
  // identifier
  chainId: typeof polygon.id;
  chainSelector: string;

  // standard bridges
  bridgePolygonFrankencoin: Address;
  bridgePolygonWfps: Address;

  // ccip cross chain support
  ccipTokenPool: Address;
  ccipAdmin: Address;
  ccipBridgedFrankencoin: Address;
  ccipBridgedGovernance: Address;
  ccipBridgedSavings: Address;
  ccipRouter: Address;

  // FCS
  governanceFactory: Address;
  bridgedVotes: Address;
  ccipGovernance: Address;
  minterGovernance: Address;

  // utils
  transferWithAuthorization: Address;
};

export type ChainAddressArbitrum = {
  // identifier
  chainId: typeof arbitrum.id;
  chainSelector: string;

  // standard bridges
  bridgeArbitrumFrankencoin: Address;

  // ccip cross chain support
  ccipTokenPool: Address;
  ccipAdmin: Address;
  ccipBridgedFrankencoin: Address;
  ccipBridgedGovernance: Address;
  ccipBridgedSavings: Address;
  ccipRouter: Address;

  // FCS
  governanceFactory: Address;
  bridgedVotes: Address;
  ccipGovernance: Address;
  minterGovernance: Address;

  // utils
  transferWithAuthorization: Address;
};

export type ChainAddressOptimism = {
  // identifier
  chainId: typeof optimism.id;
  chainSelector: string;

  // standard bridges
  bridgeOptimismFrankencoin: Address;

  // ccip cross chain support
  ccipTokenPool: Address;
  ccipAdmin: Address;
  ccipBridgedFrankencoin: Address;
  ccipBridgedGovernance: Address;
  ccipBridgedSavings: Address;
  ccipRouter: Address;

  // FCS
  governanceFactory: Address;
  bridgedVotes: Address;
  ccipGovernance: Address;
  minterGovernance: Address;

  // amplifier
  uniswapAmplifier: Address;
  uniswapAmplifierPositionImplementation: Address;

  // utils
  CCIPWrapper: Address;
  svZCHF: Address;
  transferWithAuthorization: Address;
};

export type ChainAddressBase = {
  // identifier
  chainId: typeof base.id;
  chainSelector: string;

  // ccip cross chain support
  ccipTokenPool: Address;
  ccipAdmin: Address;
  ccipBridgedFrankencoin: Address;
  ccipBridgedGovernance: Address;
  ccipBridgedSavings: Address;
  ccipRouter: Address;

  // FCS
  governanceFactory: Address;
  bridgedVotes: Address;
  ccipGovernance: Address;
  minterGovernance: Address;

  // stablecoin swap bridges
  stablecoinBridgeVCHF: Address;
  vchfToken: Address;

  // utils
  svZCHF: Address;
  transferWithAuthorization: Address;
};

export type ChainAddressGnosis = {
  // identifier
  chainId: typeof gnosis.id;
  chainSelector: string;

  // ccip cross chain support
  ccipTokenPool: Address;
  ccipAdmin: Address;
  ccipBridgedFrankencoin: Address;
  ccipBridgedGovernance: Address;
  ccipBridgedSavings: Address;
  ccipRouter: Address;

  // FCS
  governanceFactory: Address;
  bridgedVotes: Address;
  ccipGovernance: Address;
  minterGovernance: Address;

  // utils
  svZCHF: Address;
  transferWithAuthorization: Address;
};

/** @deprecated Avalanche (43114) is retired (CCIP lane removed, no longer indexed). Kept for type conformance; may be removed in a later major release. */
export type ChainAddressAvalanche = {
  // identifier
  chainId: typeof avalanche.id;
  chainSelector: string;

  // ccip cross chain support
  ccipTokenPool: Address;
  ccipAdmin: Address;
  ccipBridgedFrankencoin: Address;
  ccipBridgedGovernance: Address;
  ccipBridgedSavings: Address;
  ccipRouter: Address;

  // FCS
  governanceFactory: Address;
  bridgedVotes: Address;
  ccipGovernance: Address;
  minterGovernance: Address;

  // utils
  transferWithAuthorization: Address;
};

/** @deprecated Sonic (146) is retired (CCIP lane removed, no longer indexed). Kept for type conformance; may be removed in a later major release. */
export type ChainAddressSonic = {
  // identifier
  chainId: typeof sonic.id;
  chainSelector: string;

  // ccip cross chain support
  ccipTokenPool: Address;
  ccipAdmin: Address;
  ccipBridgedFrankencoin: Address;
  ccipBridgedGovernance: Address;
  ccipBridgedSavings: Address;
  ccipRouter: Address;

  // FCS
  governanceFactory: Address;
  bridgedVotes: Address;
  ccipGovernance: Address;
  minterGovernance: Address;

  // utils
  transferWithAuthorization: Address;
};

export type ChainAddressMap = {
  [mainnet.id]: ChainAddressMainnet;
  [polygon.id]: ChainAddressPolygon;
  [arbitrum.id]: ChainAddressArbitrum;
  [optimism.id]: ChainAddressOptimism;
  [base.id]: ChainAddressBase;
  [gnosis.id]: ChainAddressGnosis;
  /** @deprecated Avalanche (43114) is retired (CCIP lane removed, no longer indexed). */
  [avalanche.id]: ChainAddressAvalanche;
  /** @deprecated Sonic (146) is retired (CCIP lane removed, no longer indexed). */
  [sonic.id]: ChainAddressSonic;
};
