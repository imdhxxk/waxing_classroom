export default function HelpModal({ open, onClose }) {
  if (!open) return null
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <h2>오늘의 왁싱, 오늘의 자리!</h2>
        <ol>
          <li>왼쪽에서 번호 또는 이름을 입력하고, 전학·결석 번호는 제외란에 적어요.</li>
          <li>자리 수를 +/− 또는 슬라이더로 인원에 맞게 줄이거나 늘릴 수 있어요.</li>
          <li>각 칸의 분홍 젤을 누르면 왁싱이 뜯기며, 겨드랑이 털 모양의 번호/이름이 나타나요.</li>
          <li>「자리 뽑기 시작」을 누르면 아직 안 뜯은 젤이 한 번에 뜯깁니다. 배정이 없으면 먼저 랜덤 배정해요.</li>
          <li>자리를 마우스로 끌어 다른 칸 틀 위에 놓으면 그 칸으로만 이동·교환됩니다.</li>
        </ol>
        <button type="button" onClick={onClose}>닫기</button>
      </div>
    </div>
  )
}
