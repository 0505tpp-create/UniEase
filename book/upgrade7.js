'use strict'
const asset7 = new URL('./vendor/', document.currentScript.src)
const closeFloat7 = () => {
  handle7.hidden = true
  peek7.hidden = true
}
const handle7 = el('button', 'float7', '↔'),
  peek7 = el('aside', 'peek7')
document.body.append(handle7, peek7)
closeFloat7()
pin49.subscribe(closeFloat7)
canvas.addEventListener('scroll', closeFloat7)
function popup7(node, label, run) {
  const r = node.getBoundingClientRect()
  handle7.onpointerup = null
  handle7.hidden = false
  handle7.title = label
  handle7.textContent = label
  handle7.style.left =
    Math.min(innerWidth - 42, Math.max(1, r.right - 32)) + 'px'
  handle7.style.top =
    Math.max(0, Math.min(innerHeight - 40, r.bottom - 28)) + 'px'
  handle7.onpointerdown = (e) => {
    if (!canEdit() || !page47.contains(node)) return
    e.preventDefault()
    handle7.setPointerCapture(e.pointerId)
    handle7.onpointermove = (m) => {
      if (page47.contains(node)) run(m, r)
    }
    handle7.onlostpointercapture = () => {
      handle7.onpointermove = null
      closeFloat7()
      changed()
    }
  }
}
page47.addEventListener('pointerover', (e) => {
  const x = e.target.closest(
    'img[data-file],td,th,a[data-ref],p,h1,h2,h3,blockquote,ul,ol',
  )
  if (!x) return
  const r = x.getBoundingClientRect()
  if (x.dataset.ref) {
    const n = byId(x.dataset.ref)
    if (!n || n.deletedAt) return
    peek7.replaceChildren(
      el('strong', '', displayName(n)),
      el('p', '', notePlain(n).slice(0, 380)),
    )
    peek7.hidden = false
    peek7.style.left = Math.max(4, Math.min(innerWidth - 320, r.left)) + 'px'
    peek7.style.top =
      Math.max(
        4,
        Math.min(innerHeight - peek7.offsetHeight - 6, r.bottom + 4),
      ) + 'px'
    return
  }
  if (!canEdit()) return
  if (x.matches('img'))
    popup7(x, '↔', (m) => {
      x.dataset.width = Math.min(
        100,
        Math.max(
          10,
          Math.round(
            (100 * (m.clientX - r.left)) / x.parentElement.clientWidth,
          ),
        ),
      )
      x.style.width = x.dataset.width + '%'
      x.dataset.size = 'full'
    })
  else if (x.matches('td,th'))
    popup7(x, '↔', (m) => {
      const t = x.closest('table'),
        pct = Math.max(
          5,
          Math.min(
            95,
            Math.round(((m.clientX - r.left) / t.offsetWidth) * 100),
          ),
        )
      for (const row of t.rows) {
        const c = row.cells[x.cellIndex]
        if (c) {
          c.dataset.col = pct
          c.style.width = pct + '%'
        }
      }
    })
  else if (x.parentElement === page47) {
    let target
    popup7(x, '⠿', (m) => {
      target?.classList.remove('drop7')
      target = document
        .elementsFromPoint(m.clientX, m.clientY)
        .find((y) => y.parentElement === page47 && y !== x)
      target?.classList.add('drop7')
      handle7.onpointerup = () => {
        if (!target) return
        target.classList.remove('drop7')
        if (
          x.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING
        )
          target.after(x)
        else target.before(x)
        target = null
        handle7.onpointerup = null
        changed()
      }
    })
  }
})
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.target !== handle7) closeFloat7()
  },
  true,
)
page47.addEventListener('pointerout', (e) => {
  if (e.target.closest('a[data-ref]')) peek7.hidden = true
})
new MutationObserver(closeFloat7).observe(page47, {
  childList: true,
  attributes: true,
  attributeFilter: ['contenteditable'],
})
function slash7(s, node, strip) {
  const m = node.data
    .slice(0, s.anchorOffset)
    .match(/(?:^|\s)(\/[a-z0-9]*|@[\p{L}0-9-]*)$/iu)
  if (!m) return
  const token = m[1],
    r = s.getRangeAt(0).cloneRange()
  r.setStart(node, s.anchorOffset - token.length)
  const hits = token.startsWith('/')
    ? Object.entries(slash6)
        .filter(([k]) => ('/' + k).startsWith(token.toLowerCase()))
        .map(([k, f]) => ['/' + k, f])
    : (api6?.drugs() || [])
        .filter((t) => fold48(t.label).includes(fold48(token.slice(1))))
        .slice(0, 8)
        .map((t) => [t.label, () => drug6(t)])
  for (const [k, fn] of hits) {
    const b = cmd(k, () => {
      if (!canEdit() || !page47.contains(node)) return
      selectionRange = r
      restoreSelection()
      document.execCommand('delete')
      preserveSelection()
      strip.hidden = true
      fn()
    })
    b.onmousedown = (e) => e.preventDefault()
    strip.append(b)
  }
  strip.hidden = !hits.length
}
function tableRange7(cell) {
  const tr = cell.parentElement,
    t = tr.closest('table'),
    i = tr.rowIndex,
    j = cell.cellIndex,
    b = showDialog('Gộp vùng từ ô hiện tại')
  const h = field47(b, 'Số hàng', '1', 'number'),
    w = field47(b, 'Số cột', '2', 'number'),
    msg = el('p')
  b.append(msg)
  action47(b, 'Gộp vùng', () => {
    const H = +h.value,
      W = +w.value
    if (
      ![H, W].every((v) => Number.isInteger(v) && v > 0 && v <= 100) ||
      H * W < 2 ||
      i + H > t.rows.length ||
      j + W > tr.cells.length
    )
      return (msg.textContent = 'Vùng phải nằm trong bảng và có ít nhất hai ô.')
    const rows = [...t.rows].slice(i, i + H)
    if (
      rows.some(
        (row) =>
          row.parentElement !== tr.parentElement || row.cells.length < j + W,
      )
    )
      return (msg.textContent =
        'Chọn các ô cùng phần tiêu đề hoặc cùng phần nội dung.')
    for (const row of rows)
      for (const c of [...row.cells].slice(j, j + W))
        if (c !== cell) {
          cell.append(el('br'), ...c.childNodes)
          c.remove()
        }
    cell.colSpan = W
    cell.rowSpan = H
    closeDialog()
    changed()
    place47(cell)
  })
}
function unmerge7(c) {
  const row = c.parentElement,
    t = row.closest('table'),
    j = c.cellIndex
  for (let y = 0; y < c.rowSpan; y++) {
    const tr = t.rows[row.rowIndex + y]
    if (!tr) break
    for (let x = y === 0 ? 1 : 0; x < c.colSpan; x++)
      tr.insertCell(Math.min(j + x, tr.cells.length)).append(el('br'))
  }
  c.removeAttribute('colspan')
  c.removeAttribute('rowspan')
  changed()
}
function toolbar7() {
  const b = showDialog('Thanh công cụ'),
    tools = [...$('toolbar').querySelectorAll('button:not(#insertMore)')]
  for (const x of tools) {
    const l = el('label', 'pick6'),
      check = el('input')
    check.type = 'checkbox'
    check.checked = !x.classList.contains('off7')
    check.onchange = () => {
      x.classList.toggle('off7', !check.checked)
      prefs.off7 = tools
        .filter((a) => a.classList.contains('off7'))
        .map((a) => a.title)
      savePref()
    }
    l.append(check, document.createTextNode(' ' + (x.title || x.textContent)))
    b.append(l)
  }
}
function applyToolbar7() {
  for (const x of $('toolbar').querySelectorAll('button:not(#insertMore)'))
    x.classList.toggle('off7', !!prefs.off7?.includes(x.title))
}
applyToolbar7()
function search7(n, q, d) {
  const words = q.match(/(?:in:)?“[^”]*”|(?:in:)?"[^"]*"|\S+/g) || []
  const path = fold48(folderPath(n.folderId))
  return words.every((token) => {
    const neg = token[0] === '-',
      k = token.slice(neg ? 1 : 0).replace(/["“”]/g, '')
    const ok = /^(in:|has:|is:|today$|\d+d$)/.test(k)
      ? match6(n, k, d)
      : d.full.includes(k) || path.includes(k) || match6(n, k, d)
    return neg ? !ok : ok
  })
}
function graph7() {
  const b = showDialog('Bản đồ Sổ Tay'),
    f = field47(b, 'Lọc theo tiêu đề hoặc thẻ'),
    wrap = el('div', 'map7')
  b.append(
    el(
      'small',
      '',
      'Kéo để di chuyển, dùng + và − để thu phóng. Chọn một nút để mở.',
    ),
    wrap,
  )
  const ns = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(ns, 'svg')
  wrap.append(svg)
  let size,
    x,
    y,
    zoom = 1
  const viewBox = () =>
    svg.setAttribute('viewBox', [x, y, size / zoom, size / zoom].join(' '))
  function draw() {
    svg.replaceChildren()
    const rows = active6().filter((n) =>
      fold48(displayName(n) + ' ' + entry48(n).tags.join(' ')).includes(
        fold48(f.value),
      ),
    )
    const cols = Math.max(1, Math.ceil(Math.sqrt(rows.length))),
      pos = new Map()
    size = cols * 165
    x = y = 0
    zoom = Math.max(1, cols / 4)
    viewBox()
    rows.forEach((n, i) =>
      pos.set(n.id, [85 + (i % cols) * 165, 80 + Math.floor(i / cols) * 165]),
    )
    const item = (tag, props) => {
      const o = document.createElementNS(ns, tag)
      for (const [k, v] of Object.entries(props)) o.setAttribute(k, v)
      svg.append(o)
      return o
    }
    const tags = new Map()
    for (const n of rows) {
      const [x1, y1] = pos.get(n.id),
        a = entry48(n)
      function link(id, color) {
        if (pos.has(id)) {
          const [x2, y2] = pos.get(id)
          item('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': 2 })
        }
      }
      for (const id of a.links) link(id, 'var(--accent)')
      for (const tag of a.tags) {
        link(tags.get(tag), '#c59852')
        tags.set(tag, n.id)
      }
    }
    for (const n of rows) {
      const [x, y] = pos.get(n.id)
      const rect = item('rect', {
        x: x - 74,
        y: y - 24,
        width: 148,
        height: 48,
        rx: 15,
        fill: n.id === selected ? 'var(--selected)' : 'var(--page)',
        stroke: 'var(--accent)',
      })
      const t = item('text', {
        x,
        y: y + 5,
        'font-size': 14,
        fill: 'var(--text)',
        'text-anchor': 'middle',
      })
      t.textContent = displayName(n).slice(0, 19)
      for (const a of [rect, t]) a.dataset.id = n.id
    }
  }
  let drag
  svg.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, x, y, e.target.dataset.id]
    svg.setPointerCapture(e.pointerId)
  }
  svg.onpointermove = (e) => {
    if (!drag) return
    const ratio = size / zoom / svg.clientWidth
    x = drag[2] + (drag[0] - e.clientX) * ratio
    y = drag[3] + (drag[1] - e.clientY) * ratio
    viewBox()
  }
  svg.onpointerup = (e) => {
    if (drag?.[4] && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 6) {
      closeDialog()
      openNote(drag[4])
    }
    drag = null
  }
  svg.onpointercancel = () => (drag = null)
  const scale = (k) => {
    const old = zoom
    zoom = Math.max(0.5, Math.min(size / 90, zoom * k))
    const d = (size * (1 / old - 1 / zoom)) / 2
    x += d
    y += d
    viewBox()
  }
  const bar = el('div', 'grid6')
  bar.append(
    cmd('−', () => scale(0.7)),
    cmd('+', () => scale(1.4)),
    cmd('Toàn cảnh', () => {
      zoom = 1
      x = y = 0
      viewBox()
    }),
  )
  b.append(
    bar,
    el(
      'small',
      '',
      'Đường màu vàng nối thẻ chung. Các đường còn lại là liên kết ghi chú.',
    ),
  )
  f.oninput = draw
  draw()
}
function archive7() {
  const n = note()
  if (!n || n.deletedAt) return
  const ids = new Set(prefs.archive7 || [])
  if (ids.has(n.id)) ids.delete(n.id)
  else ids.add(n.id)
  prefs.archive7 = [...ids]
  savePref()
  selectView('all')
}
function archiveRow7(nav) {
  const ids = prefs.archive7 || []
  nav.append(
    navRow(
      'archive7',
      'Đã lưu trữ',
      '▤',
      active6().filter((n) => ids.includes(n.id)).length,
    ),
  )
}
renderNav()
const fsrs7 = FSRS.fsrs({ enable_fuzz: false })
function plan7(c) {
  const t = new Date(),
    old = prefs.reviews?.[c.id]?.card
  let choices
  try {
    choices = fsrs7.repeat(
      old
        ? {
            ...old,
            due: new Date(old.due),
            last_review: new Date(old.last_review),
          }
        : FSRS.createEmptyCard(t),
      t,
    )
  } catch {
    choices = fsrs7.repeat(FSRS.createEmptyCard(t), t)
  }
  return ['Chưa nhớ', 'Khó', 'Tốt', 'Dễ'].map((name, i) => {
    const card = choices[i + 1].card,
      min = Math.max(1, Math.round((card.due - t) / 60000))
    return [
      name,
      [0, 1, 3, 5][i],
      min < 60
        ? min + ' phút'
        : min < 1440
          ? Math.round(min / 60) + ' giờ'
          : Math.round(min / 1440) + ' ngày',
      card,
      i + 1,
    ]
  })
}
function calendar7(
  cards = active6().flatMap((n) => entry48(n).cards),
  month = new Date(),
) {
  const b = showDialog('Lịch ôn · FSRS'),
    y = month.getFullYear(),
    m = month.getMonth(),
    today = day48(Date.now()),
    ids = new Set(cards.map((c) => c.id)),
    log = (prefs.log6 || []).filter((r) => ids.has(r.id))
  const g = el('div', 'calendar7'),
    bar = el('div', 'grid6')
  bar.append(
    cmd('‹ Trước', () => calendar7(cards, new Date(y, m - 1, 1))),
    cmd(m + 1 + ' / ' + y, () => calendar7(cards)),
    cmd('Sau ›', () => calendar7(cards, new Date(y, m + 1, 1))),
  )
  b.append(
    bar,
    el(
      'small',
      '',
      'Số dưới mỗi ngày là lượt đã học hoặc thẻ đến hạn. Mở ngày để luyện.',
    ),
    g,
  )
  for (const s of ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'])
    g.append(el('small', '', s))
  for (let i = 0; i < (new Date(y, m, 1).getDay() + 6) % 7; i++)
    g.append(el('span'))
  for (let i = 1; i <= new Date(y, m + 1, 0).getDate(); i++) {
    const d = day48(new Date(y, m, i)),
      done = log.filter((r) => day48(r.t) === d),
      rows = cards.filter((c) =>
        d < today
          ? done.some((r) => r.id === c.id)
          : d === today
            ? due48(c)
            : day48(prefs.reviews?.[c.id]?.next || 0) === d,
      )
    const x = cmd(String(i), () =>
      rows.length ? study48(rows) : toast('Không có thẻ'),
    )
    x.append(el('small', '', String(d < today ? done.length : rows.length)))
    if (d === today) x.style.outline = '2px solid var(--accent)'
    g.append(x)
  }
  const chart = el('div')
  chart.style = 'display:flex;align-items:end;gap:3px;height:86px'
  const counts = Array.from(
    { length: 14 },
    (_, i) =>
      log.filter((r) => day48(r.t) === day48(Date.now() - (13 - i) * 86400000))
        .length,
  )
  counts.forEach((v) => {
    const x = el('div', '', String(v))
    x.style =
      'text-align:center;flex:1;font-size:11px;background:var(--selected);border-bottom:3px solid var(--accent);height:' +
      (17 + (65 * v) / Math.max(1, ...counts)) +
      'px'
    chart.append(x)
  })
  b.append(el('p', '', 'Lượt ôn trong 14 ngày qua'), chart)
  action47(b, 'Ôn đến hạn · ' + cards.filter(due48).length, () => {
    if (cards.some(due48)) study48(cards.filter(due48))
  })
}
function cloze7() {
  const b = showDialog('Tạo thẻ điền khuyết'),
    area = el('textarea', 'dialog-input')
  area.rows = 5
  area.value = selectionRange?.toString() || ''
  b.append(
    el('p', '', 'Đặt mỗi cụm muốn che trong {{ }}. Mỗi cụm tạo một thẻ riêng.'),
    area,
  )
  action(b, 'Bao vùng chọn bằng {{ }}', () => {
    const i = area.selectionStart,
      j = area.selectionEnd
    if (j > i)
      area.setRangeText('{{' + area.value.slice(i, j) + '}}', i, j, 'end')
    area.focus()
  })
  action47(b, 'Thêm thẻ sau đoạn này', () => {
    const a = [...area.value.matchAll(/\{\{([^{}]+)\}\}/g)]
    if (!a.length) return toast('Chọn phần cần che trước.')
    closeDialog()
    for (const [i, m] of a.entries()) {
      let j = 0
      const q = area.value.replace(/\{\{([^{}]+)\}\}/g, (_, s) =>
        j++ === i ? '[…]' : s,
      )
      const d = el('details')
      d.dataset.card = uid()
      d.append(el('summary', '', q), el('p', '', m[1]))
      insertDetails48(d)
    }
  })
}
function mask7(src, id) {
  const b = showDialog('Ôn bằng hình ảnh'),
    root = el('div'),
    img = el('img')
  root.style = 'position:relative;overflow:hidden'
  img.src = src
  img.style = 'width:100%;display:block'
  root.append(img)
  b.append(
    el(
      'p',
      '',
      'Chạm ảnh để đặt ô che. Chạm ô để xem. Vị trí được lưu cho lần ôn sau.',
    ),
    root,
  )
  prefs.mask7 ??= {}
  const masks = (prefs.mask7[id] ??= [])
  function draw() {
    root.replaceChildren(img)
    for (const [x, y] of masks) {
      const c = cmd('Hiện đáp án', () => c.remove(), '？')
      c.style =
        'position:absolute;background:var(--accent);color:var(--page);border:0;width:25%;height:12%;left:' +
        x +
        '%;top:' +
        y +
        '%'
      root.append(c)
    }
  }
  img.onclick = (e) => {
    masks.push([
      Math.max(0, Math.min(75, (e.offsetX / img.width) * 100 - 12.5)),
      Math.max(0, Math.min(88, (e.offsetY / img.height) * 100 - 6)),
    ])
    savePref()
    draw()
  }
  action(b, 'Che lại', draw)
  action(b, 'Xóa ô cuối', () => {
    masks.pop()
    savePref()
    draw()
  })
  draw()
}
async function pdfText7(p, v, id, k, actions, drawMarks) {
  const data = await p.getTextContent()
  let btn = actions.querySelector('.text7')
  if (!btn) {
    btn = cmd('Tô theo chữ', () => {})
    btn.className = 'text7'
    actions.append(btn)
  }
  btn.onclick = () => {
    const list = el('div', 'grid6'),
      box = actions.parentElement
    box.querySelector('.select7')?.remove()
    list.classList.add('select7')
    for (const t of data.items.filter((t) => t.str?.trim())) {
      const [x, y] = v.convertToViewportPoint(t.transform[4], t.transform[5])
      const h = Math.max(t.height, 5) * v.scale
      const r = [
        x / v.width,
        (y - h) / v.height,
        (t.width * v.scale) / v.width,
        (h * 1.18) / v.height,
      ]
      const item = cmd(t.str, () => {
        prefs.marks6 ??= {}
        prefs.marks6[id] ??= {}
        prefs.marks6[id][k] ??= []
        prefs.marks6[id][k].push(r)
        savePref()
        drawMarks()
        list.remove()
      })
      list.append(item)
    }
    if (!list.childElementCount)
      list.append(el('p', '', 'Trang này chưa có lớp chữ.'))
    actions.after(list)
  }
  actions.parentElement.querySelector('.select7')?.remove()
}
async function cacheText7(id, text) {
  if (!text) return
  const value = text.slice(0, 1500000)
  textIndex6.set(id, value)
  await photoTxn('readwrite', (s) =>
    s.put({ text: value }, 'text7:' + id),
  ).catch(() => toast('Chỉ lập chỉ mục trong phiên này.'))
}
async function restoreIndex7() {
  const ids = unique(active6().flatMap((n) => n.photos))
  if (!ids.length) return
  await photoTxn('readonly', (s) => {
    for (const id of ids) {
      const r = s.get('text7:' + id),
        load = () => {
          if (r.result?.text) textIndex6.set(id, r.result.text)
        }
      if (window.tempBook6) load()
      else r.onsuccess = load
    }
  }).catch(() => {})
  renderList()
}
restoreIndex7()
pin49.subscribe(() => {
  if (pin49.locked) textIndex6.clear()
  else restoreIndex7()
})
let indexing7 = false,
  stop7 = false
const loads75=new Map(), failed75=new Set()
async function load75(file,code){
  if(window.ocrData75?.[code])return
  if(loads75.has(file))return loads75.get(file)
  const task=new Promise((ok,no)=>{
    const script=el('script'),url=new URL(file,asset7)
    function finish(){
      clearTimeout(timer);script.remove()
      if(window.ocrData75?.[code])ok()
      else no(new Error('Không tải được book/vendor/'+file+'. '+(navigator.onLine?'Kiểm tra tệp đã đăng lên trang và bấm Thử lại.':'Hãy kết nối mạng để tải tệp còn thiếu.')))
    }
    const timer=setTimeout(finish,45000)
    script.onload=script.onerror=finish
    if(failed75.has(file))url.searchParams.set("retry75",Date.now())
    script.src=url.href;document.head.append(script)
  })
  loads75.set(file,task)
  try{await task;failed75.delete(file)}catch(err){failed75.add(file);throw err}finally{loads75.delete(file)}
}
function bytes75(code){
  const str=atob(window.ocrData75[code]),bytes=new Uint8Array(str.length)
  for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i)
  return {code,data:bytes}
}
async function worker74(lang='vie+eng',report=()=>{}){
  if(!window.Worker||!window.WebAssembly)throw Error('Trình duyệt thiếu Worker hoặc WebAssembly. Hãy mở Sổ Tay bằng Safari hoặc Chrome phiên bản mới.')
  report('Đang tải bộ nhận dạng tiếng Việt…')
  await load75('engine75.js','vie')
  let warning=''
  if(lang.includes('eng')){
    report('Đang tải dữ liệu tiếng Anh…')
    try{await load75('english75.js','eng')}
    catch(e){
      if(lang==='eng')throw e
      warning='Đang dùng tiếng Việt vì chưa tải được english75.js. '
      lang='vie'
    }
  }
  async function start(codes,blob){
    const path=blob?URL.createObjectURL(new Blob(['(',ocrThread75.toString(),')()'],{type:'text/javascript'})):new URL('engine75.js',asset7).href
    let timer,late=false
    try{
      const init=Tesseract.createWorker(codes.split('+').map(bytes75),1,{
        workerPath:path,workerBlobURL:false,cacheMethod:'none',errorHandler:()=>{},
        corePath:new URL('engine75.js',asset7).href,langPath:asset7.href.slice(0,-1)
      })
      const limit=new Promise((_,fail)=>{timer=setTimeout(()=>{late=true;fail(Error('Hết thời gian khởi động'))},25000)})
      init.then(w=>{if(late)w.terminate()},()=>{})
      return await Promise.race([init,limit])
    }finally{clearTimeout(timer);if(blob)URL.revokeObjectURL(path)}
  }
  report('Đang khởi động bộ nhận dạng…')
  let worker
  try{worker=await start(lang,true)}
  catch(first){
    try{worker=await start(lang,false)}
    catch(second){
      if(lang==='vie+eng'){
        try{worker=await start('vie',true);warning='Chỉ khởi động được tiếng Việt. '}catch{}
      }
      if(!worker)throw Error('Không khởi động được OCR. '+String(first?.message||first).slice(0,100)+' · '+String(second?.message||second).slice(0,100)+'. Thử mở Sổ Tay ở tab riêng rồi quét lại.')
    }
  }
  worker.warning75=warning
  return worker
}
async function ocr7(src){
  const worker=await worker74()
  try {
    return (await worker.recognize(src,{rotateAuto:true})).data.text.trim()
  } finally {
    await worker.terminate()
  }
}
async function indexFiles7(ids, status) {
  if (indexing7) return toast('Đang lập chỉ mục.')
  indexing7 = true
  stop7 = false
  let good = 0,
    skipped = 0
  try {
    for (const id of unique(ids)) {
      if (stop7 || !active6().some((n) => n.photos.includes(id))) continue
      if (status)
        status.textContent =
          'Đang xử lý · ' + (good + skipped + 1) + ' / ' + ids.length
      try {
        if (textIndex6.has(id)) {
          good++
          continue
        }
        const src = await photoData(id)
        let text = ''
        if (isPDF(src)) {
          const pdf = await import('./pdf.min.mjs')
          pdf.GlobalWorkerOptions.workerSrc = new URL(
            '../pdf.worker.min.mjs',
            asset7,
          ).href
          const doc = await pdf.getDocument({
            data: Uint8Array.from(atob(src.split(',')[1]), (c) =>
              c.charCodeAt(0),
            ),
            isEvalSupported: false,
          }).promise
          try {
            for (let i=1;i<=doc.numPages&&!stop7;i++){
              const page=await doc.getPage(i)
              let raw=(await page.getTextContent()).items.map(x=>x.str).join(' ').trim()
              if(!raw&&!stop7) raw=await ocr7(await raster74(page))
              text+=' '+raw
              page.cleanup()
            }
          } finally {
            await doc.destroy()
          }
        } else if (!audio48(src)) text = await ocr7(src)
        if (
          text.trim() &&
          !stop7 &&
          active6().some((n) => n.photos.includes(id))
        ) {
          await cacheText7(id, text)
          good++
        } else skipped++
      } catch {
        skipped++
      }
    }
  } finally {
    indexing7 = false
    renderList()
    const s = 'Đã lập chỉ mục ' + good + ' · Bỏ qua hoặc lỗi ' + skipped
    if (status) status.textContent = s
    else toast(s)
  }
}
function indexMenu7() {
  const b = showDialog('Tìm trong tệp'),
    ids = unique(active6().flatMap((n) => n.photos)),
    status = el(
      'p',
      '',
      ids.filter((id) => textIndex6.has(id)).length +
        ' / ' +
        ids.length +
        ' tệp có chỉ mục trên máy',
    )
  b.append(
    status,
    el(
      'p',
      '',
      'Nhận dạng ảnh tiếng Việt và đọc PDF có lớp chữ trên thiết bị. Kiểm tra số và đơn vị với ảnh gốc.',
    ),
  )
  const l = el('label', 'pick6'),
    c = el('input')
  c.type = 'checkbox'
  c.checked = !!prefs.auto7
  c.onchange = () => {
    prefs.auto7 = c.checked
    savePref()
  }
  l.append(c, ' Tự nhận dạng ảnh mới')
  b.append(l)
  action47(b, 'Quét tệp chưa có chỉ mục', () => indexFiles7(ids, status))
  action(b, 'Dừng sau tệp này', () => (stop7 = true))
  action(b, 'Xóa chỉ mục của tệp đang hiển thị', async () => {
    stop7 = true
    await photoTxn('readwrite', (s) => {
      for (const id of ids) {
        s.delete('text7:' + id)
        textIndex6.delete(id)
      }
    })
    indexMenu7()
  })
}
const profileKeys7 = [
  'snips6',
  'patterns6',
  'marks6',
  'mask7',
  'look6',
  'home6',
  'archive7',
  'off7',
  'paper6',
  'photo6',
  'leading49',
  'scheme',
  'reviews',
  'log6',
]
function profileMenu7() {
  const b = showDialog('Đồng bộ tùy chọn')
  b.append(
    el(
      'p',
      '',
      'Khi bật, lần lưu hoặc tải ghi chú trên Drive sẽ kèm lịch học, mẫu, kho đoạn văn, dấu tô PDF, vùng che ảnh và bố cục. PIN và chỉ mục tìm kiếm chỉ ở máy này.',
    ),
  )
  const l = el('label', 'pick6'),
    c = el('input')
  c.type = 'checkbox'
  c.checked = !!prefs.sync7
  c.onchange = () => {
    prefs.sync7 = c.checked
    savePref()
  }
  l.append(c, ' Kèm tùy chọn trong lần đồng bộ thủ công')
  b.append(l)
  b.append(
    el(
      'p',
      '',
      'Gộp từ Drive giữ tùy chọn đang có trên máy và lấy lịch ôn mới hơn của từng thẻ. Tải thay toàn bộ dùng tùy chọn từ Drive.',
    ),
  )
  action(b, 'Hoàn tác lần nhận tùy chọn', async () => {
    const old = await photoTxn('readonly', (s) => s.get('profile7:undo'))
    if (!old) return toast('Chưa có bản trước.')
    applyProfile7(old, false)
    closeDialog()
  })
}
function exportProfile7() {
  return JSON.parse(
    JSON.stringify(
      Object.fromEntries(
        profileKeys7
          .filter((k) => prefs[k] !== undefined)
          .map((k) => [k, prefs[k]]),
      ),
    ),
  )
}
function applyProfile7(p, merge) {
  const prior = exportProfile7()
  for (const k of profileKeys7) {
    if (!Object.hasOwn(p, k)) {
      if (!merge) delete prefs[k]
      continue
    }
    const a = prefs[k],
      b = p[k]
    if (!merge || a === undefined) {
      prefs[k] = b
      continue
    }
    if (k === 'log6')
      prefs[k] = [
        ...new Map([...a, ...b].map((x) => [x.id + '-' + x.t, x])).values(),
      ]
        .sort((x, y) => x.t - y.t)
        .slice(-3000)
    else if (k === 'snips6')
      prefs[k] = [...new Map([...b, ...a].map((x) => [x.key, x])).values()]
    else if (Array.isArray(a)) prefs[k] = unique([...a, ...b])
    else if (typeof a === 'object') {
      prefs[k] = { ...b, ...a }
      if (k === 'reviews')
        for (const [id, r] of Object.entries(b))
          if ((r.at || 0) > (a[id]?.at || 0)) prefs[k][id] = r
    }
  }
  if (!savePref()) {
    for (const k of profileKeys7) delete prefs[k]
    Object.assign(prefs, prior)
    throw Error('Không đủ bộ nhớ để lưu tùy chọn.')
  }
  applyToolbar7()
  apply6()
  theme49()
  renderAll()
}
bookAPI.profile7 = () => (prefs.sync7 ? exportProfile7() : null)
bookAPI.receive7 = async (p, merge) => {
  if (!prefs.sync7 || !p) return
  if (typeof p !== 'object' || Array.isArray(p))
    throw Error('Tùy chọn không hợp lệ.')
  for (const [k, v] of Object.entries(p)) {
    if (!profileKeys7.includes(k)) continue
    const array = [
      'snips6',
      'patterns6',
      'home6',
      'archive7',
      'off7',
      'log6',
    ].includes(k)
    if (
      v == null ||
      array !== Array.isArray(v) ||
      (['marks6', 'mask7', 'look6', 'reviews'].includes(k) &&
        typeof v !== 'object')
    )
      throw Error('Kiểm tra lại dữ liệu tùy chọn.')
  }
  await photoTxn('readwrite', (s) => s.put(exportProfile7(), 'profile7:undo'))
  applyProfile7(p, merge)
}
function showDrug7(r) {
  const b = showDialog(r.label),
    rows = api6.details7(r.id)
  grid6(b, 'Tra cứu', [
    ['Wiki eMed', () => api6.launch('20:' + r.id)],
    ['Thư viện thuốc', () => api6.launch('21')],
    ['Chèn liên kết cập nhật', () => linkTool6('20:' + r.id, r.label)],
  ])
  if (!rows.length)
    b.append(
      el('p', '', 'Chưa có phiếu biệt dược liên kết trong thư viện trên máy.'),
    )
  for (const row of rows) {
    b.append(el('h3', '', row.name), el('p', '', row.text))
    action(b, 'Chèn bản sao · ' + row.name, () => {
      closeDialog()
      edit6(() =>
        insertRich(
          '<h3>' +
            esc6(row.name) +
            '</h3><p>' +
            esc6(row.text).replaceAll('\n', '<br>') +
            '</p><p>' +
            toolHTML6('20:' + r.id, r.label) +
            ' · Bản chụp ' +
            new Date().toLocaleString('vi-VN') +
            '</p>',
        ),
      )
    })
  }
}
page47.addEventListener(
  'click',
  (e) => {
    const t = e.target.closest('a[data-tool]')?.dataset.tool
    if (!t?.startsWith('20:')) return
    const r = api6?.drugs().find((x) => x.id === Number(t.split(':')[1]))
    if (r) {
      e.preventDefault()
      e.stopImmediatePropagation()
      showDrug7(r)
    }
  },
  true,
)
async function word7(rows) {
  const w = parent.archive49.writer('docx'),
    xml = (path, t) =>
      w.add(
        path,
        new TextEncoder().encode(
          '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + t,
        ),
      )
  const ns = 'http://schemas.openxmlformats.org/',
    rel = ns + 'officeDocument/2006/relationships',
    pkg = ns + 'package/2006/relationships'
  const escape = (s) => esc6(s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ''))
  const images = new Map(),
    links = []
  let body = '',
    count = 0
  await xml(
    '[Content_Types].xml',
    '<Types xmlns="' +
      ns +
      'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  )
  await xml(
    '_rels/.rels',
    '<Relationships xmlns="' +
      pkg +
      '"><Relationship Id="rId1" Type="' +
      rel +
      '/officeDocument" Target="word/document.xml"/></Relationships>',
  )
  async function image(node, n) {
    const id = node.dataset.file
    if (!n.photos.includes(id)) return ''
    if (!images.has(id)) {
      const src = await photoData(id)
      if (!src.startsWith('data:image/jpeg')) return ''
      const i = images.size + 1,
        im = await decodePicture(src),
        name = 'media/photo' + i + '.jpg'
      await w.add(
        'word/' + name,
        Uint8Array.from(atob(src.split(',')[1]), (c) => c.charCodeAt(0)),
      )
      links.push(
        '<Relationship Id="rId' +
          i +
          '" Type="' +
          rel +
          '/image" Target="' +
          name +
          '"/>',
      )
      images.set(id, { i, width: im.width, height: im.height })
    }
    const { i, width, height } = images.get(id),
      scale = Math.min(
        1,
        (565 * (Number(node.dataset.width || 100) / 100)) / width,
        780 / height,
      )
    const size =
      'cx="' +
      Math.round(width * scale * 9525) +
      '" cy="' +
      Math.round(height * scale * 9525) +
      '"'
    return (
      '<w:r><w:drawing><wp:inline><wp:extent ' +
      size +
      '/><wp:docPr id="' +
      ++count +
      '" name="Photo ' +
      count +
      '"/><a:graphic><a:graphicData uri="' +
      ns +
      'drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="' +
      count +
      '" name="Photo"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId' +
      i +
      '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ' +
      size +
      '/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'
    )
  }
  function textRun(s, style) {
    return (
      '<w:r><w:rPr>' +
      style +
      '</w:rPr><w:t xml:space="preserve">' +
      escape(s) +
      '</w:t></w:r>'
    )
  }
  async function content(root, n) {
    let out = '',
      runs = ''
    function flush() {
      if (runs) {
        out += '<w:p>' + runs + '</w:p>'
        runs = ''
      }
    }
    async function visit(node, style = '') {
      if (node.nodeType === 3) {
        runs += textRun(node.data, style)
        return
      }
      const t = node.tagName
      if (t === 'IMG') {
        runs += await image(node, n)
        return
      }
      if (t === 'BR') {
        runs += '<w:r><w:br/></w:r>'
        return
      }
      if (t === 'TABLE') {
        flush()
        out +=
          '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' +
          ['top', 'bottom', 'left', 'right', 'insideH', 'insideV']
            .map(
              (k) => '<w:' + k + ' w:val="single" w:sz="5" w:color="B4B4B4"/>',
            )
            .join('') +
          '</w:tblBorders></w:tblPr>'
        const spans = new Map()
        for (const row of node.rows) {
          let col = 0
          out += '<w:tr>'
          function skip() {
            while (spans.has(col)) {
              const a = spans.get(col)
              out +=
                '<w:tc><w:tcPr><w:gridSpan w:val="' +
                a.width +
                '"/><w:vMerge/></w:tcPr><w:p/></w:tc>'
              if (--a.left === 0) spans.delete(col)
              col += a.width
            }
          }
          for (const c of row.cells) {
            skip()
            out +=
              '<w:tc><w:tcPr><w:gridSpan w:val="' +
              c.colSpan +
              '"/>' +
              (c.rowSpan > 1 ? '<w:vMerge w:val="restart"/>' : '') +
              '</w:tcPr>' +
              (await content(c, n)) +
              '</w:tc>'
            if (c.rowSpan > 1)
              spans.set(col, { left: c.rowSpan - 1, width: c.colSpan })
            col += c.colSpan
          }
          skip()
          out += '</w:tr>'
        }
        out += '</w:tbl><w:p/>'
        return
      }
      const block = /^(P|DIV|H[1-4]|BLOCKQUOTE|PRE|LI|SUMMARY|DETAILS)$/.test(t)
      if (block) flush()
      if (t === 'LI')
        runs += textRun(
          node.parentElement.tagName === 'OL'
            ? [...node.parentElement.children].indexOf(node) + 1 + '. '
            : '• ',
          style,
        )
      if (
        /^(B|STRONG|H[1-4]|SUMMARY)$/.test(t) ||
        node.style.fontWeight === 'bold'
      )
        style += '<w:b/>'
      if (/^H[1-4]$/.test(t))
        style += '<w:sz w:val="' + (38 - Number(t[1]) * 4) + '"/>'
      if (['I', 'EM'].includes(t) || node.style.fontStyle === 'italic')
        style += '<w:i/>'
      if (t === 'U') style += '<w:u w:val="single"/>'
      if (t === 'MARK' || node.style.backgroundColor)
        style += '<w:highlight w:val="yellow"/>'
      if (t === 'SUB' || t === 'SUP')
        style +=
          '<w:vertAlign w:val="' +
          (t === 'SUB' ? 'subscript' : 'superscript') +
          '"/>'
      for (const x of node.childNodes) await visit(x, style)
      if (block) flush()
    }
    for (const x of root.childNodes) await visit(x)
    flush()
    return out || '<w:p/>'
  }
  for (const n of rows) {
    const d = el('div')
    d.innerHTML = cleanHTML(n.body)
    if (n.title) d.prepend(el('h1', '', n.title))
    const ids = fileSet(d)
    for (const id of n.photos)
      if (!ids.has(id)) {
        const x = el('img')
        x.dataset.file = id
        d.append(x)
      }
    if (body) body += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'
    body += await content(d, n)
  }
  await xml(
    'word/_rels/document.xml.rels',
    '<Relationships xmlns="' + pkg + '">' + links.join('') + '</Relationships>',
  )
  await xml(
    'word/document.xml',
    '<w:document xmlns:w="' +
      ns +
      'wordprocessingml/2006/main" xmlns:r="' +
      rel +
      '" xmlns:wp="' +
      ns +
      'drawingml/2006/wordprocessingDrawing" xmlns:pic="' +
      ns +
      'drawingml/2006/picture" xmlns:a="' +
      ns +
      'drawingml/2006/main"><w:body>' +
      body +
      '</w:body></w:document>',
  )
  return new Blob([await w.finish()], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })
}
async function duplicate7() {
  const b = showDialog('Tệp dùng chung giữa các ghi chú'),
    map = new Map()
  for (const n of active6())
    for (const id of new Set(n.photos)) {
      if (!map.has(id)) map.set(id, [])
      map.get(id).push(n)
    }
  const groups = [...map].filter(([id, rows]) => rows.length > 1)
  b.append(
    el(
      'p',
      '',
      groups.length +
        ' tệp dùng chung. Mỗi tệp giống hệt nhau chỉ chiếm một bản trong kho đính kèm.',
    ),
  )
  for (const [id, rows] of groups) {
    const src = await photoData(id).catch(() => null)
    if (!src || !b.isConnected || rows.some(blocked49)) continue
    grid6(
      b,
      (isPDF(src) ? 'PDF' : audio48(src) ? 'Ghi âm' : 'Ảnh') +
        ' · ' +
        size49(Math.floor(src.split(',')[1].length * 0.75)) +
        ' · ' +
        rows.length +
        ' ghi chú',
      rows.map((n) => [displayName(n), () => openNote(n.id)]),
    )
  }
}
function backupDraft7() {
  const n = note()
  if (!n || !canEdit() || n.deletedAt || window.tempBook6) return
  const draft = snapshot49(n)
  photoTxn('readwrite', (s) => s.put(draft, 'draft7:' + n.id)).catch(() => {})
}
async function recover7() {
  const b = showDialog('Bản nháp khi lưu lỗi'),
    keys = await photoTxn('readonly', (s) => s.getAllKeys())
  const drafts = keys.filter(
    (k) => typeof k === 'string' && k.startsWith('draft7:') && live(k.slice(7)),
  )
  if (!drafts.length)
    b.append(
      el(
        'p',
        '',
        'Chưa có bản nháp cần phục hồi. Xem các lần sửa đã lưu trong Lịch sử phiên bản.',
      ),
    )
  for (const key of drafts) {
    const d = await photoTxn('readonly', (s) => s.get(key))
    if (!b.isConnected || !d || !live(d.id)) continue
    grid6(
      b,
      displayName(d) + ' · ' + new Date(d.saved).toLocaleString('vi-VN'),
      [
        [
          'Đối chiếu',
          () => {
            openNote(d.id)
            if (note()?.id === d.id) compare49(note(), d)
          },
        ],
        [
          'Xóa nháp',
          () =>
            confirmAction(
              'Xóa bản nháp?',
              'Ghi chú đã lưu vẫn được giữ.',
              async () => {
                await photoTxn('readwrite', (s) => s.delete(key))
                recover7()
              },
            ),
        ],
      ],
    )
  }
}
function findCommand7(b) {
  const search = el('input', 'dialog-input'),
    empty = el('small', '', 'Không có lệnh phù hợp.')
  search.type = 'search'
  search.placeholder = 'Tìm lệnh, ví dụ “bảng”, “PDF”…'
  search.ariaLabel = 'Tìm lệnh trong Sổ Tay'
  const groups = [...b.querySelectorAll('.grid6')]
  empty.hidden = true
  b.querySelector('.dialog-head').after(search, empty)
  search.oninput = () => {
    const term = fold48(search.value.trim())
    let count = 0
    for (const g of groups) {
      const title = g.previousElementSibling,
        whole =
          title.classList.contains('label6') &&
          fold48(title.textContent).includes(term)
      let visible = 0
      for (const x of g.children) {
        x.hidden = !whole && !fold48(x.textContent).includes(term)
        if (!x.hidden) visible++
      }
      g.hidden = !visible
      if (title.classList.contains('label6')) title.hidden = !visible
      count += visible
    }
    empty.hidden = count > 0
  }
  search.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing)
      b.querySelector('.grid6:not([hidden]) button:not([hidden])')?.click()
  }
}

// Only reveal the insertion point on input or a resize. Scrolling by hand
// must never snap a long note back to the cursor.
;(() => {
  let frame = 0
  function reveal() {
    frame = 0
    const editor = document.activeElement
    if (editor !== page47 && editor !== $('sideBody') && editor !== $('noteTitle') && editor !== $('sideTitle')) return
    const area = editor === page47 || editor === $('noteTitle') ? canvas : sideScroll
    let rect
    if (editor.tagName === 'INPUT') rect = editor.getBoundingClientRect()
    else {
      const selection = getSelection()
      if (!selection.rangeCount || !selection.isCollapsed || !editor.contains(selection.anchorNode)) return
      const range = selection.getRangeAt(0)
      rect = range.getBoundingClientRect()
      if (!rect.height) {
        const node = range.startContainer
        const line = node.nodeType === 1 ? node : node.parentElement
        if (!line || line.clientHeight > area.clientHeight) return
        rect = line.getBoundingClientRect()
      }
    }
    const box = area.getBoundingClientRect()
    const gap = Math.max(0, Math.min(12,(box.height - rect.height) / 2))
    if (rect.bottom > box.bottom - gap) area.scrollTop += rect.bottom - box.bottom + gap
    else if (rect.top < box.top + gap) area.scrollTop -= box.top + gap - rect.top
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(reveal) }
  for (const x of [page47, $('sideBody'), $('noteTitle'), $('sideTitle')]) {
    x.addEventListener('input', schedule)
    x.addEventListener('compositionend', schedule)
  }
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(schedule)
    observer.observe(canvas)
    observer.observe(sideScroll)
  } else window.addEventListener('resize', schedule)
  if (window === window.top && window.visualViewport) {
    const vv = window.visualViewport
    function align() {
      const fit = Math.abs(vv.scale - 1) < .02 && vv.height > 0 && (vv.offsetTop > 0 || vv.height < innerHeight - 1)
      const style = $('app').style
      style.height = fit ? Math.floor(vv.height)+'px' : ''
      style.position = fit ? 'fixed' : ''
      style.top = fit ? Math.max(0,vv.offsetTop)+'px' : ''
      style.width = fit ? '100%' : ''
    }
    vv.addEventListener('resize', align)
    vv.addEventListener('scroll', align)
    align()
  }
})()
