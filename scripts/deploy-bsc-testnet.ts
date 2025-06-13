require('dotenv').config()
const { ethers } = require('hardhat')
const { keccak256 } = require('@ethersproject/keccak256')

const FACTORY_ADDRESS = '0x8D47ab5aC84b2ADc2214b34394fCe71a958BE364'
const INIT_CODE_HASH = '0xfc0195aaeadd720b52f88b53c0272378fe30a0e86e2b6f2f9ec953b575f5ec5d'

async function main() {
    if (!process.env.PRIVATE_KEY) {
        throw new Error('Please set your PRIVATE_KEY in the .env file')
    }

    const [deployer] = await ethers.getSigners()
    console.log('Deploying contracts with the account:', deployer.address)

    // Deploy WETH9
    const WETH9 = await ethers.getContractFactory('WETH9')
    const weth9 = await WETH9.deploy()
    await weth9.deployed()
    console.log('WETH9 deployed to:', weth9.address)

    // Deploy NFTDescriptor
    const NFTDescriptor = await ethers.getContractFactory('NFTDescriptor')
    const nftDescriptor = await NFTDescriptor.deploy()
    await nftDescriptor.deployed()
    console.log('NFTDescriptor deployed to:', nftDescriptor.address)

    // Deploy NonfungibleTokenPositionDescriptor with library linking
    const NonfungibleTokenPositionDescriptor = await ethers.getContractFactory('NonfungibleTokenPositionDescriptor', {
        libraries: {
            NFTDescriptor: nftDescriptor.address
        }
    })
    const descriptor = await NonfungibleTokenPositionDescriptor.deploy(
        weth9.address,
        // 'BNB' as a bytes32 string
        '0x424E420000000000000000000000000000000000000000000000000000000000'
    )
    await descriptor.deployed()
    console.log('NonfungibleTokenPositionDescriptor deployed to:', descriptor.address)

    // Deploy NonfungiblePositionManager
    const NonfungiblePositionManager = await ethers.getContractFactory('NonfungiblePositionManager')
    const nft = await NonfungiblePositionManager.deploy(
        FACTORY_ADDRESS,
        weth9.address,
        descriptor.address
    )
    await nft.deployed()
    console.log('NonfungiblePositionManager deployed to:', nft.address)

    // Deploy SwapRouter
    const SwapRouter = await ethers.getContractFactory('SwapRouter')
    const router = await SwapRouter.deploy(
        FACTORY_ADDRESS,
        weth9.address
    )
    await router.deployed()
    console.log('SwapRouter deployed to:', router.address)

    console.log('Deployment completed!')
    console.log('Factory Address:', FACTORY_ADDRESS)
    console.log('Init Code Hash:', INIT_CODE_HASH)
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