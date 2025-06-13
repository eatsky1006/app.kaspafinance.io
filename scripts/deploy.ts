import { ethers, network } from 'hardhat'
import 'dotenv/config'

// Configuration - Update these values for your deployment
const FACTORY_ADDRESS = process.env.FACTORY_ADDRESS || '0x8D47ab5aC84b2ADc2214b34394fCe71a958BE364'
const INIT_CODE_HASH = process.env.INIT_CODE_HASH || '0xfc0195aaeadd720b52f88b53c0272378fe30a0e86e2b6f2f9ec953b575f5ec5d'
const NATIVE_CURRENCY_SYMBOL = process.env.NATIVE_CURRENCY_SYMBOL || 'BNB'

// Retry configuration
const MAX_RETRIES = 5 // Increased retries
const RETRY_DELAY = 10000 // Increased to 10 seconds

async function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms))
}

async function deployWithRetry(contractFactory: any, ...args: any[]) {
    let lastError
    for (let i = 0; i < MAX_RETRIES; i++) {
        try {
            console.log(`Attempting deployment (attempt ${i + 1}/${MAX_RETRIES})...`)
            const contract = await contractFactory.deploy(...args)
            console.log('Waiting for deployment transaction...')
            await contract.deployed()
            return contract
        } catch (error) {
            console.log(`Deployment attempt ${i + 1} failed:`, error.message)
            lastError = error
            if (i < MAX_RETRIES - 1) {
                console.log(`Retrying in ${RETRY_DELAY/1000} seconds...`)
                await sleep(RETRY_DELAY)
            }
        }
    }
    throw lastError
}

async function main() {
    if (!process.env.PRIVATE_KEY) {
        throw new Error('Please set your PRIVATE_KEY in the .env file')
    }

    const [deployer] = await ethers.getSigners()
    console.log('Deploying contracts with the account:', deployer.address)
    console.log('Network:', network.name)
    console.log('Factory Address:', FACTORY_ADDRESS)
    console.log('Init Code Hash:', INIT_CODE_HASH)

    // Convert native currency symbol to bytes32
    const nativeCurrencyBytes32 = ethers.utils.formatBytes32String(NATIVE_CURRENCY_SYMBOL)

    // Deploy WETH9
    console.log('Deploying WETH9...')
    const WETH9 = await ethers.getContractFactory('WETH9')
    const weth9 = await deployWithRetry(WETH9)
    console.log('WETH9 deployed to:', weth9.address)

    // Deploy NFTDescriptor
    console.log('Deploying NFTDescriptor...')
    const NFTDescriptor = await ethers.getContractFactory('NFTDescriptor')
    const nftDescriptor = await deployWithRetry(NFTDescriptor)
    console.log('NFTDescriptor deployed to:', nftDescriptor.address)

    // Deploy NonfungibleTokenPositionDescriptor with library linking
    console.log('Deploying NonfungibleTokenPositionDescriptor...')
    const NonfungibleTokenPositionDescriptor = await ethers.getContractFactory('NonfungibleTokenPositionDescriptor', {
        libraries: {
            NFTDescriptor: nftDescriptor.address
        }
    })
    const descriptor = await deployWithRetry(NonfungibleTokenPositionDescriptor, weth9.address, nativeCurrencyBytes32)
    console.log('NonfungibleTokenPositionDescriptor deployed to:', descriptor.address)

    // Deploy NonfungiblePositionManager
    console.log('Deploying NonfungiblePositionManager...')
    const NonfungiblePositionManager = await ethers.getContractFactory('NonfungiblePositionManager')
    const nft = await deployWithRetry(NonfungiblePositionManager, FACTORY_ADDRESS, weth9.address, descriptor.address)
    console.log('NonfungiblePositionManager deployed to:', nft.address)

    // Deploy SwapRouter
    console.log('Deploying SwapRouter...')
    const SwapRouter = await ethers.getContractFactory('SwapRouter')
    const router = await deployWithRetry(SwapRouter, FACTORY_ADDRESS, weth9.address)
    console.log('SwapRouter deployed to:', router.address)

    // Save deployment info to a file
    const deploymentInfo = {
        network: network.name,
        factoryAddress: FACTORY_ADDRESS,
        initCodeHash: INIT_CODE_HASH,
        deployedContracts: {
            weth9: weth9.address,
            nftDescriptor: nftDescriptor.address,
            nonfungibleTokenPositionDescriptor: descriptor.address,
            nonfungiblePositionManager: nft.address,
            swapRouter: router.address
        }
    }

    const fs = require('fs')
    const deploymentPath = `deployments/${network.name}.json`
    fs.mkdirSync('deployments', { recursive: true })
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2))

    console.log('\nDeployment completed!')
    console.log('Deployment info saved to:', deploymentPath)
    console.log('\nDeployed Contract Addresses:')
    console.log('WETH9:', weth9.address)
    console.log('NFTDescriptor:', nftDescriptor.address)
    console.log('NonfungibleTokenPositionDescriptor:', descriptor.address)
    console.log('NonfungiblePositionManager:', nft.address)
    console.log('SwapRouter:', router.address)
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    }) 