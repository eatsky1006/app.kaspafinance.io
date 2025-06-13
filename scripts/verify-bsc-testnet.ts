import { run } from 'hardhat'
import 'dotenv/config'

async function main() {
    if (!process.env.PRIVATE_KEY) {
        throw new Error('Please set your PRIVATE_KEY in the .env file')
    }

    if (!process.env.BSCSCAN_API_KEY) {
        throw new Error('Please set your BSCSCAN_API_KEY in the .env file')
    }

    console.log('Starting contract verification...')

    // WETH9 verification
    console.log('Verifying WETH9...')
    try {
        await run('verify:verify', {
            address: '0x11c5232088c359397AbE7fb09D71B823B9F68a10',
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
            address: '0x9eC395E5D3fEEbc174531fE0ff1fe81d625CfaDC',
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
            address: '0xf0731E53f26229D0520c1B4260f9bae7a6A7CF81',
            constructorArguments: [
                '0x11c5232088c359397AbE7fb09D71B823B9F68a10', // WETH address
                '0x424E420000000000000000000000000000000000000000000000000000000000' // BNB bytes32
            ],
            libraries: {
                NFTDescriptor: '0x9eC395E5D3fEEbc174531fE0ff1fe81d625CfaDC'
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
            address: '0x1C04f2A598A6d02F4E0a6F709b3bDa8fEFd6e5d7',
            constructorArguments: [
                '0x8D47ab5aC84b2ADc2214b34394fCe71a958BE364', // Factory address
                '0x11c5232088c359397AbE7fb09D71B823B9F68a10', // WETH address
                '0xf0731E53f26229D0520c1B4260f9bae7a6A7CF81'  // Descriptor address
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
            address: '0x91ac0F18971091b0bbB94f213ebc6BD25ff77FB2',
            constructorArguments: [
                '0x8D47ab5aC84b2ADc2214b34394fCe71a958BE364', // Factory address
                '0x11c5232088c359397AbE7fb09D71B823B9F68a10'  // WETH address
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