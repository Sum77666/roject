const express = require('express');
const mineflayer = require('mineflayer');
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder');

// --- THE WEB SERVER LOOPHOLE ---
const app = express();
app.get('/', (req, res) => res.send('Bot is alive and awake!'));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Web server running on port ${port}`));

// Update these with your server details
const SERVER_IP = 'hehehhee13.play.hosting'; 
const SERVER_PORT = 25565;
const BOT_NAME = 'steviee';
const SERVER_VERSION = '1.21.10'; 

function startBot() {
    console.log('[System] Connecting to Minecraft server...');
    
    const bot = mineflayer.createBot({
        host: SERVER_IP,
        port: SERVER_PORT,
        username: BOT_NAME,
        version: SERVER_VERSION
    });

    bot.loadPlugin(pathfinder);
    let armSwingInterval; 

    bot.once('spawn', () => {
        console.log('WanderBot has spawned! Beginning patrol...');
        
        const defaultMove = new Movements(bot);
        defaultMove.canDig = false; 
        defaultMove.allow1by1towers = false;
        bot.pathfinder.setMovements(defaultMove);

        wanderAround();

        armSwingInterval = setInterval(() => {
            if (bot.entity) bot.swingArm('right');
        }, 4000);
    });

    function wanderAround() {
        if (!bot.entity) return; 

        const randomX = bot.entity.position.x + (Math.random() * 20 - 10);
        const randomZ = bot.entity.position.z + (Math.random() * 20 - 10);

        bot.pathfinder.setGoal(new goals.GoalXZ(randomX, randomZ));

        const nextMoveTime = Math.floor(Math.random() * (45000 - 15000 + 1) + 15000);
        setTimeout(wanderAround, nextMoveTime);
    }

    bot.on('entitySleep', (entity) => {
        if (entity.type === 'player') {
            console.log(`[Alert] Detected ${entity.username} sleeping! Logging off...`);
            bot.quit(); 
        }
    });

    bot.on('chat', (username, message) => {
        if (username === bot.username) return;
        const msg = message.toLowerCase();
        if (msg.includes('is sleeping') || msg.includes('went to bed') || msg.includes('sleeping players')) {
            console.log(`[Alert] Saw sleep message from ${username}. Logging off...`);
            bot.quit();
        }
    });

    bot.on('end', () => {
        console.log('[System] Bot disconnected. Waiting 60 seconds before rejoining...');
        clearInterval(armSwingInterval); 
        setTimeout(startBot, 60000); 
    });

    bot.on('error', (err) => console.log('Bot Error:', err));
    bot.on('kicked', (reason) => console.log('Bot Kicked:', reason));
}

startBot();