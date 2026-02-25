/* ===== Utils ===== */
function fmtKr(dateStr){
  if(!dateStr) return '';
  const [y,m,d]=dateStr.split('-');
  return `${y}년 ${m}월 ${d}일`;
}
function yyyymmdd(dateStr){ return (dateStr||'').replaceAll('-',''); }

/* ===== Optional internal counter (not printed as '번호') ===== */
function counterKey(day){ return `ir_counter_${day}`; }
function resetCounter(day){ localStorage.removeItem(counterKey(day)); }

/* ===== Floor range parsing: "1~20", "1-20", "1,3,5" ===== */
function parseFloorRange(text){
  const s=(text||'').trim();
  if(!s) return [];
  if(s.includes(',')){
    const arr = s.split(',').map(x=>x.trim()).filter(Boolean).map(Number).filter(Number.isFinite);
    return Array.from(new Set(arr)).sort((a,b)=>a-b);
  }
  const m = s.match(/^(-?\d+)\s*[~-]\s*(-?\d+)$/);
  if(m){
    const a=Number(m[1]), b=Number(m[2]);
    if(!Number.isFinite(a) || !Number.isFinite(b)) return [];
    const start=Math.min(a,b), end=Math.max(a,b);
    const out=[];
    for(let i=start;i<=end;i++) out.push(i);
    return out;
  }
  const n=Number(s);
  if(Number.isFinite(n)) return [n];
  return [];
}

/* ===== DOM ===== */
const inputs = {
  reqDate: document.getElementById('reqDate'),
  trade: document.getElementById('trade'),
  building: document.getElementById('building'),
  unit: document.getElementById('unit'),
  floorRange: document.getElementById('floorRange'),
  receiver: document.getElementById('receiver'),
  siteRep: document.getElementById('siteRep'),
  part: document.getElementById('part'),
  inspectItem: document.getElementById('inspectItem'),
  remarks: document.getElementById('remarks'),
  inspectorName: document.getElementById('inspectorName'),
  inspectDate: document.getElementById('inspectDate'),
  inspectResult: document.getElementById('inspectResult'),
  chiefInspector: document.getElementById('chiefInspector'),
};
const batchEl = document.getElementById('batch');

function initDates(){
  const today=new Date();
  const y=today.getFullYear();
  const m=String(today.getMonth()+1).padStart(2,'0');
  const d=String(today.getDate()).padStart(2,'0');
  const v=`${y}-${m}-${d}`;
  inputs.reqDate.value=v;
  inputs.inspectDate.value=v;
}

function esc(v){
  return String(v ?? '')
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;');
}

function buildStateForFloor(floorNumber){
  const trade=(inputs.trade.value||'').trim();
  const b=(inputs.building.value||'').trim();
  const u=(inputs.unit.value||'').trim();
  const floor=String(floorNumber);

  const buildingLabel = b ? `${b}동` : '';
  const floorLabel = floor ? `${floor}층` : '';
  const unitLabel = u ? `${u}호` : '';

  // ✅ 번호(표기용) = 공종-동-층-호
  const metaNo = `${trade}${trade && buildingLabel ? ' - ' : ''}${buildingLabel}${(buildingLabel && floorLabel) ? ' ' : ''}${floorLabel}${unitLabel ? ' ' : ''}${unitLabel}`.trim();

  const locationTrade = `${buildingLabel}${buildingLabel ? ' / ' : ''}${trade}`.trim();
  const inspectPartLine = `${buildingLabel}${buildingLabel && floorLabel ? ' ' : ''}${floorLabel}${(inputs.part.value||'').trim() ? ' ' : ''}${(inputs.part.value||'').trim()}`.trim();
  const docNoLine = `${metaNo} 의 검측결과를 다음과 같이 통보합니다.`.replace(/\s+/g,' ').trim();

  return {
    metaNo,
    receiver: inputs.receiver.value,
    reqDateFmtKr: fmtKr(inputs.reqDate.value),

    locationTrade,
    inspectPartLine,
    inspectItem: inputs.inspectItem.value,
    remarks: inputs.remarks.value || '시공자의 검측 체크리스트, 시공자의 도면, 공사 참여자 실명부',

    siteRep: inputs.siteRep.value,
    siteRepLabel: inputs.siteRep.value ? '현장대리인' : '',

    docNoLine,
    inspectorName: inputs.inspectorName.value,
    inspectDateFmtKr: fmtKr(inputs.inspectDate.value) || '년  월  일',
    inspectResult: inputs.inspectResult.value,
    chiefInspector: inputs.chiefInspector.value,
    orgName: ''
  };
}

function renderPaper(s){
  return `
  <section class="paper">
    <div class="doc-title">검 측 요 청 서</div>

    <div class="meta-row">
      <div class="meta-left">
        <div class="bullet-line"><span class="sq">■</span><span class="lbl">번호 :</span> ${esc(s.metaNo)}</div>
        <div class="bullet-line"><span class="sq">■</span><span class="lbl">받음 :</span> ${esc(s.receiver)}</div>
      </div>
      <div class="meta-right">
        <div class="bullet-line"><span class="sq">■</span><span class="lbl">일 시 :</span> ${esc(s.reqDateFmtKr)}</div>
      </div>
    </div>

    <table class="form-table">
      <tbody>
        <tr><th>위치 및 공종</th><td>${esc(s.locationTrade)}</td></tr>
        <tr><th>검 측 부 위</th><td>${esc(s.inspectPartLine)}</td></tr>
        <tr><th>검측요구일시</th><td>${esc(s.reqDateFmtKr)}</td></tr>
        <tr><th>검 측 사 항</th><td class="multiline">${esc(s.inspectItem)}</td></tr>
      </tbody>
    </table>

    <div class="note">※ 붙임 : ${esc(s.remarks)}</div>

    <div class="signline">
      <div class="org">
        <div>${esc(s.orgName)}</div>
        <div>현장대리인 : <span class="sig">${esc(s.siteRep)}</span> (인)</div>
      </div>
    </div>

    <div class="divider"></div>

    <div class="doc-title">검 측 요 청 결 과 통 보</div>

    <div class="meta-row">
      <div class="meta-left">
        <div class="bullet-line"><span class="sq">■</span><span class="lbl">번호 :</span> ${esc(s.metaNo)}</div>
        <div class="bullet-line"><span class="sq">■</span><span class="lbl">받음 :</span> ${esc(s.siteRepLabel)}</div>
        <div class="bullet-line small">문서번호 : ${esc(s.docNoLine)}</div>
      </div>
      <div class="meta-right">
        <div class="bullet-line"><span class="sq">■</span><span class="lbl">일 시 :</span> ${esc(s.inspectDateFmtKr)}</div>
      </div>
    </div>

    <table class="result-table">
      <tbody>
        <tr>
          <th style="width:18%">검 측 자</th>
          <td style="width:32%">${esc(s.inspectorName)}</td>
          <th style="width:8%">(인)</th>
          <td style="width:18%">검측일시</td>
          <td style="width:24%">${esc(s.inspectDateFmtKr)}</td>
        </tr>
        <tr>
          <th>검 측 결 과</th>
          <td colspan="4" class="multiline">${esc(s.inspectResult)}</td>
        </tr>
      </tbody>
    </table>

    <div class="note">※ 붙임 : 감리원의 CHECK LIST 검측 결과</div>

    <div class="signline">
      <div class="org">
        <div>${esc(s.orgName)}</div>
        <div>총괄감리원 : <span class="sig">${esc(s.chiefInspector)}</span> (인)</div>
      </div>
    </div>

    <div class="footnote">
      ※ 재검측시에는 붉은 글씨로(재) 를 우측 상단에 작성합니다.<br/>
      ※ 2부 작성하여 시공자, 감리자 각 1부씩 보관.
    </div>
  </section>
  `;
}

function buildBatch(){
  const floors = parseFloorRange(inputs.floorRange.value);
  if(floors.length === 0){
    alert('층 범위를 입력하세요. 예: 1~20 또는 1,3,5');
    return;
  }
  const papers = floors.map(f => renderPaper(buildStateForFloor(f)));
  batchEl.innerHTML = papers.join('');
}

function attach(){
  document.getElementById('btnBuildBatch').addEventListener('click', buildBatch);
  document.getElementById('btnPrint').addEventListener('click', ()=>window.print());
  document.getElementById('btnResetCounter').addEventListener('click', ()=>{
    const day = yyyymmdd(inputs.reqDate.value);
    if(!day) return;
    if(!confirm(`${day} 날짜의 내부 카운터를 초기화할까요?`)) return;
    resetCounter(day);
    alert('초기화 완료');
  });
}

(function main(){
  initDates();
  attach();
})();
