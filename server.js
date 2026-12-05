const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

// 房間資料存在記憶體中
// rooms[roomCode] = {
//   conductorSocketId: string,
//   students: Map<studentName, { name, part, socketId, connected }>,
//   isPlaying: boolean,
//   createdAt: number
// }
const rooms = new Map();
const PARTS = ['melody', 'harmony', 'bass', 'drums'];

function generateRoomCode() {
  let code;
  do {
    code = String(Math.floor(1000 + Math.random() * 9000));
  } while (rooms.has(code));
  return code;
}

function getRoomSummary(room) {
  const studentList = [];
  const counts = { melody: 0, harmony: 0, bass: 0, drums: 0, unassigned: 0 };

  for (const s of room.students.values()) {
    if (s.connected) {
      studentList.push({ name: s.name, part: s.part });
      if (s.part && counts[s.part] !== undefined) {
        counts[s.part]++;
      } else {
        counts.unassigned++;
      }
    }
  }

  return {
    totalConnected: studentList.length,
    counts,
    students: studentList,
    isPlaying: room.isPlaying
  };
}

function broadcastRoomUpdate(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  const summary = getRoomSummary(room);
  io.to(roomCode).emit('room_update', summary);
}

io.on('connection', (socket) => {
  // 1. 高精度對時：立刻回傳伺服器時間
  socket.on('time_sync_req', (data) => {
    socket.emit('time_sync_res', {
      clientSendTime: data.clientSendTime,
      serverTime: Date.now()
    });
  });

  // 2. 老師建立房間
  socket.on('create_room', (callback) => {
    const roomCode = generateRoomCode();
    rooms.set(roomCode, {
      conductorSocketId: socket.id,
      students: new Map(),
      isPlaying: false,
      createdAt: Date.now()
    });

    socket.join(roomCode);
    socket.data.role = 'conductor';
    socket.data.roomCode = roomCode;

    if (typeof callback === 'function') {
      callback({ ok: true, roomCode });
    }
    broadcastRoomUpdate(roomCode);
  });

  // 2-1. 老師斷線重連或重新整理後接回原房間控制權
  socket.on('rejoin_conductor', ({ roomCode }, callback) => {
    const cleanCode = String(roomCode || '').trim();
    if (!cleanCode || !rooms.has(cleanCode)) {
      if (typeof callback === 'function') {
        callback({ ok: false, message: '房間已不存在' });
      }
      return;
    }

    const room = rooms.get(cleanCode);
    room.conductorSocketId = socket.id;
    socket.join(cleanCode);
    socket.data.role = 'conductor';
    socket.data.roomCode = cleanCode;

    if (typeof callback === 'function') {
      callback({ ok: true, roomCode: cleanCode });
    }
    broadcastRoomUpdate(cleanCode);
  });

  // 3. 學生加入房間（支援同名斷線重連回到原本聲部）
  socket.on('join_room', ({ roomCode, name }, callback) => {
    const cleanCode = String(roomCode || '').trim();
    const cleanName = String(name || '').trim();

    if (!cleanCode || !rooms.has(cleanCode)) {
      return callback?.({ ok: false, message: '找不到這個房間代碼，請再確認一次。' });
    }
    if (!cleanName) {
      return callback?.({ ok: false, message: '請輸入你的名字。' });
    }

    const room = rooms.get(cleanCode);
    let student = room.students.get(cleanName);

    if (student) {
      // 同名重連：保留原本聲部，更新 socketId
      student.socketId = socket.id;
      student.connected = true;
    } else {
      student = {
        name: cleanName,
        part: null,
        socketId: socket.id,
        connected: true
      };
      room.students.set(cleanName, student);
    }

    socket.join(cleanCode);
    socket.data.role = 'student';
    socket.data.roomCode = cleanCode;
    socket.data.studentName = cleanName;

    callback?.({
      ok: true,
      roomCode: cleanCode,
      name: cleanName,
      part: student.part
    });

    broadcastRoomUpdate(cleanCode);
  });

  // 4. 老師指定單一學生聲部
  socket.on('assign_part', ({ roomCode, studentName, part }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;

    const student = room.students.get(studentName);
    if (!student) return;

    student.part = PARTS.includes(part) ? part : null;
    if (student.connected && student.socketId) {
      io.to(student.socketId).emit('part_assigned', { part: student.part });
    }
    broadcastRoomUpdate(roomCode);
  });

  // 5. 老師按下「自動輪流分配」
  socket.on('auto_assign_parts', ({ roomCode }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;

    let idx = 0;
    for (const student of room.students.values()) {
      if (student.connected) {
        student.part = PARTS[idx % PARTS.length];
        idx++;
        if (student.socketId) {
          io.to(student.socketId).emit('part_assigned', { part: student.part });
        }
      }
    }
    broadcastRoomUpdate(roomCode);
  });

  // 6. 老師按下「開始」：廣播 2 秒後的精準伺服器啟動時間
  socket.on('start_song', ({ roomCode }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;

    room.isPlaying = true;
    // 預留 2000 毫秒讓所有裝置收到封包並完成初始排程，接著進入 4 拍倒數
    const serverStartTime = Date.now() + 2000;
    io.to(roomCode).emit('song_start', {
      serverStartTime,
      bpm: 120,
      countInBeats: 4
    });
    broadcastRoomUpdate(roomCode);
  });

  // 7. 老師按下「停止」
  socket.on('stop_song', ({ roomCode }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;

    room.isPlaying = false;
    io.to(roomCode).emit('song_stop');
    broadcastRoomUpdate(roomCode);
  });

  // 8. 斷線處理
  socket.on('disconnect', () => {
    const { role, roomCode, studentName } = socket.data;
    if (!roomCode || !rooms.has(roomCode)) return;

    const room = rooms.get(roomCode);
    if (role === 'student' && studentName) {
      const student = room.students.get(studentName);
      // 僅在目前 socketId 吻合時才標記離線（避免舊連線蓋掉剛重連的新連線）
      if (student && student.socketId === socket.id) {
        student.connected = false;
        broadcastRoomUpdate(roomCode);
      }
    } else if (role === 'conductor' && room.conductorSocketId === socket.id) {
      // 老師暫時斷線時先停止播放，但保留房間以便重連取回控制權
      room.isPlaying = false;
      io.to(roomCode).emit('song_stop');
    }
  });
});

// 定期清理超過 3 小時的舊房間，避免記憶體堆積
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.createdAt > 3 * 60 * 60 * 1000) {
      rooms.delete(code);
    }
  }
}, 30 * 60 * 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`全班手機樂團伺服器已啟動：http://localhost:${PORT}`);
});
