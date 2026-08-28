import HairText from './HairText'
import {
  labelFor,
  GROUP_COLORS,
} from '../lib/seating'

export default function SeatCell({
  seat,
  showLabel,
  seatSize = 108,
  selected,
  isDropTarget,
  isDragging,
  isPeeling,
  gelColor,
  onPeel,
  onPointerDown,
  onSelect,
}) {
  const group =
    GROUP_COLORS.find(
      (item) =>
        item.id === seat.groupId,
    )

  const color =
    gelColor ||
    group?.color ||
    '#f8a8b8'

  const occupied =
    Boolean(seat.occupant)

  return (
    <article
      className={[
        'seat',
        selected
          ? 'is-selected'
          : '',
        isDropTarget
          ? 'is-drop'
          : '',
        isDragging
          ? 'is-dragging'
          : '',
        seat.disabled
          ? 'is-disabled'
          : '',
        occupied
          ? 'is-occupied'
          : 'is-empty',
      ].join(' ')}
      onPointerDown={(event) =>
        onPointerDown?.(
          event,
          seat,
        )
      }
      onClick={(event) => {
        if (
          event.target.closest(
            '.gel',
          )
        ) {
          return
        }

        if (
          event.detail === 1
        ) {
          onSelect?.(seat)
        }
      }}
    >
      <div className="seat-skin">
        {/* 
          실제 겨드랑이 털 이미지
          파일 위치:
          public/armpit-hair.png
        */}
        <img
          src="/armpit-hair.png"
          alt=""
          className="seat-armpit"
          draggable={false}
        />

        {occupied && (
          <div
            className={[
              'seat-hair',
              seat.peeled ||
              isPeeling
                ? 'is-visible'
                : 'is-hidden',
            ].join(' ')}
          >
            <HairText
              text={seat.occupant}
              width={Math.max(
                72,
                seatSize - 16,
              )}
              height={Math.max(
                64,
                seatSize - 24,
              )}
            />
          </div>
        )}

        {!occupied &&
          !seat.disabled && (
            <span className="empty-label">
              빈자리
            </span>
          )}
      </div>

      {/* 
        학생이 있고 아직 젤을 뜯지 않았을 때만 표시
      */}
      {occupied &&
        !seat.peeled && (
          <button
            type="button"
            className={[
              'gel',
              isPeeling
                ? 'is-peeling'
                : '',
            ].join(' ')}
            style={{
              '--gel': color,
            }}
            onClick={(event) => {
              event.stopPropagation()

              if (
                !isPeeling
              ) {
                onPeel(
                  seat.id,
                )
              }
            }}
            aria-label={`${seat.occupant} 왁싱 젤 떼기`}
          >
            <span className="gel-shine" />

            <span className="gel-tab">
              떼기
            </span>
          </button>
        )}

      {showLabel && (
        <span className="seat-code">
          {labelFor(
            seat.row,
            seat.col,
            seat.side,
          )}
        </span>
      )}
    </article>
  )
}