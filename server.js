const WebSocket = require('ws');
const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type':'text/plain','Access-Control-Allow-Origin':'*'});
  res.end('CityDrive3D Server v1.0');
});

const wss = new WebSocket.Server({server});
const rooms = {};

wss.on('connection', ws => {
  ws.id = Math.random().toString(36).slice(2);
  ws.myRooms = new Set();

  ws.on('message', raw => {
    try {
      const d = JSON.parse(raw);
      if (!d || !d.room) return;

      // Добавляем в комнату
      if (!rooms[d.room]) rooms[d.room] = new Set();
      rooms[d.room].add(ws);
      ws.myRooms.add(d.room);

      // Рассылаем всем в комнате кроме отправителя
      const msg = JSON.stringify(d);
      rooms[d.room].forEach(client => {
        if (client !== ws && client.readyState === WebSocket.OPEN)
          client.send(msg);
      });
    } catch(e) {}
  });

  ws.on('close', () => {
    ws.myRooms.forEach(room => {
      if (rooms[room]) {
        rooms[room].delete(ws);
        if (rooms[room].size === 0) delete rooms[room];
      }
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('CityDrive3D WS Server on port', PORT));
