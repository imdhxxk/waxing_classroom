import { useState } from 'react'
import Mascot from './Mascot'
import { GROUP_COLORS } from '../lib/seating'

export default function RightPanel({
  seats,
  groups,
  setGroups,
  selectedIds,
  assignGroup,
  removeGroup,
  clearSelection,
}) {
  const [draft, setDraft] = useState('')

  function membersOf(groupId) {
    return seats
      .filter(
        (seat) =>
          seat.groupId === groupId &&
          seat.occupant &&
          !seat.disabled,
      )
      .map((seat) => seat.occupant)
  }

  function addGroup(event) {
    event.preventDefault()

    const name = draft.trim()

    if (!name) return

    /*
     * 같은 이름의 모둠 중복 방지
     */
    if (
      groups.some(
        (group) => group.name === name,
      )
    ) {
      return
    }

    const palette =
      GROUP_COLORS[
        groups.length %
          GROUP_COLORS.length
      ]

    const newGroup = {
      id: `g-${Date.now()}`,
      name,
      color: palette.color,
      ink: palette.ink,
    }

    setGroups((prev) => [
      ...prev,
      newGroup,
    ])

    setDraft('')
  }

  return (
    <aside className="panel panel-right">
      <section className="card">
        <h2>그룹 / 팀 관리</h2>

        <span className="muted">
          자리를 여러 개 선택한 뒤 원하는
          모둠에 넣어주세요.
        </span>

        <div className="group-list">
          {groups.map((group) => {
            const members =
              membersOf(group.id)

            return (
              <article
                key={group.id}
                className="group-card"
                style={{
                  '--g': group.color,
                }}
              >
                <header>
                  <span className="swatch" />

                  <strong>
                    {group.name}
                  </strong>

                  <em>
                    {members.length}명
                  </em>
                </header>

                <p>
                  {members.length
                    ? members.join(', ')
                    : '아직 배정된 학생이 없어요'}
                </p>

                <div className="group-actions">
                  <button
                    type="button"
                    disabled={
                      selectedIds.length === 0
                    }
                    onClick={() =>
                      assignGroup(
                        group.id,
                      )
                    }
                  >
                    선택 자리 넣기
                  </button>

                  <button
                    type="button"
                    className="ghost"
                    onClick={() =>
                      removeGroup(
                        group.id,
                      )
                    }
                  >
                    삭제
                  </button>
                </div>
              </article>
            )
          })}
        </div>

        <form
          className="add-group"
          onSubmit={addGroup}
        >
          <input
            value={draft}
            onChange={(event) =>
              setDraft(
                event.target.value,
              )
            }
            placeholder="새 모둠 이름"
          />

          <button type="submit">
            추가
          </button>
        </form>

        {selectedIds.length > 0 && (
          <button
            type="button"
            className="ghost full"
            onClick={clearSelection}
          >
            선택 해제 (
            {selectedIds.length})
          </button>
        )}
      </section>

      <Mascot
        pose="pot"
        tip="자리를 클릭해 여러 칸을 선택한 뒤 모둠에 넣어보세요!"
      />
    </aside>
  )
}