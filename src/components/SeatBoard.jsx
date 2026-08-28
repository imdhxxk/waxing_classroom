import SeatCell from './SeatCell'

function desksFrom(seats) {
  const map = new Map()

  seats.forEach((seat) => {
    const key = `${seat.row}-${seat.col}`

    if (!map.has(key)) {
      map.set(key, {
        row: seat.row,
        col: seat.col,
        seats: [],
      })
    }

    map.get(key).seats.push(seat)
  })

  return [...map.values()].map(
    (desk) => ({
      ...desk,
      seats: desk.seats.sort(
        (a, b) =>
          a.side - b.side,
      ),
    }),
  )
}

export default function SeatBoard({
  rows,
  cols,
  seats,
  showLabels,
  seatSize,
  zoom,
  selectedIds,
  dragId,
  overId,
  peelingIds,
  onPeel,
  onPointerDown,
  onPointerEnter,
  onSelect,
}) {
  const visible = seats.filter(
    (seat) => !seat.disabled,
  )

  const desks = desksFrom(visible)

  const deskWidth =
    seatSize * 2 + 10

  return (
    <div
      className="board-stage"
      style={{ zoom }}
    >
      <div className="teacher-desk">
        선생님 자리
      </div>

      <div
        className="seat-grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, ${deskWidth}px)`,
          gridTemplateRows: `repeat(${rows}, ${seatSize}px)`,
        }}
      >
        {desks.map((desk) => (
          <div
            key={`${desk.row}-${desk.col}`}
            className="desk"
            style={{
              gridColumn:
                desk.col + 1,
              gridRow:
                desk.row + 1,
            }}
          >
            {desk.seats.map(
              (seat) => (
                <div
                  key={seat.id}
                  className="seat-slot"
                  onPointerEnter={() =>
                    onPointerEnter(
                      seat.id,
                    )
                  }
                >
                  <SeatCell
                    seat={seat}
                    showLabel={
                      showLabels
                    }
                    seatSize={
                      seatSize
                    }
                    selected={selectedIds.includes(
                      seat.id,
                    )}
                    isDropTarget={
                      Boolean(
                        dragId,
                      ) &&
                      overId ===
                        seat.id &&
                      dragId !==
                        seat.id
                    }
                    isDragging={
                      dragId ===
                      seat.id
                    }
                    isPeeling={peelingIds.includes(
                      seat.id,
                    )}
                    gelColor={
                      seat.gelColor
                    }
                    onPeel={onPeel}
                    onPointerDown={
                      onPointerDown
                    }
                    onSelect={onSelect}
                  />
                </div>
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  )
}