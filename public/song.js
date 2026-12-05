// 《聖誕鈴聲》(Jingle Bells) 副歌，C 大調，4/4 拍，BPM 120，共 16 小節（64 拍）
// 格式：{ t: 起始拍數(從0開始), dur: 長度(拍), note: 音高字串或陣列 }

window.SONG_DATA = (function () {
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

  // 和聲：每小節第 1、3 拍彈和弦；最後一小節長音收尾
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

  // 鼓：每小節 1、3 拍大鼓(kick)，2、4 拍小鼓(snare)，八分音符腳踏鈸(hihat)
  const drums = [];
  for (let bar = 0; bar < 16; bar++) {
    const b = bar * 4;
    if (bar === 15) {
      // 最後一小節第 1 拍重擊收尾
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
  // 確保鼓組資料依時間順序排列
  drums.sort((a, b) => a.t - b.t);

  // 音名轉頻率 (Hz)，例如 "C4" -> 261.63
  function noteToFreq(noteName) {
    const match = /^([A-G])(#|b)?(\d)$/.exec(noteName);
    if (!match) return 440;
    const noteMap = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    let semitone = noteMap[match[1]];
    if (match[2] === '#') semitone += 1;
    if (match[2] === 'b') semitone -= 1;
    const octave = parseInt(match[3], 10);
    const midi = (octave + 1) * 12 + semitone;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  return {
    title: '聖誕鈴聲 (Jingle Bells)',
    bpm: 120,
    totalBeats: 64,
    parts: { melody, harmony, bass, drums },
    noteToFreq
  };
})();
