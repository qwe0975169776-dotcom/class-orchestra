const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const SONG_DATA = require('./public/song.js');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

// 背景圖（放在專案根目錄）
for (const f of ['bg-landscape.jpg', 'bg-portrait.jpg']) {
  app.get('/' + f, (req, res) => res.sendFile(path.join(__dirname, f)));
}

// 從 song.js 旋律自動統計出來的音高陣列（例如 ['C5', 'D5', 'E5', 'F5', 'G5']）
function songOf(room) {
  return (room && SONG_DATA.songs[room.songId]) || SONG_DATA.songs.jingle;
}
const PARTS = ['melody', 'harmony', 'bass', 'drums'];

// ==================== 計分設定 ====================
// 完美 100 分、不錯 60 分、漏掉 0 分；多按只記次數，不扣分
const SCORE_POINTS = { perfect: 100, good: 60 };
// 成績表存檔：Render 環境變數 SHEET_URL（Apps Script 網頁應用程式網址）、SHEET_TOKEN（簡單驗證碼，可不設）
const SHEET_URL = process.env.SHEET_URL || '';
const SHEET_TOKEN = process.env.SHEET_TOKEN || '';

function calcScore(s) {
  if (!s || !s.total) return null;
  const raw = (s.perfect * SCORE_POINTS.perfect + s.good * SCORE_POINTS.good) / (s.total * SCORE_POINTS.perfect);
  return Math.round(raw * 100);
}

function starsOf(score) {
  if (score === null || score === undefined) return 0;
  if (score >= 90) return 3;
  if (score >= 70) return 2;
  if (score >= 40) return 1;
  return 0;
}

// rooms[roomCode] = {
//   conductorSocketId: string,
//   mode: 'listen' | 'bells',
//   tempoRatio: number (0.5 ~ 1.0),
//   students: Map<studentName, { name, part, bellPitches: string[], socketId, connected }>,
//   scores: Map<studentName, { name, hit, total }>,
//   isPlaying: boolean,
//   createdAt: number
// }
const rooms = new Map();

function generateRoomCode() {
  let code;
  do {
    code = String(Math.floor(1000 + Math.random() * 9000));
  } while (rooms.has(code));
  return code;
}

function clampTempoRatio(val, fallback = 1.0) {
  const num = Number(val);
  if (Number.isNaN(num)) return fallback;
  return Math.max(0.5, Math.min(1.0, Math.round(num * 100) / 100));
}

// 依目前連線學生數均分手搖鈴音高，並盡量保留學生原本的音高
function reassignBellPitches(room) {
  const connected = Array.from(room.students.values()).filter((s) => s.connected);
  if (connected.length === 0) return;

  const P = songOf(room).melodyPitches.length;
  const N = connected.length;

  if (N < P) {
    // 人數少於音高數：每人拿多個音，輪流均分確保每個音至少 1 人
    connected.forEach((s) => { s.bellPitches = []; });
    songOf(room).melodyPitches.forEach((pitch, idx) => {
      connected[idx % N].bellPitches.push(pitch);
    });
  } else {
    // 人數 >= 音高數：每人拿 1 個音，盡量均分且優先保留原本已分到的音
    const maxPerPitch = Math.ceil(N / P);
    const pitchCounts = {};
    songOf(room).melodyPitches.forEach((p) => { pitchCounts[p] = 0; });

    const unassigned = [];
    connected.forEach((s) => {
      const prev = (Array.isArray(s.bellPitches) && s.bellPitches.length === 1)
        ? s.bellPitches[0]
        : null;
      if (prev && pitchCounts[prev] !== undefined && pitchCounts[prev] < maxPerPitch) {
        s.bellPitches = [prev];
        pitchCounts[prev]++;
      } else {
        s.bellPitches = [];
        unassigned.push(s);
      }
    });

    // 把剩下還沒分到音的學生，依序分給目前人數最少的音高
    unassigned.forEach((s) => {
      let bestPitch = songOf(room).melodyPitches[0];
      let minCount = Infinity;
      for (const p of songOf(room).melodyPitches) {
        if (pitchCounts[p] < minCount) {
          minCount = pitchCounts[p];
          bestPitch = p;
        }
      }
      s.bellPitches = [bestPitch];
      pitchCounts[bestPitch]++;
    });
  }

  // 通知每位連線中的學生最新的音高
  connected.forEach((s) => {
    if (s.socketId) {
      io.to(s.socketId).emit('bells_assigned', { bellPitches: s.bellPitches });
    }
  });
}

function getRoomSummary(room) {
  const studentList = [];
  const counts = { melody: 0, harmony: 0, bass: 0, drums: 0, unassigned: 0 };
  const pitchCounts = {};
  songOf(room).melodyPitches.forEach((p) => { pitchCounts[p] = 0; });

  for (const s of room.students.values()) {
    if (s.connected) {
      studentList.push({
        name: s.name,
        part: s.part,
        bellPitches: s.bellPitches || []
      });
      if (s.part && counts[s.part] !== undefined) {
        counts[s.part]++;
      } else {
        counts.unassigned++;
      }
      (s.bellPitches || []).forEach((p) => {
        if (pitchCounts[p] !== undefined) pitchCounts[p]++;
      });
    }
  }

  return {
    mode: room.mode,
    tempoRatio: room.tempoRatio,
    melodyPitches: songOf(room).melodyPitches,
    pitchCounts,
    totalConnected: studentList.length,
    counts,
    students: studentList,
    isPlaying: room.isPlaying,
    scoreMode: room.scoreMode
  };
}

function broadcastRoomUpdate(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  io.to(roomCode).emit('room_update', getRoomSummary(room));
}

// 這一輪應該要回報成績的學生（目前連線、而且有分到鈴）
function expectedScorers(room) {
  return Array.from(room.students.values())
    .filter((st) => st.connected && Array.isArray(st.bellPitches) && st.bellPitches.length > 0);
}

function buildTeamSummary(room) {
  const list = Array.from(room.scores.values()).filter((s) => s.total > 0);
  const scores = list.map((s) => calcScore(s));
  const teamScore = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : null;
  const reportedNames = new Set(room.scores.keys());
  const absent = expectedScorers(room).map((st) => st.name).filter((n) => !reportedNames.has(n));
  return {
    score: teamScore,
    stars: starsOf(teamScore),
    reported: list.length,
    absent
  };
}

function sendScoresToConductor(room) {
  if (!room.conductorSocketId) return;
  const list = Array.from(room.scores.values())
    .map((s) => {
      const score = calcScore(s);
      return Object.assign({}, s, { score, stars: starsOf(score) });
    })
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  io.to(room.conductorSocketId).emit('scores_update', {
    scores: list,
    team: buildTeamSummary(room),
    scoreMode: room.scoreMode,
    saveState: room.saveState,
    saveMessage: room.saveMessage
  });
}

// ==================== 成績存到 Google Sheet ====================
function taipeiTimeString() {
  return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Taipei' });
}

function buildSheetRows(room) {
  const time = taipeiTimeString();
  const songTitle = songOf(room).title;
  const rows = [];
  for (const s of room.scores.values()) {
    if (!s.total) continue;
    const st = room.students.get(s.name);
    rows.push({
      time,
      song: songTitle,
      student: s.name,
      bells: st && st.bellPitches ? st.bellPitches.join(' ') : '',
      perfect: s.perfect,
      good: s.good,
      miss: s.miss,
      extra: s.extra,
      score: calcScore(s)
    });
  }
  const team = buildTeamSummary(room);
  rows.push({
    time,
    song: songTitle,
    student: '全班',
    bells: '',
    perfect: '',
    good: '',
    miss: '',
    extra: '',
    score: team.score
  });
  return rows;
}

async function saveRound(room) {
  if (room.saveState === 'saving') return;
  if (room.scores.size === 0) return;
  if (!SHEET_URL) {
    room.saveState = 'nosheet';
    room.saveMessage = '還沒設定 Google Sheet，成績只留在這個畫面';
    sendScoresToConductor(room);
    return;
  }
  room.saveState = 'saving';
  room.saveMessage = '存檔中…';
  sendScoresToConductor(room);
  try {
    const res = await fetch(SHEET_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token: SHEET_TOKEN, rows: buildSheetRows(room) }),
      redirect: 'follow',
      signal: AbortSignal.timeout(15000)
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data && data.ok) {
      room.saveState = 'ok';
      room.saveMessage = '已存到 Google Sheet';
    } else {
      room.saveState = 'fail';
      room.saveMessage = '這次成績沒有存到' + (data && data.message ? '（' + data.message + '）' : '');
    }
  } catch (err) {
    room.saveState = 'fail';
    room.saveMessage = '這次成績沒有存到（連不上 Google Sheet）';
  }
  sendScoresToConductor(room);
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
      mode: 'listen',
      songId: 'jingle',
      tempoRatio: 1.0,
      scoreMode: false,
      saveState: 'idle',
      saveMessage: '',
      students: new Map(),
      scores: new Map(),
      isPlaying: false,
      createdAt: Date.now()
    });

    socket.join(roomCode);
    socket.data.role = 'conductor';
    socket.data.roomCode = roomCode;

    if (typeof callback === 'function') {
      callback({ ok: true, roomCode, mode: 'listen', songId: 'jingle', tempoRatio: 1.0, scoreMode: false });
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
      callback({
        ok: true,
        roomCode: cleanCode,
        mode: room.mode,
        songId: room.songId,
        tempoRatio: room.tempoRatio,
        scoreMode: room.scoreMode
      });
    }
    broadcastRoomUpdate(cleanCode);
    sendScoresToConductor(room);
  });

  // 2-2. 老師切換模式（listen / bells）
  socket.on('set_mode', ({ roomCode, mode, tempoRatio }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;
    if (mode !== 'listen' && mode !== 'bells') return;

    room.mode = mode;
    if (tempoRatio !== undefined) {
      room.tempoRatio = clampTempoRatio(tempoRatio, mode === 'bells' ? 0.7 : 1.0);
    } else {
      room.tempoRatio = mode === 'bells' ? 0.7 : 1.0;
    }

    // 切換模式時先停止演奏，避免畫面錯亂
    if (room.isPlaying) {
      room.isPlaying = false;
      io.to(roomCode).emit('song_stop');
    }

    // 兩種模式都分配鈴音，聆聽模式的示範鈴才能標出「你的鈴」
    reassignBellPitches(room);

    io.to(roomCode).emit('mode_changed', {
      mode: room.mode,
      tempoRatio: room.tempoRatio
    });
    broadcastRoomUpdate(roomCode);
  });

  // 2-2b. 老師選歌
  socket.on('set_song', ({ roomCode, songId }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;
    if (!SONG_DATA.songs[songId]) return;

    room.songId = songId;
    if (room.isPlaying) {
      room.isPlaying = false;
      io.to(roomCode).emit('song_stop');
    }
    io.to(roomCode).emit('song_changed', { songId });
    reassignBellPitches(room);
    broadcastRoomUpdate(roomCode);
  });

  // 2-2c. 老師切換「計分模式／練習模式」
  socket.on('set_score_mode', ({ roomCode, on }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;
    room.scoreMode = Boolean(on);
    io.to(roomCode).emit('score_mode_changed', { scoreMode: room.scoreMode });
    broadcastRoomUpdate(roomCode);
    sendScoresToConductor(room);
  });

  // 2-2d. 老師按「存到 Sheet／重送」
  socket.on('save_scores', ({ roomCode }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;
    if (!room.scoreMode) return;
    saveRound(room);
  });

  // 2-3. 老師調整速度比例
  socket.on('set_tempo', ({ roomCode, tempoRatio }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;

    room.tempoRatio = clampTempoRatio(tempoRatio, room.tempoRatio);
    broadcastRoomUpdate(roomCode);
  });

  // 3. 學生加入房間（支援同名斷線重連回到原本聲部與原本手搖鈴音高）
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
    const isReconnect = Boolean(student);

    if (student) {
      // 同名重連：保留原本聲部與已分到的手搖鈴音高
      student.socketId = socket.id;
      student.connected = true;
    } else {
      student = {
        name: cleanName,
        part: null,
        bellPitches: [],
        socketId: socket.id,
        connected: true
      };
      room.students.set(cleanName, student);
    }

    socket.join(cleanCode);
    socket.data.role = 'student';
    socket.data.roomCode = cleanCode;
    socket.data.studentName = cleanName;

    // 手搖鈴模式下：若未在演奏中，自動重新分配（會優先保留重連學生的原本音高）
    // 若正在演奏中，則不打亂其他人，保留重連學生的原音高；全新加入者給目前人數最少的音高
    if (room.mode === 'bells' || room.mode === 'listen') {
      if (!room.isPlaying) {
        reassignBellPitches(room);
      } else if (!isReconnect || !student.bellPitches || student.bellPitches.length === 0) {
        const counts = {};
        songOf(room).melodyPitches.forEach((p) => { counts[p] = 0; });
        for (const s of room.students.values()) {
          if (s.connected) {
            (s.bellPitches || []).forEach((p) => {
              if (counts[p] !== undefined) counts[p]++;
            });
          }
        }
        let bestPitch = songOf(room).melodyPitches[0];
        let minC = Infinity;
        for (const p of songOf(room).melodyPitches) {
          if (counts[p] < minC) {
            minC = counts[p];
            bestPitch = p;
          }
        }
        student.bellPitches = [bestPitch];
      }
    }

    callback?.({
      ok: true,
      roomCode: cleanCode,
      name: cleanName,
      part: student.part,
      bellPitches: student.bellPitches || [],
      mode: room.mode,
      songId: room.songId,
      tempoRatio: room.tempoRatio
    });

    broadcastRoomUpdate(cleanCode);
  });

  // 4. 老師指定單一學生聲部（聆聽合奏模式）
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

  // 5. 老師按下「自動輪流分配」（聆聽合奏模式）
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

  // 6. 老師按下「開始」：廣播 2 秒後的精準伺服器啟動時間與計算後的 BPM
  socket.on('start_song', ({ roomCode, tempoRatio }) => {
    const room = rooms.get(roomCode);
    if (!room || room.conductorSocketId !== socket.id) return;

    if (tempoRatio !== undefined) {
      room.tempoRatio = clampTempoRatio(tempoRatio, room.tempoRatio);
    }

    if (room.mode === 'bells' || room.mode === 'listen') {
      // 確保所有連線學生都有音高
      const needsAssign = Array.from(room.students.values())
        .some((s) => s.connected && (!s.bellPitches || s.bellPitches.length === 0));
      if (needsAssign) {
        reassignBellPitches(room);
      }
    }

    room.isPlaying = true;
    room.scores.clear();
    room.saveState = 'idle';
    room.saveMessage = '';
    sendScoresToConductor(room);

    const bpm = Math.round(songOf(room).bpm * room.tempoRatio * 10) / 10;
    const serverStartTime = Date.now() + 2000;

    io.to(roomCode).emit('song_start', {
      serverStartTime,
      bpm,
      countInBeats: 4,
      songId: room.songId,
      mode: room.mode,
      tempoRatio: room.tempoRatio,
      scoreMode: room.scoreMode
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

  // 8. 學生回報手搖鈴成績（perfect 完美、good 不錯、miss 漏掉、extra 多按；hit 保留給舊版學生頁）
  socket.on('report_score', ({ roomCode, name, hit, total, perfect, good, miss, extra }) => {
    const code = roomCode || socket.data.roomCode;
    const sName = name || socket.data.studentName;
    if (!code || !sName || !rooms.has(code)) return;

    const room = rooms.get(code);
    const toInt = (v) => Math.max(0, Math.floor(Number(v) || 0));
    const totalN = toInt(total);
    // 舊版學生頁只送 hit：當成完美
    const perfectN = Math.min(totalN, perfect === undefined ? toInt(hit) : toInt(perfect));
    const goodN = Math.min(totalN - perfectN, toInt(good));
    const missN = miss === undefined ? totalN - perfectN - goodN : toInt(miss);
    room.scores.set(sName, {
      name: sName,
      hit: perfectN + goodN,
      perfect: perfectN,
      good: goodN,
      miss: missN,
      extra: toInt(extra),
      total: totalN
    });
    sendScoresToConductor(room);

    // 計分模式：全部有分到鈴的學生都回報完，就自動存檔一次
    if (room.scoreMode && room.saveState === 'idle') {
      const missing = expectedScorers(room).some((st) => !room.scores.has(st.name));
      if (!missing) saveRound(room);
    }
  });

  // 9. 斷線處理
  socket.on('disconnect', () => {
    const { role, roomCode, studentName } = socket.data;
    if (!roomCode || !rooms.has(roomCode)) return;

    const room = rooms.get(roomCode);
    if (role === 'student' && studentName) {
      const student = room.students.get(studentName);
      if (student && student.socketId === socket.id) {
        student.connected = false;
        // 手搖鈴模式且未在演奏時，重新分配音高避免缺音（離線學生的 bellPitches 仍保留供重連沿用）
        if ((room.mode === 'bells' || room.mode === 'listen') && !room.isPlaying) {
          reassignBellPitches(room);
        }
        broadcastRoomUpdate(roomCode);
      }
    } else if (role === 'conductor' && room.conductorSocketId === socket.id) {
      room.isPlaying = false;
      io.to(roomCode).emit('song_stop');
    }
  });
});

// 定期清理超過 3 小時的舊房間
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
