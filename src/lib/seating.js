
export function parseList(text) {
  return String(text || '')
    .split(/[,，\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function normalizeNumber(value) {
  return (
    String(value)
      .trim()
      .replace(/^0+/, '') || '0'
  )
}

export function parseExcluded(text) {
  return parseList(text).map(
    normalizeNumber,
  )
}

export function buildOccupants(
  mode,
  rawText,
  excludedText,
  fallbackCount,
) {
  const excluded = new Set(
    mode === 'number'
      ? parseExcluded(
          excludedText,
        )
      : parseList(
          excludedText,
        ),
  )

  /*
   * 이름 모드
   */
  if (mode === 'name') {
    return parseList(
      rawText,
    ).filter(
      (name) =>
        !excluded.has(name),
    )
  }

  /*
   * 번호 모드
   */
  const typed =
    parseList(rawText)

  const numbers =
    typed.length > 0
      ? typed
      : Array.from(
          {
            length:
              fallbackCount,
          },
          (_, i) =>
            String(i + 1),
        )

  /*
   * 중복 번호 제거
   */
  const unique = [
    ...new Set(
      numbers.map(
        normalizeNumber,
      ),
    ),
  ]

  return unique.filter(
    (number) =>
      !excluded.has(
        normalizeNumber(
          number,
        ),
      ),
  )
}

export function shuffle(
  list,
) {
  const next = [
    ...list,
  ]

  for (
    let i =
      next.length - 1;
    i > 0;
    i -= 1
  ) {
    const j =
      Math.floor(
        Math.random() *
          (i + 1),
      )

    ;[
      next[i],
      next[j],
    ] = [
      next[j],
      next[i],
    ]
  }

  return next
}

export const PAIR_SIZE = 2

export function createGrid(
  rows,
  cols,
  pairSize = PAIR_SIZE,
) {
  const seats = []

  for (
    let row = 0;
    row < rows;
    row += 1
  ) {
    for (
      let col = 0;
      col < cols;
      col += 1
    ) {
      for (
        let side = 0;
        side < pairSize;
        side += 1
      ) {
        seats.push({
          id: `${row}-${col}-${side}`,
          row,
          col,
          side,
          occupant: null,
          peeled: false,
          groupId: null,
          disabled: false,
        })
      }
    }
  }

  return seats
}

export function labelFor(
  row,
  col,
  side = 0,
) {
  const desk = `${String.fromCharCode(
    65 + row,
  )}${col + 1}`

  return side === 0
    ? `${desk}-왼`
    : `${desk}-오`
}

export function deskCapacity(
  rows,
  cols,
  pairSize = PAIR_SIZE,
) {
  return (
    rows *
    cols *
    pairSize
  )
}

export function assignOccupants(
  seats,
  occupants,
  strategy,
) {
  /*
   * 기존 자리 상태 초기화
   */
  const next =
    seats.map((seat) => ({
      ...seat,
      occupant: null,
      peeled: false,
    }))

  /*
   * 실제 사용 가능한 자리만 가져오기
   */
  const active =
    next.filter(
      (seat) =>
        !seat.disabled,
    )

  if (
    !occupants.length ||
    !active.length
  ) {
    return next
  }

  /*
   * 학생 목록
   */
  let people = [
    ...occupants,
  ]

  /*
   * 자리 목록
   */
  let targets = [
    ...active,
  ]

  /*
   * 앞자리 순서
   *
   * A1-왼
   * A1-오
   * A2-왼
   * A2-오
   * B1-왼
   * B1-오 ...
   */
  const frontOrder = (
    a,
    b,
  ) =>
    a.row - b.row ||
    a.col - b.col ||
    a.side - b.side

  /*
   * =================================
   * 랜덤
   * =================================
   *
   * 학생도 랜덤
   * 자리도 랜덤
   */
  if (
    strategy === 'random'
  ) {
    people = shuffle(
      people,
    )

    targets = shuffle(
      targets,
    )
  }

  /*
   * =================================
   * 앞에서부터
   * =================================
   *
   * 학생 입력 순서 그대로
   * 1 → 2 → 3 → 4 ...
   *
   * 자리는 앞에서부터
   */
  else if (
    strategy === 'front'
  ) {
    people = [
      ...occupants,
    ]

    targets.sort(
      frontOrder,
    )
  }

  /*
   * =================================
   * 빈자리 최소화
   * =================================
   *
   * 자리는 앞에서부터
   * 빈자리가 뒤쪽으로 몰리도록 함.
   *
   * 대신 학생은 랜덤으로 섞음.
   */
  else if (
    strategy === 'compact'
  ) {
    people = shuffle(
      occupants,
    )

    targets.sort(
      frontOrder,
    )
  }

  /*
   * 혹시 알 수 없는 전략이 들어오면
   * 기본값은 랜덤
   */
  else {
    people = shuffle(
      people,
    )

    targets = shuffle(
      targets,
    )
  }

  /*
   * 실제 배치
   */
  const used = Math.min(
    people.length,
    targets.length,
  )

  for (
    let i = 0;
    i < used;
    i += 1
  ) {
    const seat =
      next.find(
        (item) =>
          item.id ===
          targets[i].id,
      )

    if (seat) {
      seat.occupant =
        people[i]
    }
  }

  return next
}

export function resizeGrid(
  prevSeats,
  rows,
  cols,
  pairSize = PAIR_SIZE,
) {
  const map = new Map(
    prevSeats.map(
      (seat) => [
        seat.id,
        seat,
      ],
    ),
  )

  return createGrid(
    rows,
    cols,
    pairSize,
  ).map((seat) => {
    const old =
      map.get(seat.id)

    return old
      ? {
          ...old,
          row: seat.row,
          col: seat.col,
          side: seat.side,
        }
      : seat
  })
}

export const GROUP_COLORS = [
  {
    id: 'g1',
    name: '그룹 1',
    color: '#f8a8b8',
    ink: '#c2185b',
  },
  {
    id: 'g2',
    name: '그룹 2',
    color: '#ffe082',
    ink: '#f9a825',
  },
  {
    id: 'g3',
    name: '그룹 3',
    color: '#a5d6a7',
    ink: '#2e7d32',
  },
  {
    id: 'g4',
    name: '그룹 4',
    color: '#90caf9',
    ink: '#1565c0',
  },
]

