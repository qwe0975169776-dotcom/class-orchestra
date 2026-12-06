// 《聖誕鈴聲》(Jingle Bells) 副歌，C 大調，4/4 拍，原速 BPM 120，共 16 小節（64 拍）
// 同時支援瀏覽器 (window.SONG_DATA) 與 Node.js (require('./public/song.js'))

(function (root) {
  const melody = [
    // 第 1 小節 (0~3)：Jin-gle bells
    { t: 0, dur: 0.9, note: 'E5' },
    { t: 1, dur: 0.9, note: 'E5' },
    { t: 2, dur: 1.8, note: 'E5' },
    // 第 2 小節 (4~7)：Jin-gle bells
    { t: 4, dur: 0.9, note: 'E5' },
    { t: 5, dur: 0.9, note: 'E5' },
    { t: 6, dur: 1.8, note: 'E5' },
    // 第 3 小節 (8~11)：Jin-gle all the
    { t: 8, dur: 0.9, note: 'E5' },
    { t: 9, dur: 0.9, note: 'G5' },
    { t: 10, dur: 1.4, note: 'C5' },
    { t: 11.5, dur: 0.45, note: 'D5' },
    // 第 4 小節 (12~15)：way!
    { t: 12, dur: 3.5, note: 'E5' },

    // 第 5 小節 (16~19)：Oh what fun it
    { t: 16, dur: 0.9, note: 'F5' },
    { t: 17, dur: 0.9, note: 'F5' },
    { t: 18, dur: 1.4, note: 'F5' },
    { t: 19.5, dur: 0.45, note: 'F5' },
    // 第 6 小節 (20~23)：is to ride in a
    { t: 20, dur: 0.9, note: 'F5' },
    { t: 21, dur: 0.9, note: 'E5' },
    { t: 22, dur: 0.9, note: 'E5' },
    { t: 23, dur: 0.45, note: 'E5' },
    { t: 23.5, dur: 0.45, note: 'E5' },
    // 第 7 小節 (24~27)：one-horse o-pen
    { t: 24, dur: 0.9, note: 'E5' },
    { t: 25, dur: 0.9, note: 'D5' },
    { t: 26, dur: 0.9, note: 'D5' },
    { t: 27, dur: 0.9, note: 'E5' },
    // 第 8 小節 (28~31)：sleigh! Hey!
    { t: 28, dur: 1.8, note: 'D5' },
    { t: 30, dur: 1.8, note: 'G5' },

    // 第 9 小節 (32~35)：Jin-gle bells
    { t: 32, dur: 0.9, note: 'E5' },
    { t: 33, dur: 0.9, note: 'E5' },
    { t: 34, dur: 1.8, note: 'E5' },
    // 第 10 小節 (36~39)：Jin-gle bells
    { t: 36, dur: 0.9, note: 'E5' },
    { t: 37, dur: 0.9, note: 'E5' },
    { t: 38, dur: 1.8, note: 'E5' },
    // 第 11 小節 (40~43)：Jin-gle all the
    { t: 40, dur: 0.9, note: 'E5' },
    { t: 41, dur: 0.9, note: 'G5' },
    { t: 42, dur: 1.4, note: 'C5' },
    { t: 43.5, dur: 0.45, note: 'D5' },
    // 第 12 小節 (44~47)：way!
    { t: 44, dur: 3.5, note: 'E5' },

    // 第 13 小節 (48~51)：Oh what fun it
    { t: 48, dur: 0.9, note: 'F5' },
    { t: 49, dur: 0.9, note: 'F5' },
    { t: 50, dur: 1.4, note: 'F5' },
    { t: 51.5, dur: 0.45, note: 'F5' },
    // 第 14 小節 (52~55)：is to ride in a
    { t: 52, dur: 0.9, note: 'F5' },
    { t: 53, dur: 0.9, note: 'E5' },
    { t: 54, dur: 0.9, note: 'E5' },
    { t: 55, dur: 0.45, note: 'E5' },
    { t: 55.5, dur: 0.45, note: 'E5' },
    // 第 15 小節 (56~59)：one-horse o-pen
    { t: 56, dur: 0.9, note: 'G5' },
    { t: 57, dur: 0.9, note: 'G5' },
    { t: 58, dur: 0.9, note: 'F5' },
    { t: 59, dur: 0.9, note: 'D5' },
    // 第 16 小節 (60~63)：sleigh!
    { t: 60, dur: 3.8, note: 'C5' }
  ];

  // 每小節的和弦進行（共 16 小節）
  const chordProgression = [
    'C', 'C', 'C', 'C',
    'F', 'C', 'G7', 'G7',
    'C', 'C', 'C', 'C',
    'F', 'C', 'G7', 'C'
  ];

  const CHORD_NOTES = {
    C: ['C4', 'E4', 'G4'],
    F: ['C4', 'F4', 'A4'],
    G7: ['B3', 'D4', 'F4', 'G4']
  };

  const BASS_NOTES = {
    C: 'C3',
    F: 'F3',
    G7: 'G3'
  };

  const harmony = [];
  const bass = [];
  chordProgression.forEach((chordName, barIndex) => {
    const barStart = barIndex * 4;
    if (barIndex === 15) {
      harmony.push({ t: barStart, dur: 3.8, note: CHORD_NOTES[chordName] });
      bass.push({ t: barStart, dur: 3.8, note: BASS_NOTES[chordName] });
    } else {
      harmony.push({ t: barStart, dur: 1.5, note: CHORD_NOTES[chordName] });
      harmony.push({ t: barStart + 2, dur: 1.5, note: CHORD_NOTES[chordName] });

      bass.push({ t: barStart, dur: 1.6, note: BASS_NOTES[chordName] });
      bass.push({ t: barStart + 2, dur: 1.6, note: BASS_NOTES[chordName] });
    }
  });

  const drums = [];
  for (let bar = 0; bar < 16; bar++) {
    const b = bar * 4;
    if (bar === 15) {
      drums.push({ t: b, dur: 0.2, note: 'kick' });
      drums.push({ t: b, dur: 0.2, note: 'snare' });
      drums.push({ t: b, dur: 0.1, note: 'hihat' });
      break;
    }
    drums.push({ t: b + 0, dur: 0.2, note: 'kick' });
    drums.push({ t: b + 1, dur: 0.2, note: 'snare' });
    drums.push({ t: b + 2, dur: 0.2, note: 'kick' });
    drums.push({ t: b + 3, dur: 0.2, note: 'snare' });
    for (let eighth = 0; eighth < 8; eighth++) {
      drums.push({ t: b + eighth * 0.5, dur: 0.08, note: 'hihat' });
    }
  }
  drums.sort((a, b) => a.t - b.t);

  function noteToMidi(noteName) {
    const match = /^([A-G])(#|b)?(\d)$/.exec(noteName);
    if (!match) return 69;
    const noteMap = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    let semitone = noteMap[match[1]];
    if (match[2] === '#') semitone += 1;
    if (match[2] === 'b') semitone -= 1;
    const octave = parseInt(match[3], 10);
    return (octave + 1) * 12 + semitone;
  }

  function noteToFreq(noteName) {
    return 440 * Math.pow(2, (noteToMidi(noteName) - 69) / 12);
  }

  // 自動統計旋律中出現的不重複音高，並依音高由低到高排序
  const melodyPitches = Array.from(new Set(melody.map((n) => n.note)))
    .sort((a, b) => noteToMidi(a) - noteToMidi(b));

  // 唱名與彩虹手搖鈴標準配色（C紅、D橘、E黃、F綠、G藍、A靛、B紫）
  const NOTE_META = {
    C: { solfege: 'Do', color: '#e11d48', ring: '#fda4af' },
    D: { solfege: 'Re', color: '#ea580c', ring: '#fdba74' },
    E: { solfege: 'Mi', color: '#ca8a04', ring: '#fde047' },
    F: { solfege: 'Fa', color: '#16a34a', ring: '#86efac' },
    G: { solfege: 'Sol', color: '#2563eb', ring: '#93c5fd' },
    A: { solfege: 'La', color: '#4f46e5', ring: '#a5b4fc' },
    B: { solfege: 'Si', color: '#9333ea', ring: '#d8b4fe' }
  };

  function getNoteInfo(noteName) {
    const match = /^([A-G])(#|b)?(\d)$/.exec(noteName);
    const letter = match ? match[1] : 'C';
    const accidental = (match && match[2]) ? match[2] : '';
    const meta = NOTE_META[letter] || NOTE_META.C;
    return {
      note: noteName,
      letter: letter + accidental,
      solfege: meta.solfege + accidental,
      label: `${meta.solfege}${accidental} (${letter}${accidental})`,
      color: meta.color,
      ring: meta.ring
    };
  }

  const SONG_DATA = {
    title: '聖誕鈴聲 (Jingle Bells)',
    bpm: 120,
    totalBeats: 64,
    melodyPitches,
    parts: { melody, harmony, bass, drums },
    noteToMidi,
    noteToFreq,
    getNoteInfo
  };

  // ---- 多曲目支援：聖誕鈴聲 + songs.js 內的曲目 ----
  const REGISTRY = {
    jingle: { id: 'jingle', title: SONG_DATA.title, bpm: SONG_DATA.bpm, totalBeats: SONG_DATA.totalBeats, melodyPitches, parts: { melody, harmony, bass, drums } }
  };
  const ORDER = ['jingle'];
  let rawList = [];
  try {
    rawList = (typeof module !== 'undefined' && module.exports) ? require('./songs.js') : (root.SONG_LIST || []);
  } catch (e) { rawList = []; }
  rawList.forEach(function (s) {
    const pitches = Array.from(new Set(s.melody.map(function (n) { return n.note; })))
      .sort(function (a, b) { return noteToMidi(a) - noteToMidi(b); });
    REGISTRY[s.id] = { id: s.id, title: s.title, bpm: s.bpm, totalBeats: s.totalBeats, melodyPitches: pitches, parts: { melody: s.melody, harmony: s.harmony, bass: s.bass, drums: s.drums } };
    ORDER.push(s.id);
  });
  SONG_DATA.id = 'jingle';
  SONG_DATA.songs = REGISTRY;
  SONG_DATA.songList = ORDER.map(function (id) { return { id: id, title: REGISTRY[id].title }; });
  SONG_DATA.setSong = function (id) {
    const s = REGISTRY[id];
    if (!s) return false;
    SONG_DATA.id = id; SONG_DATA.title = s.title; SONG_DATA.bpm = s.bpm; SONG_DATA.totalBeats = s.totalBeats;
    SONG_DATA.melodyPitches = s.melodyPitches; SONG_DATA.parts = s.parts;
    return true;
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SONG_DATA;
  } else {
    root.SONG_DATA = SONG_DATA;
  }
})(typeof window !== 'undefined' ? window : globalThis);
