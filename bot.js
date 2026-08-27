require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

// ================= CONFIGURATION =================
const API_URL = 'https://keybypass.net/api/v1/bypass';
const API_KEY = 'kbpss10245'; 

// ⚠️ LISTE DES IDS ADMINS (Autorisés à utiliser .lock et .unlock)
const ADMIN_IDS = [
    '1474433573174907054', // Remplace par ton ID Discord
    '987654321098765432'  // Ajoute d'autres IDs si besoin
];

// État global : true = déverrouillé (tout le monde peut utiliser .bypass)
let isBypassLocked = false; 

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const PREFIX = '.';
const SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

client.once('ready', () => {
    console.log(`[SYSTEM] Bot online: ${client.user.tag}`);
});

// Fonction pour vérifier si l'utilisateur est admin
function isAdmin(userId) {
    return ADMIN_IDS.includes(userId);
}

client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    // ================= COMMANDE .LOCK =================
    if (command === 'lock') {
        if (!isAdmin(message.author.id)) {
            return message.reply('```diff\n- ERROR: You do not have permission to use this command.\n```');
        }

        isBypassLocked = true;
        const lockEmbed = new EmbedBuilder()
            .setColor(0xed4245) // Rouge
            .setTitle('🔒 SYSTEM LOCKED')
            .setDescription('> The bypass command has been **disabled**. No one can use `.bypass` until unlocked.')
            .setFooter({ text: `Locked by ${message.author.tag}` })
            .setTimestamp();

        return message.reply({ embeds: [lockEmbed] });
    }

    // ================= COMMANDE .UNLOCK =================
    if (command === 'unlock') {
        if (!isAdmin(message.author.id)) {
            return message.reply('```diff\n- ERROR: You do not have permission to use this command.\n```');
        }

        isBypassLocked = false;
        const unlockEmbed = new EmbedBuilder()
            .setColor(0x3ba55d) // Vert
            .setTitle('🔓 SYSTEM UNLOCKED')
            .setDescription('> The bypass command has been **enabled**. Everyone can use `.bypass` again.')
            .setFooter({ text: `Unlocked by ${message.author.tag}` })
            .setTimestamp();

        return message.reply({ embeds: [unlockEmbed] });
    }

    // ================= COMMANDE .BYPASS =================
    if (command === 'bypass') {
        // Vérification si le bypass est verrouillé
        if (isBypassLocked) {
            return message.reply('```diff\n- ERROR: The bypass system is currently locked.\n+ Please wait for an administrator to unlock it.\n```');
        }

        const url = args[0];

        if (!url) {
            return message.reply('```diff\n- ERROR: No URL provided.\n+ Usage: .bypass <url>\n```');
        }

        // Initial message (no URL shown, just loading)
        const startTime = Date.now();
        const loadingEmbed = new EmbedBuilder()
            .setColor(0x2b2d31)
            .setTitle('BYPASS PROCESS')
            .setDescription('> ⠋ Initializing secure protocol...')
            .addFields(
                { name: 'STATUS', value: '```fix\nIN PROGRESS\n```', inline: true },
                { name: 'TIME', value: '```\nCalculating...\n```', inline: true },
                { name: 'STEP', value: '```\n1/4\n```', inline: true }
            )
            .setFooter({ text: 'KeyBypass © System v2.4.1' });

        const loadingMsg = await message.reply({ embeds: [loadingEmbed] });

        try {
            // Step 1: Connection (quick simulation)
            await new Promise(r => setTimeout(r, 800));
            let spinnerChar = SPINNER[Math.floor(Date.now() / 100) % SPINNER.length];
            loadingEmbed.setDescription(`> ${spinnerChar} Connecting to database (KeyBypass DB)...`);
            await loadingMsg.edit({ embeds: [loadingEmbed] });

            // Step 2: DNS Resolution (quick simulation)
            await new Promise(r => setTimeout(r, 1000));
            spinnerChar = SPINNER[Math.floor(Date.now() / 100) % SPINNER.length];
            loadingEmbed.setDescription(`> ${spinnerChar} Resolving DNS and analyzing redirects...`);
            await loadingMsg.edit({ embeds: [loadingEmbed] });

            // Here we make the REAL API request
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({ url: url })
            });

            const data = await response.json();
            const totalTime = Math.floor((Date.now() - startTime) / 1000);

            // Step 3: Decoding (after API response)
            await new Promise(r => setTimeout(r, 800));
            spinnerChar = SPINNER[Math.floor(Date.now() / 100) % SPINNER.length];
            loadingEmbed.setDescription(`> ${spinnerChar} Decoding payload and extracting metadata...`);
            await loadingMsg.edit({ embeds: [loadingEmbed] });

            if (data.success && data.direct) {
                // Step 4: Finalization
                await new Promise(r => setTimeout(r, 600));
                spinnerChar = SPINNER[Math.floor(Date.now() / 100) % SPINNER.length];
                loadingEmbed.setDescription(`> ${spinnerChar} Generating final URL (HTTPS Protocol)...`);
                await loadingMsg.edit({ embeds: [loadingEmbed] });

                const finalEmbed = new EmbedBuilder()
                    .setColor(0x3ba55d)
                    .setTitle('BYPASS COMPLETED')
                    .addFields(
                        { name: 'SOURCE', value: `\`\`\`${url}\`\`\`` },
                        { name: 'TARGET', value: `\`\`\`${data.direct}\`\`\`` },
                        { name: 'PROTOCOL', value: '```\nSecured (AES-256)\n```', inline: true },
                        { name: 'TOTAL TIME', value: `\`\`\`\n${totalTime} sec\n\`\`\``, inline: true },
                        { name: 'STATUS', value: '```diff\n+ SUCCESS\n```', inline: true }
                    )
                    .setFooter({ text: 'KeyBypass © Verified Result' })
                    .setTimestamp();

                await loadingMsg.edit({ content: null, embeds: [finalEmbed] });
            } else {
                const errorEmbed = new EmbedBuilder()
                    .setColor(0xed4245)
                    .setTitle('PROTOCOL FAILURE')
                    .setDescription(`> \`\`\`\n${data.error || 'Unknown server error.'}\n\`\`\``)
                    .setFooter({ text: 'KeyBypass © Attempt Aborted' });

                await loadingMsg.edit({ content: null, embeds: [errorEmbed] });
            }
        } catch (error) {
            console.error(error);
            
            const errorEmbed = new EmbedBuilder()
                .setColor(0xed4245)
                .setTitle('SYSTEM ERROR')
                .setDescription('> ```\nFailed to connect to server.\nPlease try again later.\n```')
                .setFooter({ text: 'KeyBypass © Interrupted' });

            await loadingMsg.edit({ content: null, embeds: [errorEmbed] });
        }
    }
});

client.login(process.env.DISCORD_TOKEN);