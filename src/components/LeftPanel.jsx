import Mascot from './Mascot'

export default function LeftPanel({
  mode,
  setMode,
  rawText,
  setRawText,
  excludedText,
  setExcludedText,
  personnel,
  seatCount,
  setSeatCount,
  maxSeats,
}) {
  return (
    <aside className="panel panel-left">
      <header className="brand">
        <div className="logo-mark">♥</div>
        <div>
          <p className="logo-kicker">Waxing Shop</p>
          <h1>Seating Arrangement Project</h1>
        </div>
      </header>

      <section className="card">
        <h2>인원 설정</h2>
        <div className="stat-row">
          <div>
            <span className="muted">현재 인원</span>
            <strong>{personnel}명</strong>
          </div>
          <div>
            <span className="muted">전체 자리</span>
            <strong>{seatCount}석</strong>
          </div>
        </div>
        <label className="slider-label">
          자리 수
          <input
            type="range"
            min="1"
            max={maxSeats}
            value={seatCount}
            onChange={(event) => setSeatCount(Number(event.target.value))}
          />
        </label>
        <div className="stepper">
          <button type="button" onClick={() => setSeatCount(Math.max(1, seatCount - 1))}>−</button>
          <span>{seatCount}</span>
          <button type="button" onClick={() => setSeatCount(Math.min(maxSeats, seatCount + 1))}>+</button>
        </div>
      </section>

      <section className="card">
        <h2>입력 방식</h2>
        <div className="toggle">
          <button type="button" className={mode === 'number' ? 'on' : ''} onClick={() => setMode('number')}>
            번호 사용
          </button>
          <button type="button" className={mode === 'name' ? 'on' : ''} onClick={() => setMode('name')}>
            이름 사용
          </button>
        </div>
        <label className="field">
          {mode === 'number' ? '번호 목록 (비우면 1부터 자동)' : '이름 목록 (, 로 구분)'}
          <textarea
            value={rawText}
            onChange={(event) => setRawText(event.target.value)}
            placeholder={mode === 'number' ? '1,2,3,4,5' : '민지, 하늘, 서준, 하은'}
            rows={6}
          />
        </label>
        <label className="field">
          {mode === 'number' ? '사용하지 않는 번호' : '제외할 이름'}
          <input
            value={excludedText}
            onChange={(event) => setExcludedText(event.target.value)}
            placeholder={mode === 'number' ? '전학·결석 번호: 5, 12' : '결석: 민지, 하늘'}
          />
        </label>
      </section>

      <Mascot pose="stand" tip="젤을 떼면 겨드랑이 털이 번호(이름)로 보여요!" />
    </aside>
  )
}
