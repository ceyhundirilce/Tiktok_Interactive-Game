const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { WebcastPushConnection } = require('tiktok-live-connector');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// TikTok kullanıcı adını buraya yaz (Canlı yayındayken)
let tiktokUsername = "tiktok_user_id"; 

app.use(express.static(__dirname));

let tiktokLiveConnection = new WebcastPushConnection(tiktokUsername);

tiktokLiveConnection.connect().then(state => {
    console.log(`TikTok Canlı Yayınına Bağlanıldı: ${state.roomId}`);
}).catch(err => {
    console.error('Bağlantı Hatası:', err);
});

// Bağlantı koptuğunda otomatik yeniden bağlanma
tiktokLiveConnection.on('disconnected', () => {
    console.log('Bağlantı koptu, 5 saniye içinde tekrar deneniyor...');
    setTimeout(() => {
        tiktokLiveConnection.connect();
    }, 5000);
});


// Yeni biri yayına katıldığında tetiklenir
tiktokLiveConnection.on('member', data => {
    // Kullanıcı adını al ve frontend'e gönder
    io.emit('new_member', { 
        nickname: data.nickname, 
        uniqueId: data.uniqueId 
    });
    console.log(`${data.uniqueId} yayına katıldı!`);
});


// Sohbeti Dinle
tiktokLiveConnection.on('chat', data => {
    const message = data.comment.toLowerCase();
    if (message.includes('red')) {
        io.emit('boost', 'blue');
    } else if (message.includes('blue')) {
        io.emit('boost', 'red');
    }
});

server.listen(3000, () => {
    console.log('Sistem Hazır! Tarayıcıda http://localhost:3000 adresini aç.');
});