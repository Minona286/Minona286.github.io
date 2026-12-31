(() => {
  let rows = 8;
  let cols = 8;
  let board = [];
  let mode = 'sandbox'; // sandbox | rules | mutate | spawn
  let selectedCell = null;
  let legalMoves = [];
  let mutateTarget = null;
  let spawnPieceId = 'wQ';

  const BASE_PIECES = [
    { id: 'wK', name: 'Белый Король', color: 'white', symbol: '♔' },
    { id: 'wQ', name: 'Белый Ферзь', color: 'white', symbol: '♕' },
    { id: 'wR', name: 'Белая Ладья', color: 'white', symbol: '♖' },
    { id: 'wB', name: 'Белый Слон', color: 'white', symbol: '♗' },
    { id: 'wN', name: 'Белый Конь', color: 'white', symbol: '♘' },
    { id: 'wP', name: 'Белая Пешка', color: 'white', symbol: '♙' },
    { id: 'bK', name: 'Чёрный Король', color: 'black', symbol: '♚' },
    { id: 'bQ', name: 'Чёрный Ферзь', color: 'black', symbol: '♛' },
    { id: 'bR', name: 'Чёрная Ладья', color: 'black', symbol: '♜' },
    { id: 'bB', name: 'Чёрный Слон', color: 'black', symbol: '♝' },
    { id: 'bN', name: 'Чёрный Конь', color: 'black', symbol: '♞' },
    { id: 'bP', name: 'Чёрная Пешка', color: 'black', symbol: '♟' }
  ];

  let customPieces = JSON.parse(localStorage.getItem('memechess_custom') || '[]');
  let customSkins = JSON.parse(localStorage.getItem('memechess_skins') || '{}');

  function getAllPieces() {
    return [...BASE_PIECES, ...customPieces];
  }

  function findPieceDef(id) {
    return getAllPieces().find(p => p.id === id) || BASE_PIECES[0];
  }

  function initBoard() {
    rows = 8;
    cols = 8;
    board = Array.from({ length: rows }, () => Array(cols).fill(null));

    const backBlack = ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'];
    const backWhite = ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR'];

    for (let c = 0; c < 8; c++) {
      board[0][c] = { id: backBlack[c] };
      board[1][c] = { id: 'bP' };
      board[6][c] = { id: 'wP' };
      board[7][c] = { id: backWhite[c] };
    }
    selectedCell = null;
    legalMoves = [];
    renderAll();
  }

  function resizeBoard(newRows, newCols) {
    if (newRows < 4 || newRows > 20 || newCols < 4 || newCols > 20) return;
    const next = Array.from({ length: newRows }, (_, r) =>
      Array.from({ length: newCols }, (_, c) => (board[r] && board[r][c] ? board[r][c] : null))
    );
    rows = newRows;
    cols = newCols;
    board = next;
    selectedCell = null;
    legalMoves = [];
    renderAll();
    SoundFX.click();
  }

  // Расчёт ходов для режима "По правилам"
  function computeMoves(r, c) {
    const cellObj = board[r][c];
    if (!cellObj) return [];
    const def = findPieceDef(cellObj.id);
    const results = [];

    // Если фигура кастомная с сеткой
    if (def.isCustom && Array.isArray(def.moves)) {
      const maxSteps = def.physics === 'slide' ? Math.max(rows, cols) : 1;

      def.moves.forEach(m => {
        for (let step = 1; step <= maxSteps; step++) {
          const nr = r + m.dr * step;
          const nc = c + m.dc * step;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) break;

          const target = board[nr][nc];
          const targetDef = target ? findPieceDef(target.id) : null;
          const isInvincible = targetDef && targetDef.special === 'invincible';
          const isAlly = targetDef && targetDef.color === def.color && def.special !== 'friendly_fire';

          if (m.type === 'green') {
            if (!target) {
              results.push({ r: nr, c: nc, type: 'green' });
            } else {
              if (!isAlly && !isInvincible) {
                results.push({ r: nr, c: nc, type: 'green', capture: { r: nr, c: nc } });
              }
              if (def.physics === 'slide') break;
            }
          } else if (m.type === 'blue') {
            if (!target) {
              results.push({ r: nr, c: nc, type: 'blue' });
            } else if (def.physics === 'slide') {
              break;
            }
          } else if (m.type === 'red') {
            if (target) {
              if (!isAlly && !isInvincible) {
                results.push({ r: nr, c: nc, type: 'red', capture: { r: nr, c: nc } });
              }
              if (def.physics === 'slide') break;
            }
          } else if (m.type === 'orange') {
            // Прыжок на пустую клетку, но убийство фигуры по смещению killDr, killDc
            if (!target) {
              const kr = nr + (m.killDr || 0);
              const kc = nc + (m.killDc || 0);
              if (kr >= 0 && kr < rows && kc >= 0 && kc < cols && board[kr][kc]) {
                const victimDef = findPieceDef(board[kr][kc].id);
                const victimInv = victimDef.special === 'invincible';
                const victimAlly = victimDef.color === def.color && def.special !== 'friendly_fire';
                if (!victimAlly && !victimInv) {
                  results.push({ r: nr, c: nc, type: 'orange', capture: { r: kr, c: kc } });
                }
              }
            } else if (def.physics === 'slide') {
              break;
            }
          } else if (m.type === 'yellow') {
            if (!target || (!isAlly && !isInvincible)) {
              results.push({ r: nr, c: nc, type: 'yellow', explode: true });
            }
            if (target && def.physics === 'slide') break;
          }
        }
      });
      return results;
    }

    // Стандартные шахматные фигуры (упрощённо для любого размера доски)
    const dir = def.color === 'white' ? -1 : 1;
    const isEnemy = (tr, tc) => {
      const t = board[tr][tc];
      if (!t) return false;
      const td = findPieceDef(t.id);
      return td.color !== def.color && td.special !== 'invincible';
    };
    const isEmpty = (tr, tc) => !board[tr][tc];
    const inBounds = (tr, tc) => tr >= 0 && tr < rows && tc >= 0 && tc < cols;

    const addRay = (dirs, maxLen = Math.max(rows, cols)) => {
      dirs.forEach(([dr, dc]) => {
        for (let s = 1; s <= maxLen; s++) {
          const nr = r + dr * s;
          const nc = c + dc * s;
          if (!inBounds(nr, nc)) break;
          if (isEmpty(nr, nc)) {
            results.push({ r: nr, c: nc, type: 'green' });
          } else {
            if (isEnemy(nr, nc)) results.push({ r: nr, c: nc, type: 'red', capture: { r: nr, c: nc } });
            break;
          }
        }
      });
    };

    const baseType = def.id.slice(1);
    if (baseType === 'P') {
      if (inBounds(r + dir, c) && isEmpty(r + dir, c)) {
        results.push({ r: r + dir, c, type: 'blue' });
        if (inBounds(r + dir * 2, c) && isEmpty(r + dir * 2, c)) {
          results.push({ r: r + dir * 2, c, type: 'blue' });
        }
      }
      [-1, 1].forEach(dc => {
        if (inBounds(r + dir, c + dc) && isEnemy(r + dir, c + dc)) {
          results.push({ r: r + dir, c: c + dc, type: 'red', capture: { r: r + dir, c: c + dc } });
        }
      });
    } else if (baseType === 'R') {
      addRay([[1,0],[-1,0],[0,1],[0,-1]]);
    } else if (baseType === 'B') {
      addRay([[1,1],[1,-1],[-1,1],[-1,-1]]);
    } else if (baseType === 'Q') {
      addRay([[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]);
    } else if (baseType === 'K') {
      addRay([[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]], 1);
    } else if (baseType === 'N') {
      [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => {
        const nr = r + dr, nc = c + dc;
        if (!inBounds(nr, nc)) return;
        if (isEmpty(nr, nc)) results.push({ r: nr, c: nc, type: 'green' });
        else if (isEnemy(nr, nc)) results.push({ r: nr, c: nc, type: 'red', capture: { r: nr, c: nc } });
      });
    }
    return results;
  }

  function handleCellClick(r, c) {
    // Режим спавна
    if (mode === 'spawn') {
      board[r][c] = { id: spawnPieceId };
      SoundFX.move();
      renderBoard();
      return;
    }

    // Режим мутации
    if (mode === 'mutate') {
      if (!board[r][c]) return;
      mutateTarget = { r, c };
      openMutateModal();
      return;
    }

    // Режим Хаос (двигать куда угодно)
    if (mode === 'sandbox') {
      if (!selectedCell) {
        if (board[r][c]) {
          selectedCell = { r, c };
          SoundFX.click();
          renderBoard();
        }
      } else {
        if (selectedCell.r === r && selectedCell.c === c) {
          selectedCell = null;
          renderBoard();
          return;
        }
        const captured = Boolean(board[r][c]);
        board[r][c] = board[selectedCell.r][selectedCell.c];
        board[selectedCell.r][selectedCell.c] = null;
        selectedCell = null;
        captured ? SoundFX.capture() : SoundFX.move();
        renderBoard();
      }
      return;
    }

    // Режим По правилам
    if (mode === 'rules') {
      if (selectedCell) {
        const move = legalMoves.find(m => m.r === r && m.c === c);
        if (move) {
          executeRuleMove(selectedCell.r, selectedCell.c, move);
          selectedCell = null;
          legalMoves = [];
          renderBoard();
          return;
        }
      }
      if (board[r][c]) {
        selectedCell = { r, c };
        legalMoves = computeMoves(r, c);
        SoundFX.click();
      } else {
        selectedCell = null;
        legalMoves = [];
      }
      renderBoard();
    }
  }

  function executeRuleMove(fromR, fromC, move) {
    const movingPiece = board[fromR][fromC];
    const def = findPieceDef(movingPiece.id);
    let didCapture = false;

    // Если есть цель взятия (включая оранжевое взятие со смещением)
    if (move.capture) {
      board[move.capture.r][move.capture.c] = null;
      didCapture = true;
    } else if (board[move.r][move.c]) {
      didCapture = true;
    }

    board[move.r][move.c] = movingPiece;
    board[fromR][fromC] = null;

    // Жёлтый взрыв 3x3
    if (move.explode || (didCapture && def.trigger === 'explode')) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const er = move.r + dr, ec = move.c + dc;
          if (er >= 0 && er < rows && ec >= 0 && ec < cols && board[er][ec]) {
            const vic = findPieceDef(board[er][ec].id);
            if (vic.special !== 'invincible') board[er][ec] = null;
          }
        }
      }
      SoundFX.explode();
      return;
    }

    // Триггер клонирования
    if (def.trigger === 'clone') {
      board[fromR][fromC] = { id: movingPiece.id };
    }

    // Триггер превращения в ферзя
    if (didCapture && def.trigger === 'queen') {
      board[move.r][move.c] = { id: 'wQ' };
      SoundFX.mutate();
      return;
    }

    didCapture ? SoundFX.capture() : SoundFX.move();
  }

  function renderPieceVisual(def) {
    const imgSrc = def.image || customSkins[def.id];
    if (imgSrc) {
      return `<img src="${imgSrc}" alt="${def.name}" />`;
    }
    const cls = def.color === 'white' ? 'white-sym' : 'black-sym';
    return `<span class="sym ${cls}">${def.symbol}</span>`;
  }

  function renderBoard() {
    const boardEl = document.getElementById('board');
    boardEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    boardEl.innerHTML = '';

    document.getElementById('boardSizeLabel').textContent = `${rows} × ${cols}`;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = document.createElement('div');
        const isLight = (r + c) % 2 === 0;
        cell.className = 'cell ' + (isLight ? 'light' : 'dark');

        if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
          cell.classList.add('selected');
        }

        const cellData = board[r][c];
        if (cellData) {
          const def = findPieceDef(cellData.id);
          const pDiv = document.createElement('div');
          pDiv.className = 'piece ' + (def.color === 'white' ? 'white-sym' : 'black-sym');
          pDiv.innerHTML = renderPieceVisual(def);
          cell.appendChild(pDiv);
        }

        const hint = legalMoves.find(m => m.r === r && m.c === c);
        if (hint) {
          const dot = document.createElement('div');
          dot.className = `hint-dot hint-${hint.type}`;
          cell.appendChild(dot);
        }

        cell.addEventListener('click', () => handleCellClick(r, c));
        boardEl.appendChild(cell);
      }
    }
  }

  function renderSpawnPalette() {
    const pal = document.getElementById('spawnPalette');
    pal.innerHTML = '';
    getAllPieces().forEach(p => {
      const item = document.createElement('button');
      item.className = 'palette-item' + (spawnPieceId === p.id ? ' selected' : '');
      item.innerHTML = renderPieceVisual(p);
      item.title = p.name;
      item.addEventListener('click', () => {
        spawnPieceId = p.id;
        renderSpawnPalette();
        SoundFX.click();
      });
      pal.appendChild(item);
    });
  }

  function openMutateModal() {
    const grid = document.getElementById('mutateGrid');
    grid.innerHTML = '';
    getAllPieces().forEach(p => {
      const btn = document.createElement('button');
      btn.className = 'piece-choice';
      btn.innerHTML = `${renderPieceVisual(p)}<span>${p.name}</span>`;
      btn.addEventListener('click', () => {
        if (mutateTarget) {
          board[mutateTarget.r][mutateTarget.c] = { id: p.id };
          SoundFX.mutate();
          renderBoard();
        }
        document.getElementById('mutateModal').classList.add('hidden');
      });
      grid.appendChild(btn);
    });
    document.getElementById('mutateModal').classList.remove('hidden');
  }

  function openTexturesModal() {
    const list = document.getElementById('texturesList');
    list.innerHTML = '';
    BASE_PIECES.forEach(p => {
      const card = document.createElement('label');
      card.className = 'tex-item';
      card.innerHTML = `
        <div style="font-size:26px;height:34px;display:flex;align-items:center;">${renderPieceVisual(p)}</div>
        <span>${p.name}</span>
        <input type="file" accept="image/*" hidden />
      `;
      const input = card.querySelector('input');
      input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          customSkins[p.id] = ev.target.result;
          localStorage.setItem('memechess_skins', JSON.stringify(customSkins));
          openTexturesModal();
          renderAll();
          SoundFX.mutate();
        };
        reader.readAsDataURL(file);
      });
      list.appendChild(card);
    });
    document.getElementById('texturesModal').classList.remove('hidden');
  }

  function renderAll() {
    renderBoard();
    renderSpawnPalette();
  }

  // Привязка кнопок
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      selectedCell = null;
      legalMoves = [];
      document.getElementById('spawnPalette').classList.toggle('hidden', mode !== 'spawn');
      renderBoard();
      SoundFX.click();
    });
  });

  document.getElementById('btnRowPlus').addEventListener('click', () => resizeBoard(rows + 1, cols));
  document.getElementById('btnRowMinus').addEventListener('click', () => resizeBoard(rows - 1, cols));
  document.getElementById('btnColPlus').addEventListener('click', () => resizeBoard(rows, cols + 1));
  document.getElementById('btnColMinus').addEventListener('click', () => resizeBoard(rows, cols - 1));
  document.getElementById('btnReset').addEventListener('click', () => { initBoard(); SoundFX.click(); });

  document.getElementById('btnDeletePiece').addEventListener('click', () => {
    if (mutateTarget) {
      board[mutateTarget.r][mutateTarget.c] = null;
      SoundFX.capture();
      renderBoard();
    }
    document.getElementById('mutateModal').classList.add('hidden');
  });

  document.getElementById('btnOpenCreator').addEventListener('click', () => {
    document.getElementById('creatorModal').classList.remove('hidden');
    SoundFX.click();
  });

  document.getElementById('btnOpenTextures').addEventListener('click', () => {
    openTexturesModal();
    SoundFX.click();
  });

  document.getElementById('btnClearTextures').addEventListener('click', () => {
    customSkins = {};
    localStorage.removeItem('memechess_skins');
    openTexturesModal();
    renderAll();
    SoundFX.click();
  });

  // Режим съёмки (скрытие интерфейса)
  document.getElementById('btnHideUI').addEventListener('click', () => {
    document.querySelector('.topbar').classList.add('hidden');
    document.querySelector('.mode-bar').classList.add('hidden');
    document.querySelector('.board-controls').classList.add('hidden');
    document.querySelector('.bottombar').classList.add('hidden');
    document.getElementById('spawnPalette').classList.add('hidden');
    document.getElementById('btnShowUI').classList.remove('hidden');
  });

  document.getElementById('btnShowUI').addEventListener('click', () => {
    document.querySelector('.topbar').classList.remove('hidden');
    document.querySelector('.mode-bar').classList.remove('hidden');
    document.querySelector('.board-controls').classList.remove('hidden');
    document.querySelector('.bottombar').classList.remove('hidden');
    if (mode === 'spawn') document.getElementById('spawnPalette').classList.remove('hidden');
    document.getElementById('btnShowUI').classList.add('hidden');
  });

  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close).classList.add('hidden');
      SoundFX.click();
    });
  });

  // Инициализация визуального конструктора
  PieceCreator.init((newPiece) => {
    customPieces.push(newPiece);
    localStorage.setItem('memechess_custom', JSON.stringify(customPieces));
    spawnPieceId = newPiece.id;
    renderAll();
  });

  initBoard();
})();
