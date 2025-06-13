import { run, network, ethers } from 'hardhat'
import 'dotenv/config'
import * as fs from 'fs'

async function main() {
    if (!process.env.PRIVATE_KEY) {
        throw new Error('Please set your PRIVATE_KEY in the .env file')
    }

    // Load deployment info
    const deploymentPath = `deployments/${network.name}.json`
    if (!fs.existsSync(deploymentPath)) {
        throw new Error(`Deployment info not found at ${deploymentPath}`)
    }

    const deploymentInfo = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'))
    const { deployedContracts } = deploymentInfo

    console.log('Starting contract verification...')
    console.log('Network:', network.name)

    // WETH9 verification
    console.log('Verifying WETH9...')
    try {
        await run('verify:verify', {
            address: deployedContracts.weth9,
            constructorArguments: [],
        })
        console.log('WETH9 verified successfully')
    } catch (error) {
        console.log('WETH9 verification failed:', error.message)
    }

    // NFTDescriptor verification
    console.log('Verifying NFTDescriptor...')
    try {
        await run('verify:verify', {
            address: deployedContracts.nftDescriptor,
            constructorArguments: [],
        })
        console.log('NFTDescriptor verified successfully')
    } catch (error) {
        console.log('NFTDescriptor verification failed:', error.message)
    }

    // NonfungibleTokenPositionDescriptor verification
    console.log('Verifying NonfungibleTokenPositionDescriptor...')
    try {
        await run('verify:verify', {
            address: deployedContracts.nonfungibleTokenPositionDescriptor,
            constructorArguments: [
                deployedContracts.weth9,
                ethers.utils.formatBytes32String(process.env.NATIVE_CURRENCY_SYMBOL || 'BNB')
            ],
            libraries: {
                NFTDescriptor: deployedContracts.nftDescriptor
            }
        })
        console.log('NonfungibleTokenPositionDescriptor verified successfully')
    } catch (error) {
        console.log('NonfungibleTokenPositionDescriptor verification failed:', error.message)
    }

    // NonfungiblePositionManager verification
    console.log('Verifying NonfungiblePositionManager...')
    try {
        await run('verify:verify', {
            address: deployedContracts.nonfungiblePositionManager,
            constructorArguments: [
                deploymentInfo.factoryAddress,
                deployedContracts.weth9,
                deployedContracts.nonfungibleTokenPositionDescriptor
            ]
        })
        console.log('NonfungiblePositionManager verified successfully')
    } catch (error) {
        console.log('NonfungiblePositionManager verification failed:', error.message)
    }

    // SwapRouter verification
    console.log('Verifying SwapRouter...')
    try {
        await run('verify:verify', {
            address: deployedContracts.swapRouter,
            constructorArguments: [
                deploymentInfo.factoryAddress,
                deployedContracts.weth9
            ]
        })
        console.log('SwapRouter verified successfully')
    } catch (error) {
        console.log('SwapRouter verification failed:', error.message)
    }

    console.log('Verification process completed!')
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    }) 