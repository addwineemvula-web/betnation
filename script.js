const SUPABASE_URL = 'https://wiqxgwaxcbwobzrcezqw.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpcXhnd2F4Y2J3b2J6cmNlenF3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzNzUzNzgsImV4cCI6MjA5Nzk1MTM3OH0.Nib48MGB8xFsU5dWIk4UwBWLRSs74rxwHurFElaBujM'
const ADMIN_PASSWORD = 'betnation123'

const client = supabase.createClient(SUPABASE_URL, SUPABASE_KEY)

async function getPredictions() {
  const { data, error } = await client
    .from('predictions')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) { console.log(error); return [] }
  return data
}

async function addPrediction() {
  const match = document.getElementById('matchInput').value
  const tip = document.getElementById('tipInput').value
  const odds = document.getElementById('oddsInput').value

  if (!match || !tip || !odds) return

  const { error } = await client
    .from('predictions')
    .insert([{ match, tip, odds, result: 'pending' }])

  if (!error) {
    document.getElementById('matchInput').value = ''
    document.getElementById('tipInput').value = ''
    document.getElementById('oddsInput').value = ''
    document.getElementById('successMsg').style.display = 'block'
    setTimeout(() => {
      document.getElementById('successMsg').style.display = 'none'
    }, 2000)
    loadAdminFeed()
  }
}

async function updateResult(id, result) {
  await client.from('predictions').update({ result }).eq('id', id)
}

async function deletePrediction(id) {
  await client.from('predictions').delete().eq('id', id)
  loadAdminFeed()
  loadFeed()
}

function checkPassword() {
  const input = document.getElementById('passwordInput').value
  if (input === ADMIN_PASSWORD) {
    document.getElementById('loginPage').style.display = 'none'
    document.getElementById('adminPage').style.display = 'flex'
    loadAdminFeed()
  } else {
    document.getElementById('loginError').style.display = 'block'
  }
}

async function loadAdminFeed() {
  const adminFeed = document.getElementById('adminFeed')
  if (!adminFeed) return
  const predictions = await getPredictions()
  adminFeed.innerHTML = ''

  predictions.forEach(p => {
    adminFeed.innerHTML += `
      <div class="admin-card">
        <div class="match">${p.match}</div>
        <div class="tip">Tip: ${p.tip}</div>
        <div class="odds">Odds: ${p.odds}</div>
        <select onchange="updateResult(${p.id}, this.value)">
          <option value="pending" ${p.result === 'pending' ? 'selected' : ''}>⏳ Pending</option>
          <option value="won" ${p.result === 'won' ? 'selected' : ''}>✅ Won</option>
          <option value="lost" ${p.result === 'lost' ? 'selected' : ''}>❌ Lost</option>
        </select>
        <button class="delete-btn" onclick="deletePrediction(${p.id})">🗑️ Delete</button>
      </div>
    `
  })
}

async function loadFeed() {
  const feed = document.getElementById('feed')
  const stats = document.getElementById('stats')
  if (!feed) return

  const predictions = await getPredictions()
  feed.innerHTML = ''

  let won = 0, lost = 0, pending = 0

  predictions.forEach(p => {
    if (p.result === 'won') won++
    else if (p.result === 'lost') lost++
    else pending++

    let resultText = ''
    let resultClass = ''

    if (p.result === 'won') { resultText = '✅ Won'; resultClass = 'result-won' }
    else if (p.result === 'lost') { resultText = '❌ Lost'; resultClass = 'result-lost' }
    else { resultText = '⏳ Pending'; resultClass = 'result-pending' }

    feed.innerHTML += `
      <div class="card">
        <div class="match">${p.match}</div>
        <div class="tip">Tip: ${p.tip}</div>
        <div class="odds">Odds: ${p.odds}</div>
        <div class="${resultClass}">${resultText}</div>
      </div>
    `
  })

  if (stats) {
    stats.innerHTML = `
      <div class="stat-box"><div class="num">${won}</div><div class="label">Won</div></div>
      <div class="stat-box"><div class="num">${lost}</div><div class="label">Lost</div></div>
      <div class="stat-box"><div class="num">${pending}</div><div class="label">Pending</div></div>
    `
  }
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js')
}
loadFeed()