import { ethers, network } from 'hardhat'
import 'dotenv/config'

// Configuration - Update these values for your deployment
const FACTORY_ADDRESS = process.env.FACTORY_ADDRESS || '0x8D47ab5aC84b2ADc2214b34394fCe71a958BE364'
const WETH9_ADDRESS = process.env.WETH9_ADDRESS || '0x349539963435bFBfC5B5BF769Bf3Fc4EC72bd854' // This should be set in .env

// Retry configuration
const MAX_RETRIES = 5
const RETRY_DELAY = 10000 // 10 seconds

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

    if (!WETH9_ADDRESS) {
        throw new Error('Please set WETH9_ADDRESS in the .env file')
    }

    const [deployer] = await ethers.getSigners()
    console.log('Deploying contracts with the account:', deployer.address)
    console.log('Network:', network.name)
    console.log('Factory Address:', FACTORY_ADDRESS)
    console.log('WETH9 Address:', WETH9_ADDRESS)

    // Deploy QuoterV2
    console.log('Deploying QuoterV2...')
    const QuoterV2 = await ethers.getContractFactory('contracts/Quoterv2.sol:QuoterV2')
    const quoter = await deployWithRetry(QuoterV2, FACTORY_ADDRESS, WETH9_ADDRESS)
    console.log('QuoterV2 deployed to:', quoter.address)

    // Save deployment info to a file
    const deploymentInfo = {
        network: network.name,
        factoryAddress: FACTORY_ADDRESS,
        weth9Address: WETH9_ADDRESS,
        deployedContracts: {
            quoterV2: quoter.address
        }
    }

    const fs = require('fs')
    const deploymentPath = `deployments/${network.name}-quoter.json`
    fs.mkdirSync('deployments', { recursive: true })
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2))

    console.log('\nDeployment completed!')
    console.log('Deployment info saved to:', deploymentPath)
    console.log('\nDeployed Contract Addresses:')
    console.log('QuoterV2:', quoter.address)
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    }) 