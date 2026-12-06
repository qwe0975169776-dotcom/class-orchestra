(function (root) {
  const CHORDS = {
    C:  { notes: ['C4', 'E4', 'G4'], bass: 'C3' },
    Dm: { notes: ['D4', 'F4', 'A4'], bass: 'D3' },
    Em: { notes: ['E4', 'G4', 'B4'], bass: 'E3' },
    F:  { notes: ['C4', 'F4', 'A4'], bass: 'F3' },
    G:  { notes: ['B3', 'D4', 'G4'], bass: 'G3' }
  };

  // 由和弦進行自動展開成 harmony 與 bass 完整陣列
  // chordSpecs: [{ t: 起始拍, beats: 拍數, chord: 'C'|'Dm'|'Em'|'F'|'G' }, ...]
  function buildAccomp(chordSpecs) {
    const harmony = [];
    const bass = [];
    chordSpecs.forEach((item) => {
      const def = CHORDS[item.chord] || CHORDS.C;
      const hDur = Math.max(0.4, Math.round((item.beats - 0.25) * 100) / 100);
      const bDur = Math.max(0.4, Math.round((item.beats - 0.2) * 100) / 100);
      harmony.push({ t: item.t, dur: hDur, note: def.notes.slice() });
      bass.push({ t: item.t, dur: bDur, note: def.bass });
    });
    return { harmony, bass };
  }

  // 產生 4/4 拍鼓組完整陣列（finalHitBeat: 最後一小節收尾重擊落在第 0 拍或第 2 拍）
  function buildDrums(numBars, style, finalHitBeat) {
    const drums = [];
    for (let bar = 0; bar < numBars; bar++) {
      const b = bar * 4;
      const isLast = bar === numBars - 1;

      if (isLast) {
        if (finalHitBeat === 2) {
          // 最後一小節第 1、2 拍正常過門，第 3 拍收尾
          drums.push({ t: b + 0, dur: 0.2, note: 'kick' });
          drums.push({ t: b + 0, dur: 0.08, note: 'hihat' });
          drums.push({ t: b + 1, dur: 0.2, note: 'snare' });
          drums.push({ t: b + 1, dur: 0.08, note: 'hihat' });
          drums.push({ t: b + 2, dur: 0.2, note: 'kick' });
          drums.push({ t: b + 2, dur: 0.2, note: 'snare' });
          drums.push({ t: b + 2, dur: 0.08, note: 'hihat' });
        } else {
          // 最後一小節第 1 拍直接收尾
          drums.push({ t: b + 0, dur: 0.2, note: 'kick' });
          drums.push({ t: b + 0, dur: 0.2, note: 'snare' });
          drums.push({ t: b + 0, dur: 0.08, note: 'hihat' });
        }
        continue;
      }

      drums.push({ t: b + 0, dur: 0.2, note: 'kick' });
      drums.push({ t: b + 1, dur: 0.2, note: 'snare' });
      drums.push({ t: b + 2, dur: 0.2, note: 'kick' });
      drums.push({ t: b + 3, dur: 0.2, note: 'snare' });

      if (style === 'gentle') {
        // 溫和四分音符腳踏鈸（適合小星星、歡樂頌）
        for (let beat = 0; beat < 4; beat++) {
          drums.push({ t: b + beat, dur: 0.08, note: 'hihat' });
        }
      } else {
        // 輕快八分音符腳踏鈸（適合兩隻老虎、小綿羊、小蜜蜂）
        for (let eighth = 0; eighth < 8; eighth++) {
          drums.push({ t: b + eighth * 0.5, dur: 0.08, note: 'hihat' });
        }
      }
    }
    drums.sort((a, b) => a.t - b.t);
    return drums;
  }

  // ==================== 1. 小星星（12 小節，48 拍，BPM 100） ====================
  const twinkleAccomp = buildAccomp([
    // A 段（第 1~4 小節）
    { t: 0,  beats: 2, chord: 'C' }, { t: 2,  beats: 2, chord: 'C' },
    { t: 4,  beats: 2, chord: 'F' }, { t: 6,  beats: 2, chord: 'C' },
    { t: 8,  beats: 2, chord: 'F' }, { t: 10, beats: 2, chord: 'C' },
    { t: 12, beats: 2, chord: 'G' }, { t: 14, beats: 2, chord: 'C' },
    // B 段（第 5~8 小節）
    { t: 16, beats: 2, chord: 'C' }, { t: 18, beats: 2, chord: 'F' },
    { t: 20, beats: 2, chord: 'C' }, { t: 22, beats: 2, chord: 'G' },
    { t: 24, beats: 2, chord: 'C' }, { t: 26, beats: 2, chord: 'F' },
    { t: 28, beats: 2, chord: 'C' }, { t: 30, beats: 2, chord: 'G' },
    // A 段再現（第 9~12 小節）
    { t: 32, beats: 2, chord: 'C' }, { t: 34, beats: 2, chord: 'C' },
    { t: 36, beats: 2, chord: 'F' }, { t: 38, beats: 2, chord: 'C' },
    { t: 40, beats: 2, chord: 'F' }, { t: 42, beats: 2, chord: 'C' },
    { t: 44, beats: 2, chord: 'G' }, { t: 46, beats: 2, chord: 'C' }
  ]);

  // ==================== 2. 兩隻老虎（8 小節，32 拍，BPM 110） ====================
  const tigersAccomp = buildAccomp([
    { t: 0,  beats: 2, chord: 'C' }, { t: 2,  beats: 2, chord: 'C' },
    { t: 4,  beats: 2, chord: 'C' }, { t: 6,  beats: 2, chord: 'C' },
    { t: 8,  beats: 1, chord: 'C' }, { t: 9,  beats: 1, chord: 'F' }, { t: 10, beats: 2, chord: 'C' },
    { t: 12, beats: 1, chord: 'C' }, { t: 13, beats: 1, chord: 'F' }, { t: 14, beats: 2, chord: 'G' },
    { t: 16, beats: 2, chord: 'G' }, { t: 18, beats: 2, chord: 'C' },
    { t: 20, beats: 2, chord: 'F' }, { t: 22, beats: 2, chord: 'C' },
    { t: 24, beats: 1, chord: 'C' }, { t: 25, beats: 1, chord: 'G' }, { t: 26, beats: 2, chord: 'C' },
    { t: 28, beats: 1, chord: 'C' }, { t: 29, beats: 1, chord: 'G' }, { t: 30, beats: 2, chord: 'C' }
  ]);

  // ==================== 3. 瑪莉有隻小綿羊（8 小節，32 拍，BPM 110） ====================
  const lambAccomp = buildAccomp([
    { t: 0,  beats: 2, chord: 'C' }, { t: 2,  beats: 2, chord: 'C' },
    { t: 4,  beats: 2, chord: 'C' }, { t: 6,  beats: 2, chord: 'C' },
    { t: 8,  beats: 2, chord: 'G' }, { t: 10, beats: 2, chord: 'G' },
    { t: 12, beats: 2, chord: 'C' }, { t: 14, beats: 2, chord: 'C' },
    { t: 16, beats: 2, chord: 'C' }, { t: 18, beats: 2, chord: 'C' },
    { t: 20, beats: 2, chord: 'C' }, { t: 22, beats: 2, chord: 'Em' },
    { t: 24, beats: 2, chord: 'G' }, { t: 26, beats: 2, chord: 'G' },
    { t: 28, beats: 4, chord: 'C' }
  ]);

  // ==================== 4. 小蜜蜂（16 小節，64 拍，BPM 110） ====================
  const beeAccomp = buildAccomp([
    // 第 1~4 小節
    { t: 0,  beats: 2, chord: 'C' },  { t: 2,  beats: 2, chord: 'C' },
    { t: 4,  beats: 2, chord: 'Dm' }, { t: 6,  beats: 2, chord: 'G' },
    { t: 8,  beats: 2, chord: 'C' },  { t: 10, beats: 2, chord: 'F' },
    { t: 12, beats: 2, chord: 'C' },  { t: 14, beats: 2, chord: 'G' },
    // 第 5~8 小節
    { t: 16, beats: 2, chord: 'C' },  { t: 18, beats: 2, chord: 'C' },
    { t: 20, beats: 2, chord: 'Dm' }, { t: 22, beats: 2, chord: 'G' },
    { t: 24, beats: 2, chord: 'C' },  { t: 26, beats: 2, chord: 'G' },
    { t: 28, beats: 2, chord: 'C' },  { t: 30, beats: 2, chord: 'C' },
    // 第 9~12 小節（中段）
    { t: 32, beats: 2, chord: 'G' },  { t: 34, beats: 2, chord: 'G' },
    { t: 36, beats: 2, chord: 'G' },  { t: 38, beats: 2, chord: 'Dm' },
    { t: 40, beats: 2, chord: 'C' },  { t: 42, beats: 2, chord: 'C' },
    { t: 44, beats: 2, chord: 'C' },  { t: 46, beats: 2, chord: 'G' },
    // 第 13~16 小節（尾段）
    { t: 48, beats: 2, chord: 'C' },  { t: 50, beats: 2, chord: 'C' },
    { t: 52, beats: 2, chord: 'Dm' }, { t: 54, beats: 2, chord: 'G' },
    { t: 56, beats: 2, chord: 'C' },  { t: 58, beats: 2, chord: 'G' },
    { t: 60, beats: 4, chord: 'C' }
  ]);

  // ==================== 5. 歡樂頌（8 小節，32 拍，BPM 100） ====================
  const odeAccomp = buildAccomp([
    // 第 1~4 小節
    { t: 0,  beats: 2, chord: 'C' }, { t: 2,  beats: 2, chord: 'G' },
    { t: 4,  beats: 2, chord: 'G' }, { t: 6,  beats: 1, chord: 'C' }, { t: 7,  beats: 1, chord: 'G' },
    { t: 8,  beats: 2, chord: 'C' }, { t: 10, beats: 1, chord: 'G' }, { t: 11, beats: 1, chord: 'C' },
    { t: 12, beats: 2, chord: 'C' }, { t: 14, beats: 2, chord: 'G' },
    // 第 5~8 小節
    { t: 16, beats: 2, chord: 'C' }, { t: 18, beats: 2, chord: 'G' },
    { t: 20, beats: 2, chord: 'G' }, { t: 22, beats: 1, chord: 'C' }, { t: 23, beats: 1, chord: 'G' },
    { t: 24, beats: 2, chord: 'F' }, { t: 26, beats: 1, chord: 'Dm' }, { t: 27, beats: 1, chord: 'C' },
    { t: 28, beats: 2, chord: 'G' }, { t: 30, beats: 2, chord: 'C' }
  ]);

  const SONG_LIST = [
    {
      id: 'twinkle',
      title: '小星星',
      bpm: 100,
      totalBeats: 48,
      melody: [
        // 第 1 小節：C C G G
        { t: 0, dur: 0.9, note: 'C5' },
        { t: 1, dur: 0.9, note: 'C5' },
        { t: 2, dur: 0.9, note: 'G5' },
        { t: 3, dur: 0.9, note: 'G5' },
        // 第 2 小節：A A G -
        { t: 4, dur: 0.9, note: 'A5' },
        { t: 5, dur: 0.9, note: 'A5' },
        { t: 6, dur: 1.8, note: 'G5' },
        // 第 3 小節：F F E E
        { t: 8, dur: 0.9, note: 'F5' },
        { t: 9, dur: 0.9, note: 'F5' },
        { t: 10, dur: 0.9, note: 'E5' },
        { t: 11, dur: 0.9, note: 'E5' },
        // 第 4 小節：D D C -
        { t: 12, dur: 0.9, note: 'D5' },
        { t: 13, dur: 0.9, note: 'D5' },
        { t: 14, dur: 1.8, note: 'C5' },
        // 第 5 小節：G G F F
        { t: 16, dur: 0.9, note: 'G5' },
        { t: 17, dur: 0.9, note: 'G5' },
        { t: 18, dur: 0.9, note: 'F5' },
        { t: 19, dur: 0.9, note: 'F5' },
        // 第 6 小節：E E D -
        { t: 20, dur: 0.9, note: 'E5' },
        { t: 21, dur: 0.9, note: 'E5' },
        { t: 22, dur: 1.8, note: 'D5' },
        // 第 7 小節：G G F F
        { t: 24, dur: 0.9, note: 'G5' },
        { t: 25, dur: 0.9, note: 'G5' },
        { t: 26, dur: 0.9, note: 'F5' },
        { t: 27, dur: 0.9, note: 'F5' },
        // 第 8 小節：E E D -
        { t: 28, dur: 0.9, note: 'E5' },
        { t: 29, dur: 0.9, note: 'E5' },
        { t: 30, dur: 1.8, note: 'D5' },
        // 第 9 小節：C C G G
        { t: 32, dur: 0.9, note: 'C5' },
        { t: 33, dur: 0.9, note: 'C5' },
        { t: 34, dur: 0.9, note: 'G5' },
        { t: 35, dur: 0.9, note: 'G5' },
        // 第 10 小節：A A G -
        { t: 36, dur: 0.9, note: 'A5' },
        { t: 37, dur: 0.9, note: 'A5' },
        { t: 38, dur: 1.8, note: 'G5' },
        // 第 11 小節：F F E E
        { t: 40, dur: 0.9, note: 'F5' },
        { t: 41, dur: 0.9, note: 'F5' },
        { t: 42, dur: 0.9, note: 'E5' },
        { t: 43, dur: 0.9, note: 'E5' },
        // 第 12 小節：D D C -
        { t: 44, dur: 0.9, note: 'D5' },
        { t: 45, dur: 0.9, note: 'D5' },
        { t: 46, dur: 1.8, note: 'C5' }
      ],
      harmony: twinkleAccomp.harmony,
      bass: twinkleAccomp.bass,
      drums: buildDrums(12, 'gentle', 2)
    },
    {
      id: 'tigers',
      title: '兩隻老虎',
      bpm: 110,
      totalBeats: 32,
      melody: [
        // 第 1 小節：C D E C
        { t: 0, dur: 0.9, note: 'C5' },
        { t: 1, dur: 0.9, note: 'D5' },
        { t: 2, dur: 0.9, note: 'E5' },
        { t: 3, dur: 0.9, note: 'C5' },
        // 第 2 小節：C D E C
        { t: 4, dur: 0.9, note: 'C5' },
        { t: 5, dur: 0.9, note: 'D5' },
        { t: 6, dur: 0.9, note: 'E5' },
        { t: 7, dur: 0.9, note: 'C5' },
        // 第 3 小節：E F G -
        { t: 8, dur: 0.9, note: 'E5' },
        { t: 9, dur: 0.9, note: 'F5' },
        { t: 10, dur: 1.8, note: 'G5' },
        // 第 4 小節：E F G -
        { t: 12, dur: 0.9, note: 'E5' },
        { t: 13, dur: 0.9, note: 'F5' },
        { t: 14, dur: 1.8, note: 'G5' },
        // 第 5 小節：G A G F E C
        { t: 16, dur: 0.45, note: 'G5' },
        { t: 16.5, dur: 0.45, note: 'A5' },
        { t: 17, dur: 0.45, note: 'G5' },
        { t: 17.5, dur: 0.45, note: 'F5' },
        { t: 18, dur: 0.9, note: 'E5' },
        { t: 19, dur: 0.9, note: 'C5' },
        // 第 6 小節：G A G F E C
        { t: 20, dur: 0.45, note: 'G5' },
        { t: 20.5, dur: 0.45, note: 'A5' },
        { t: 21, dur: 0.45, note: 'G5' },
        { t: 21.5, dur: 0.45, note: 'F5' },
        { t: 22, dur: 0.9, note: 'E5' },
        { t: 23, dur: 0.9, note: 'C5' },
        // 第 7 小節：C G C -（原曲低音 G4 移高八度為 G5 以符合 C5~A5 音域）
        { t: 24, dur: 0.9, note: 'C5' },
        { t: 25, dur: 0.9, note: 'G5' },
        { t: 26, dur: 1.8, note: 'C5' },
        // 第 8 小節：C G C -
        { t: 28, dur: 0.9, note: 'C5' },
        { t: 29, dur: 0.9, note: 'G5' },
        { t: 30, dur: 1.8, note: 'C5' }
      ],
      harmony: tigersAccomp.harmony,
      bass: tigersAccomp.bass,
      drums: buildDrums(8, 'bouncy', 2)
    },
    {
      id: 'lamb',
      title: '瑪莉有隻小綿羊',
      bpm: 110,
      totalBeats: 32,
      melody: [
        // 第 1 小節：E D C D
        { t: 0, dur: 0.9, note: 'E5' },
        { t: 1, dur: 0.9, note: 'D5' },
        { t: 2, dur: 0.9, note: 'C5' },
        { t: 3, dur: 0.9, note: 'D5' },
        // 第 2 小節：E E E -
        { t: 4, dur: 0.9, note: 'E5' },
        { t: 5, dur: 0.9, note: 'E5' },
        { t: 6, dur: 1.8, note: 'E5' },
        // 第 3 小節：D D D -
        { t: 8, dur: 0.9, note: 'D5' },
        { t: 9, dur: 0.9, note: 'D5' },
        { t: 10, dur: 1.8, note: 'D5' },
        // 第 4 小節：E G G -
        { t: 12, dur: 0.9, note: 'E5' },
        { t: 13, dur: 0.9, note: 'G5' },
        { t: 14, dur: 1.8, note: 'G5' },
        // 第 5 小節：E D C D
        { t: 16, dur: 0.9, note: 'E5' },
        { t: 17, dur: 0.9, note: 'D5' },
        { t: 18, dur: 0.9, note: 'C5' },
        { t: 19, dur: 0.9, note: 'D5' },
        // 第 6 小節：E E E E
        { t: 20, dur: 0.9, note: 'E5' },
        { t: 21, dur: 0.9, note: 'E5' },
        { t: 22, dur: 0.9, note: 'E5' },
        { t: 23, dur: 0.9, note: 'E5' },
        // 第 7 小節：D D E D
        { t: 24, dur: 0.9, note: 'D5' },
        { t: 25, dur: 0.9, note: 'D5' },
        { t: 26, dur: 0.9, note: 'E5' },
        { t: 27, dur: 0.9, note: 'D5' },
        // 第 8 小節：C - - -
        { t: 28, dur: 3.8, note: 'C5' }
      ],
      harmony: lambAccomp.harmony,
      bass: lambAccomp.bass,
      drums: buildDrums(8, 'bouncy', 0)
    },
    {
      id: 'bee',
      title: '小蜜蜂',
      bpm: 110,
      totalBeats: 64,
      melody: [
        // 第 1 小節：G E E -
        { t: 0, dur: 0.9, note: 'G5' },
        { t: 1, dur: 0.9, note: 'E5' },
        { t: 2, dur: 1.8, note: 'E5' },
        // 第 2 小節：F D D -
        { t: 4, dur: 0.9, note: 'F5' },
        { t: 5, dur: 0.9, note: 'D5' },
        { t: 6, dur: 1.8, note: 'D5' },
        // 第 3 小節：C D E F
        { t: 8, dur: 0.9, note: 'C5' },
        { t: 9, dur: 0.9, note: 'D5' },
        { t: 10, dur: 0.9, note: 'E5' },
        { t: 11, dur: 0.9, note: 'F5' },
        // 第 4 小節：G G G -
        { t: 12, dur: 0.9, note: 'G5' },
        { t: 13, dur: 0.9, note: 'G5' },
        { t: 14, dur: 1.8, note: 'G5' },
        // 第 5 小節：G E E -
        { t: 16, dur: 0.9, note: 'G5' },
        { t: 17, dur: 0.9, note: 'E5' },
        { t: 18, dur: 1.8, note: 'E5' },
        // 第 6 小節：F D D -
        { t: 20, dur: 0.9, note: 'F5' },
        { t: 21, dur: 0.9, note: 'D5' },
        { t: 22, dur: 1.8, note: 'D5' },
        // 第 7 小節：C E G G
        { t: 24, dur: 0.9, note: 'C5' },
        { t: 25, dur: 0.9, note: 'E5' },
        { t: 26, dur: 0.9, note: 'G5' },
        { t: 27, dur: 0.9, note: 'G5' },
        // 第 8 小節：E - - -
        { t: 28, dur: 3.6, note: 'E5' },
        // 第 9 小節：D D D D
        { t: 32, dur: 0.9, note: 'D5' },
        { t: 33, dur: 0.9, note: 'D5' },
        { t: 34, dur: 0.9, note: 'D5' },
        { t: 35, dur: 0.9, note: 'D5' },
        // 第 10 小節：D E F -
        { t: 36, dur: 0.9, note: 'D5' },
        { t: 37, dur: 0.9, note: 'E5' },
        { t: 38, dur: 1.8, note: 'F5' },
        // 第 11 小節：E E E E
        { t: 40, dur: 0.9, note: 'E5' },
        { t: 41, dur: 0.9, note: 'E5' },
        { t: 42, dur: 0.9, note: 'E5' },
        { t: 43, dur: 0.9, note: 'E5' },
        // 第 12 小節：E F G -
        { t: 44, dur: 0.9, note: 'E5' },
        { t: 45, dur: 0.9, note: 'F5' },
        { t: 46, dur: 1.8, note: 'G5' },
        // 第 13 小節：G E E -
        { t: 48, dur: 0.9, note: 'G5' },
        { t: 49, dur: 0.9, note: 'E5' },
        { t: 50, dur: 1.8, note: 'E5' },
        // 第 14 小節：F D D -
        { t: 52, dur: 0.9, note: 'F5' },
        { t: 53, dur: 0.9, note: 'D5' },
        { t: 54, dur: 1.8, note: 'D5' },
        // 第 15 小節：C E G G
        { t: 56, dur: 0.9, note: 'C5' },
        { t: 57, dur: 0.9, note: 'E5' },
        { t: 58, dur: 0.9, note: 'G5' },
        { t: 59, dur: 0.9, note: 'G5' },
        // 第 16 小節：C - - -
        { t: 60, dur: 3.8, note: 'C5' }
      ],
      harmony: beeAccomp.harmony,
      bass: beeAccomp.bass,
      drums: buildDrums(16, 'bouncy', 0)
    },
    {
      id: 'ode',
      title: '歡樂頌',
      bpm: 100,
      totalBeats: 32,
      melody: [
        // 第 1 小節：E E F G
        { t: 0, dur: 0.9, note: 'E5' },
        { t: 1, dur: 0.9, note: 'E5' },
        { t: 2, dur: 0.9, note: 'F5' },
        { t: 3, dur: 0.9, note: 'G5' },
        // 第 2 小節：G F E D
        { t: 4, dur: 0.9, note: 'G5' },
        { t: 5, dur: 0.9, note: 'F5' },
        { t: 6, dur: 0.9, note: 'E5' },
        { t: 7, dur: 0.9, note: 'D5' },
        // 第 3 小節：C C D E
        { t: 8, dur: 0.9, note: 'C5' },
        { t: 9, dur: 0.9, note: 'C5' },
        { t: 10, dur: 0.9, note: 'D5' },
        { t: 11, dur: 0.9, note: 'E5' },
        // 第 4 小節：E. D D -
        { t: 12, dur: 1.4, note: 'E5' },
        { t: 13.5, dur: 0.45, note: 'D5' },
        { t: 14, dur: 1.8, note: 'D5' },
        // 第 5 小節：E E F G
        { t: 16, dur: 0.9, note: 'E5' },
        { t: 17, dur: 0.9, note: 'E5' },
        { t: 18, dur: 0.9, note: 'F5' },
        { t: 19, dur: 0.9, note: 'G5' },
        // 第 6 小節：G F E D
        { t: 20, dur: 0.9, note: 'G5' },
        { t: 21, dur: 0.9, note: 'F5' },
        { t: 22, dur: 0.9, note: 'E5' },
        { t: 23, dur: 0.9, note: 'D5' },
        // 第 7 小節：C C D E
        { t: 24, dur: 0.9, note: 'C5' },
        { t: 25, dur: 0.9, note: 'C5' },
        { t: 26, dur: 0.9, note: 'D5' },
        { t: 27, dur: 0.9, note: 'E5' },
        // 第 8 小節：D. C C -
        { t: 28, dur: 1.4, note: 'D5' },
        { t: 29.5, dur: 0.45, note: 'C5' },
        { t: 30, dur: 1.8, note: 'C5' }
      ],
      harmony: odeAccomp.harmony,
      bass: odeAccomp.bass,
      drums: buildDrums(8, 'gentle', 2)
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SONG_LIST;
  } else {
    root.SONG_LIST = SONG_LIST;
  }
})(typeof window !== 'undefined' ? window : globalThis);