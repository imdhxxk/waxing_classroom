import { useEffect, useMemo, useRef, useState } from 'react'
import LeftPanel from './components/LeftPanel'
import RightPanel from './components/RightPanel'
import SeatBoard from './components/SeatBoard'
import HelpModal from './components/HelpModal'
import {
  GROUP_COLORS,
  PAIR_SIZE,
  assignOccupants,
  buildOccupants,
  createGrid,
  deskCapacity,
  resizeGrid,
} from './lib/seating'

const PRESETS = [
  { label: '4행 × 2열 (2명씩)', rows: 4, cols: 2 },
  { label: '4행 × 4열 (2명씩)', rows: 4, cols: 4 },
  { label: '5행 × 4열 (2명씩)', rows: 5, cols: 4 },
  { label: '4행 × 6열 (2명씩)', rows: 4, cols: 6 },
]

function applySeatCount(seats, count) {
  return seats.map((seat, index) => ({
    ...seat,
    disabled: index >= count,
    occupant: index >= count ? null : seat.occupant,
    peeled: index >= count ? false : seat.peeled,
    groupId: index >= count ? null : seat.groupId,
  }))
}

function withGelColors(seats, groups) {
  return seats.map((seat, index) => {
    const group = groups.find((item) => item.id === seat.groupId)

    return {
      ...seat,
      gelColor:
        group?.color ||
        GROUP_COLORS[index % GROUP_COLORS.length].color,
    }
  })
}

export default function App() {
  const [mode, setMode] = useState('number')

  const [rawText, setRawText] = useState(
    '1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16',
  )

  const [excludedText, setExcludedText] = useState('')
  const [fallbackCount, setFallbackCount] = useState(16)

  const [rows, setRows] = useState(4)
  const [cols, setCols] = useState(2)
  const [seatCount, setSeatCount] = useState(16)

  const [strategy, setStrategy] = useState('random')

  const [seats, setSeats] = useState(() =>
    applySeatCount(createGrid(4, 2), 16),
  )

  const [groups, setGroups] = useState(GROUP_COLORS)
  const [selectedIds, setSelectedIds] = useState([])

  const [showLabels, setShowLabels] = useState(true)
  const [seatSize, setSeatSize] = useState(118)
  const [zoom, setZoom] = useState(1)

  const [helpOpen, setHelpOpen] = useState(false)
  const [peelingIds, setPeelingIds] = useState([])

  const [dragId, setDragId] = useState(null)
  const [overId, setOverId] = useState(null)

  const [toast, setToast] = useState('')

  const dragOrigin = useRef(null)
  const dragState = useRef({
    dragId: null,
    overId: null,
  })

  const peelTimer = useRef(null)

  const occupants = useMemo(
    () =>
      buildOccupants(
        mode,
        rawText,
        excludedText,
        fallbackCount,
      ),
    [mode, rawText, excludedText, fallbackCount],
  )

  const maxSeats = deskCapacity(rows, cols, PAIR_SIZE)

  const actualSeatCount = Math.min(seatCount, maxSeats)

  const painted = withGelColors(seats, groups)

  /*
   * 행/열 변경
   * 기존 학생 배치를 최대한 유지하고,
   * 새로 생긴 자리는 빈자리로 만든다.
   */
  useEffect(() => {
    setSeats((prev) => {
      const resized = resizeGrid(prev, rows, cols)
      return applySeatCount(
        resized,
        Math.min(seatCount, deskCapacity(rows, cols)),
      )
    })
  }, [rows, cols])

  /*
   * 자리 수 변경
   */
  useEffect(() => {
    setSeats((prev) =>
      applySeatCount(
        prev,
        Math.min(seatCount, deskCapacity(rows, cols)),
      ),
    )
  }, [seatCount, rows, cols])

  function showToast(message) {
    setToast(message)

    window.setTimeout(() => {
      setToast('')
    }, 2400)
  }

  /*
   * 자동 자리 배치
   */
  function place(nextStrategy = strategy) {
    if (!occupants.length) {
      showToast('번호 또는 이름을 먼저 입력해 주세요.')
      return null
    }

    const next = assignOccupants(
      applySeatCount(seats, actualSeatCount),
      occupants,
      nextStrategy,
    )

    setSeats(next)
    setSelectedIds([])

    return next
  }

  /*
   * 왁싱 젤 뜯기
   */
  function peelIds(ids) {
    const unique = [...new Set(ids)].filter(Boolean)

    if (!unique.length) return

    setPeelingIds(unique)

    window.clearTimeout(peelTimer.current)

    peelTimer.current = window.setTimeout(() => {
      setSeats((prev) =>
        prev.map((seat) =>
          unique.includes(seat.id)
            ? {
                ...seat,
                peeled: true,
              }
            : seat,
        ),
      )

      setPeelingIds([])
    }, 680)
  }

  /*
   * 전체 뽑기
   */
  function startDraw() {
    const assigned = seats.some(
      (seat) =>
        seat.occupant &&
        !seat.disabled,
    )

    const source = assigned
      ? seats
      : place(strategy)

    if (!source) return

    const remaining = source
      .filter(
        (seat) =>
          seat.occupant &&
          !seat.peeled &&
          !seat.disabled,
      )
      .map((seat) => seat.id)

    if (!remaining.length) {
      showToast(
        '이미 모든 왁싱 젤을 뜯었어요. 초기화 후 다시 뽑아 보세요.',
      )
      return
    }

    peelIds(remaining)
  }

  /*
   * 초기화
   */
  function resetBoard() {
    setSeats((prev) =>
      prev.map((seat) => ({
        ...seat,
        occupant: null,
        peeled: false,
        groupId: null,
      })),
    )

    setPeelingIds([])
    setSelectedIds([])
  }

  /*
   * 개별 젤 뜯기
   */
  function onPeel(id) {
    peelIds([id])
  }

  /*
   * 자리 선택
   */
  function onSelect(seat) {
    if (
      dragOrigin.current &&
      Math.hypot(
        dragOrigin.current.dx,
        dragOrigin.current.dy,
      ) > 8
    ) {
      return
    }

    setSelectedIds((prev) =>
      prev.includes(seat.id)
        ? prev.filter((id) => id !== seat.id)
        : [...prev, seat.id],
    )
  }

  /*
   * 드래그 시작
   */
  function onPointerDown(event, seat) {
    if (seat.disabled || event.button !== 0) return

    /*
     * 젤을 누른 경우에는 자리 드래그가 시작되지 않음
     */
    if (event.target.closest('.gel')) return

    dragOrigin.current = {
      id: seat.id,
      x: event.clientX,
      y: event.clientY,
      dx: 0,
      dy: 0,
    }

    dragState.current = {
      dragId: seat.id,
      overId: seat.id,
    }

    setDragId(seat.id)
    setOverId(seat.id)
  }

  function onPointerMove(event) {
    if (!dragOrigin.current) return

    dragOrigin.current.dx =
      event.clientX - dragOrigin.current.x

    dragOrigin.current.dy =
      event.clientY - dragOrigin.current.y
  }

  /*
   * 다른 자리 위로 이동
   */
  function onPointerEnter(id) {
    if (!dragState.current.dragId) return

    dragState.current.overId = id
    setOverId(id)
  }

  /*
   * 두 자리의 학생 정보 교환
   */
  function swapSeats(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return

    setSeats((prev) => {
      const from = prev.find(
        (seat) => seat.id === fromId,
      )

      const to = prev.find(
        (seat) => seat.id === toId,
      )

      if (
        !from ||
        !to ||
        from.disabled ||
        to.disabled
      ) {
        return prev
      }

      return prev.map((seat) => {
        if (seat.id === fromId) {
          return {
            ...seat,
            occupant: to.occupant,
            peeled: to.peeled,
            groupId: to.groupId,
          }
        }

        if (seat.id === toId) {
          return {
            ...seat,
            occupant: from.occupant,
            peeled: from.peeled,
            groupId: from.groupId,
          }
        }

        return seat
      })
    })
  }

  function onPointerUp() {
    const {
      dragId: fromId,
      overId: toId,
    } = dragState.current

    if (
      fromId &&
      toId &&
      fromId !== toId
    ) {
      swapSeats(fromId, toId)
    }

    dragState.current = {
      dragId: null,
      overId: null,
    }

    setDragId(null)
    setOverId(null)

    window.setTimeout(() => {
      dragOrigin.current = null
    }, 0)
  }

  /*
   * 행/열 변경
   *
   * 기존 자리 수보다 줄어드는 경우에는
   * 현재 자리 수를 자동으로 최대값에 맞춘다.
   */
  function changeGrid(nextRows, nextCols) {
    const safeRows = Math.max(1, nextRows)
    const safeCols = Math.max(1, nextCols)

    const nextMax = deskCapacity(
      safeRows,
      safeCols,
    )

    setRows(safeRows)
    setCols(safeCols)

    setSeatCount((prev) =>
      Math.min(prev, nextMax),
    )
  }

  /*
   * JSON 저장
   */
  function exportLayout() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            mode,
            rawText,
            excludedText,
            rows,
            cols,
            seatCount,
            seats,
            groups,
          },
          null,
          2,
        ),
      ],
      {
        type: 'application/json',
      },
    )

    const url =
      URL.createObjectURL(blob)

    const link =
      document.createElement('a')

    link.href = url
    link.download =
      'waxing-seating.json'

    link.click()

    URL.revokeObjectURL(url)
  }

  /*
   * 이미지 저장
   */
  function exportImage() {
    const board =
      document.querySelector(
        '.board-stage',
      )

    if (!board) return

    const width =
      Math.ceil(board.scrollWidth)

    const height =
      Math.ceil(board.scrollHeight)

    const svg = `
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="${width}"
        height="${height}"
      >
        <foreignObject
          width="100%"
          height="100%"
        >
          ${new XMLSerializer().serializeToString(
            board,
          )}
        </foreignObject>
      </svg>
    `

    const blob = new Blob(
      [svg],
      {
        type: 'image/svg+xml',
      },
    )

    const url =
      URL.createObjectURL(blob)

    const link =
      document.createElement('a')

    link.href = url
    link.download =
      'waxing-seating.svg'

    link.click()

    URL.revokeObjectURL(url)
  }

  /*
   * 특정 모둠에 선택된 자리를 배정
   */
  function assignSelectedToGroup(groupId) {
    if (!selectedIds.length) {
      showToast('먼저 자리를 선택해 주세요.')
      return
    }

    setSeats((prev) =>
      prev.map((seat) =>
        selectedIds.includes(seat.id)
          ? {
              ...seat,
              groupId,
            }
          : seat,
      ),
    )

    setSelectedIds([])
    showToast('모둠에 배정했어요.')
  }

  /*
   * 모둠 삭제
   *
   * 모둠을 삭제하면 해당 모둠에 있던 자리도
   * 모둠 없음 상태로 돌린다.
   */
  function removeGroup(groupId) {
    setGroups((prev) =>
      prev.filter(
        (group) => group.id !== groupId,
      ),
    )

    setSeats((prev) =>
      prev.map((seat) =>
        seat.groupId === groupId
          ? {
              ...seat,
              groupId: null,
            }
          : seat,
      ),
    )
  }

  return (
    <div
      className="app-shell"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <LeftPanel
        mode={mode}
        setMode={setMode}
        rawText={rawText}
        setRawText={setRawText}
        excludedText={excludedText}
        setExcludedText={setExcludedText}
        personnel={occupants.length}
        seatCount={actualSeatCount}
        setSeatCount={setSeatCount}
        maxSeats={maxSeats}
      />

      <main className="center">
        <header className="topbar">
          <div>
            <p className="eyebrow">
              오늘의 왁싱, 오늘의 자리!
            </p>
            <h2>
              Waxing Shop Classroom
            </h2>
          </div>

          <div className="top-actions">
            <button
              type="button"
              className="primary"
              onClick={startDraw}
            >
              자리 뽑기 시작!
            </button>

            <button
              type="button"
              onClick={resetBoard}
            >
              초기화
            </button>

            <button
              type="button"
              onClick={() =>
                setHelpOpen(true)
              }
            >
              도움말
            </button>
          </div>
        </header>

        <div className="toolbar">
          <select
            value={`${rows}x${cols}`}
            onChange={(event) => {
              const [
                nextRows,
                nextCols,
              ] =
                event.target.value
                  .split('x')
                  .map(Number)

              changeGrid(
                nextRows,
                nextCols,
              )
            }}
          >
            {!PRESETS.some(
              (preset) =>
                preset.rows === rows &&
                preset.cols === cols,
            ) && (
              <option
                value={`${rows}x${cols}`}
              >
                {rows}행 × {cols}열 (2명씩)
              </option>
            )}

            {PRESETS.map((preset) => (
              <option
                key={preset.label}
                value={`${preset.rows}x${preset.cols}`}
              >
                {preset.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={
              strategy === 'random'
                ? 'on'
                : ''
            }
            onClick={() => {
              setStrategy('random')
              place('random')
            }}
          >
            랜덤
          </button>

          <button
            type="button"
            className={
              strategy === 'front'
                ? 'on'
                : ''
            }
            onClick={() => {
              setStrategy('front')
              place('front')
            }}
          >
            앞에서부터
          </button>

          <button
            type="button"
            className={
              strategy === 'compact'
                ? 'on'
                : ''
            }
            onClick={() => {
              setStrategy('compact')
              place('compact')
            }}
          >
            빈자리 최소화
          </button>

          <button
            type="button"
            onClick={() =>
              place(strategy)
            }
          >
            자동 배치
          </button>
        </div>

        <div className="board-wrap">
          <SeatBoard
            rows={rows}
            cols={cols}
            seats={painted}
            showLabels={showLabels}
            seatSize={seatSize}
            zoom={zoom}
            selectedIds={selectedIds}
            dragId={dragId}
            overId={overId}
            peelingIds={peelingIds}
            onPeel={onPeel}
            onPointerDown={
              onPointerDown
            }
            onPointerEnter={
              onPointerEnter
            }
            onSelect={onSelect}
          />
        </div>

        <footer className="board-footer">
          <div className="footer-left">
            <button
              type="button"
              onClick={() =>
                changeGrid(
                  rows - 1,
                  cols,
                )
              }
              disabled={rows <= 1}
            >
              행 −
            </button>

            <button
              type="button"
              onClick={() =>
                changeGrid(
                  rows + 1,
                  cols,
                )
              }
            >
              행 +
            </button>

            <button
              type="button"
              onClick={() =>
                changeGrid(
                  rows,
                  cols - 1,
                )
              }
              disabled={cols <= 1}
            >
              열 −
            </button>

            <button
              type="button"
              onClick={() =>
                changeGrid(
                  rows,
                  cols + 1,
                )
              }
            >
              열 +
            </button>

            <label className="check">
              <input
                type="checkbox"
                checked={showLabels}
                onChange={(event) =>
                  setShowLabels(
                    event.target.checked,
                  )
                }
              />
              자리 번호 표시
            </label>

            <label>
              확대
              <input
                type="range"
                min="0.7"
                max="1.3"
                step="0.05"
                value={zoom}
                onChange={(event) =>
                  setZoom(
                    Number(
                      event.target.value,
                    ),
                  )
                }
              />
            </label>

            <label>
              칸 크기
              <input
                type="range"
                min="88"
                max="160"
                value={seatSize}
                onChange={(event) =>
                  setSeatSize(
                    Number(
                      event.target.value,
                    ),
                  )
                }
              />
            </label>
          </div>

          <div className="footer-right">
            <button
              type="button"
              onClick={exportLayout}
            >
              배치 저장
            </button>

            <button
              type="button"
              onClick={exportImage}
            >
              이미지 저장
            </button>

            <button
              type="button"
              onClick={() =>
                window.print()
              }
            >
              PDF 저장
            </button>
          </div>
        </footer>
      </main>

      <RightPanel
        seats={seats}
        groups={groups}
        setGroups={setGroups}
        selectedIds={selectedIds}
        assignGroup={
          assignSelectedToGroup
        }
        removeGroup={removeGroup}
        clearSelection={() =>
          setSelectedIds([])
        }
      />

      <HelpModal
        open={helpOpen}
        onClose={() =>
          setHelpOpen(false)
        }
      />

      {toast && (
        <div className="toast">
          {toast}
        </div>
      )}

      {occupants.length >
        actualSeatCount && (
        <div className="warn">
          인원({occupants.length})이
          자리({actualSeatCount})보다
          많아요. 자리를 늘리거나
          제외 번호를 확인하세요.
        </div>
      )}
    </div>
  )
}