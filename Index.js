//import modules
const { makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')
const pino = require('pino')
const chalk = require('chalk')
const readline = require('readline')
const { resolve } = require('path')

//Metode Pairing
//True - Pairing Code || False - QR Code
const pairingCode = true

//Prompt Input Terminal
async function question(prompt) {
    process.stdout.write(prompt)
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    })

    return new Promise((resolve) => {
        rl.question('', (answer) => {
            rl.close()
            resolve(answer)
        })
    })
}

// koneksi ke whatsapp
async function connectToWhatsApp() {
    console.log(chalk.green('Connecting to WhatsApp...'))

    // menyimpan sesi login
    const { state, saveCreds } = await useMultiFileAuthState('./Akasei')

    // membuat koneksi whatsapp
    const Akasei = makeWASocket({
        logger: pino({ level: 'silent' }),
        printQRInTerminal: !pairingCode,
        auth: state,
        browser: ['Ubuntu', 'Chrome', '20.0.04'],
        version: [2, 2310, 3]
    })

    // meyimpan sesi login
    Akasei.ev.on('creds.update', saveCreds)

    //Metode Pairing Code
    if (pairingCode && !Akasei.authState.creds.registered) {
        console.log(chalk.green('Masukkan Nomor Dengan Awal 62.'))
        const phoneNumber = await question('> ')
        const code = await Akasei.requestPairingCode(phoneNumber.trim())
        console.log(chalk.green('Masukkan Kode Pairing:'))
    }

    // menampilkan pesan saat berhasil terkoneksi
    Akasei.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update
        if (connection === 'open') {
            console.log(chalk.green('Connected to WhatsApp!'))
        } else if (connection === 'close') {
            console.log(chalk.red('Connection closed. Reconnecting...'))
            connectToWhatsApp()
        }
    })
}

// Jalankan koneksi whatsapp
connectToWhatsApp()


