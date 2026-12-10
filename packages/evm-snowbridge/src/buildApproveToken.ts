import {
  assertEvmAddress,
  assertHasId,
  findAssetInfoOrThrow,
  InvalidCurrencyError
} from '@paraspell/sdk-core'
import { IERC20_ABI } from '@snowbridge/base-types'
import { bridgeInfoFor } from '@snowbridge/registry'
import type { TransactionSerializableEIP1559 } from 'viem'
import { encodeFunctionData } from 'viem'
import { mainnet } from 'viem/chains'

const NATIVE_ETH_ASSET_ID = '0x0000000000000000000000000000000000000000'

export const buildApproveToken = (
  symbol: string,
  amount: bigint
): TransactionSerializableEIP1559 => {
  const asset = findAssetInfoOrThrow('Ethereum', { symbol })
  assertHasId(asset)

  if (asset.assetId.toLowerCase() === NATIVE_ETH_ASSET_ID) {
    throw new InvalidCurrencyError('Native ETH does not require token approval.')
  }

  const {
    environment: { gatewayContract }
  } = bridgeInfoFor('polkadot_mainnet')

  assertEvmAddress(gatewayContract)
  assertEvmAddress(asset.assetId)

  const data = encodeFunctionData({
    abi: IERC20_ABI,
    functionName: 'approve',
    args: [gatewayContract, amount]
  })

  return { type: 'eip1559', chainId: mainnet.id, to: asset.assetId, data, value: 0n }
}
