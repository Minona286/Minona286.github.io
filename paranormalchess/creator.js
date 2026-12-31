const PieceCreator = (() => {
  const GRID_SIZE = 9;
  const CENTER = 4;

  let gridMoves = {};
  let activeCellKey = null;
  let uploadedImgData = null;

  const ARROWS = {
    '1,0': '⬇️',
    '-1,0': '⬆️',
    '0,-1': '⬅️',
    '0,1': '➡️'
  };

  function init(onSaveCallback) {
    const gridEl = document.getElementById('creatorGrid');
    const cellMenuModal = document.getElementById('cellMenuModal');
    const enPassantPicker = document.getElementById('enPassantPicker');
    const imgInput = document.getElementById('customImageInput');
    const imgPreview = document.getElementById('customImagePreview');

    renderGrid();

    imgInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        uploadedImgData = ev.target.result;
        imgPreview.src = uploadedImgData;
        imgPreview.classList.remove('hidden');
      };
      reader.readAsDataURL(file);
    });

    document.querySelectorAll('.color-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        if (!activeCellKey) return;

        if (type === 'none') {
          delete gridMoves[activeCellKey];
          enPassantPicker.classList.add('hidden');
          cellMenuModal.classList.add('hidden');
          renderGrid();
          SoundFX.click();
          return;
        }

        if (type === 'orange') {
          gridMoves[activeCellKey] = { type: 'orange', killDr: 1, killDc: 0 };
          enPassantPicker.classList.remove('hidden');
          SoundFX.click();
          return;
        }

        gridMoves[activeCellKey] = { type };
        enPassantPicker.classList.add('hidden');
        cellMenuModal.classList.add('hidden');
        renderGrid();
        SoundFX.click();
      });
    });

    document.querySelectorAll('.offset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!activeCellKey) return;
        const killDr = parseInt(btn.dataset.dr, 10);
        const killDc = parseInt(btn.dataset.dc, 10);
        gridMoves[activeCellKey] = { type: 'orange', killDr, killDc };
        enPassantPicker.classList.add('hidden');
        cellMenuModal.classList.add('hidden');
        renderGrid();
        SoundFX.click();
      });
    });

    document.getElementById('btnClearGrid').addEventListener('click', () => {
      gridMoves = {};
      renderGrid();
      SoundFX.click();
    });

    document.getElementById('btnSaveCustomPiece').addEventListener('click', () => {
      const nameInput = document.getElementById('customName');
      const name = nameInput.value.trim() || 'Мем-фигура';
      const color = document.getElementById('customColor').value;
      const size = parseInt(document.getElementById('paramSize').value, 10) || 1;
      const hp = parseInt(document.getElementById('paramHp').value, 10) || 1;
      const physics = document.getElementById('paramPhysics').value;
      const trigger = document.getElementById('paramTrigger').value;
      const special = document.getElementById('paramSpecial').value;

      const movesList = Object.entries(gridMoves).map(([key, val]) => {
        const [dr, dc] = key.split(',').map(Number);
        return {
          dr,
          dc,
          type: val.type,
          killDr: val.killDr || 0,
          killDc: val.killDc || 0
        };
      });

      const newPiece = {
        id: 'custom_' + Date.now(),
        name,
        color,
        symbol: color === 'white' ? '★' : '✦',
        image: uploadedImgData,
        isCustom: true,
        size,
        hp,
        physics,
        trigger,
        special,
        moves: movesList
      };

      onSaveCallback(newPiece);

      gridMoves = {};
      nameInput.value = '';
      uploadedImgData = null;
      imgInput.value = '';
      imgPreview.classList.add('hidden');
      renderGrid();
      document.getElementById('creatorModal').classList.add('hidden');
      SoundFX.mutate();
    });

    function renderGrid() {
      gridEl.innerHTML = '';
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const cell = document.createElement('div');
          const isLight = (r + c) % 2 === 0;
          cell.className = 'c-cell ' + (isLight ? 'light' : 'dark');

          if (r === CENTER && c === CENTER) {
            cell.classList.add('center');
            cell.textContent = '♞';
          } else {
            const dr = r - CENTER;
            const dc = c - CENTER;
            const key = `${dr},${dc}`;
            const move = gridMoves[key];

            if (move) {
              cell.classList.add('type-' + move.type);
              if (move.type === 'orange') {
                cell.textContent = ARROWS[`${move.killDr},${move.killDc}`] || '⚔️';
              } else if (move.type === 'purple') {
                cell.textContent = '🪝';
              } else if (move.type === 'cyan') {
                cell.textContent = '❄️';
              } else if (move.type === 'brown') {
                cell.textContent = '🧱';
              } else if (move.type === 'yellow') {
                cell.textContent = '💥';
              }
            }

            cell.addEventListener('click', () => {
              activeCellKey = key;
              document.getElementById('cellMenuTitle').textContent = `Клетка (${dc > 0 ? '+' + dc : dc}, ${-dr > 0 ? '+' + (-dr) : -dr})`;
              enPassantPicker.classList.add('hidden');
              cellMenuModal.classList.remove('hidden');
              SoundFX.click();
            });
          }
          gridEl.appendChild(cell);
        }
      }
    }
  }

  return { init };
})();
