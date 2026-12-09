const API_KEY = '0c015ee62e3c34c71524a6fe6f9d451b'
const BASE = 'https://api.themoviedb.org/3/movie/'
const IMG_BIG = 'https://image.tmdb.org/t/p/w1280'
const IMG_POSTER = 'https://image.tmdb.org/t/p/w500'
const IMG_FACE = 'https://image.tmdb.org/t/p/w185'

const root = document.getElementById('movie')
const status = document.getElementById('status')

const id = new URLSearchParams(window.location.search).get('id')


function el(tag, className, text) {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text !== undefined && text !== null) node.textContent = text
    return node
}

function money(n) {
    return n ? '$' + n.toLocaleString('en-US') : 'Not available'
}

function runtime(mins) {
    if (!mins) return null
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return (h ? h + 'h ' : '') + m + 'm'
}

function section(title) {
    const sec = el('section', 'detail-block')
    sec.appendChild(el('h2', null, title))
    return sec
}

function showError(message) {
    root.innerHTML = ''
    const box = el('div', 'detail-error')
    box.appendChild(el('h2', null, message))
    const back = el('a', 'btn', 'Back to movies')
    back.href = 'index.html'
    box.appendChild(back)
    root.appendChild(box)
}

if (!id || !/^\d+$/.test(id)) {
    showError('No movie selected.')
} else {
    const url = BASE + id + '?api_key=' + API_KEY + '&append_to_response=credits,reviews,videos,similar'
    fetch(url)
        .then(res => {
            if (!res.ok) throw new Error('Not found')
            return res.json()
        })
        .then(render)
        .catch(() => showError('Sorry, we could not load this movie.'))
}

function render(m) {
    document.title = m.title + ' | CinePedia'
    root.innerHTML = ''

    // ---------- Header with backdrop ----------
    const head = el('header', 'movie-head')
    if (m.backdrop_path) {
        head.style.setProperty('--backdrop', 'url(' + IMG_BIG + m.backdrop_path + ')')
        head.classList.add('has-backdrop')
    }

    const poster = el('img', 'movie-poster')
    poster.src = m.poster_path ? IMG_POSTER + m.poster_path : ''
    poster.alt = m.title + ' poster'
    if (!m.poster_path) poster.style.visibility = 'hidden'
    head.appendChild(poster)

    const info = el('div', 'movie-info')
    const year = m.release_date ? ' (' + m.release_date.slice(0, 4) + ')' : ''
    info.appendChild(el('h1', null, m.title + year))
    if (m.tagline) info.appendChild(el('p', 'tagline', m.tagline))

    const meta = el('p', 'movie-meta')
    const bits = []
    if (m.vote_average) bits.push('★ ' + m.vote_average.toFixed(1) + ' (' + m.vote_count.toLocaleString('en-US') + ' votes)')
    if (runtime(m.runtime)) bits.push(runtime(m.runtime))
    if (m.release_date) bits.push(m.release_date)
    meta.textContent = bits.join('  |  ')
    info.appendChild(meta)

    if (m.genres && m.genres.length) {
        const genres = el('div', 'genres')
        m.genres.forEach(g => genres.appendChild(el('span', null, g.name)))
        info.appendChild(genres)
    }

    info.appendChild(el('h3', null, 'Overview'))
    info.appendChild(el('p', 'overview', m.overview || 'No description available.'))

    const crew = (m.credits && m.credits.crew) || []
    const directors = crew.filter(c => c.job === 'Director').map(c => c.name)
    const writers = [...new Set(crew.filter(c => ['Writer', 'Screenplay', 'Story'].includes(c.job)).map(c => c.name))]
    if (directors.length || writers.length) {
        const crewBox = el('div', 'key-crew')
        if (directors.length) {
            const d = el('div')
            d.appendChild(el('strong', null, directors.join(', ')))
            d.appendChild(el('span', null, directors.length > 1 ? 'Directors' : 'Director'))
            crewBox.appendChild(d)
        }
        if (writers.length) {
            const w = el('div')
            w.appendChild(el('strong', null, writers.slice(0, 3).join(', ')))
            w.appendChild(el('span', null, 'Writing'))
            crewBox.appendChild(w)
        }
        info.appendChild(crewBox)
    }
    head.appendChild(info)
    root.appendChild(head)

    const body = el('div', 'movie-body')

    // ---------- Trailer ----------
    const videos = (m.videos && m.videos.results) || []
    const trailer = videos.find(v => v.site === 'YouTube' && v.type === 'Trailer') ||
                    videos.find(v => v.site === 'YouTube')
    if (trailer) {
        const sec = section('Trailer')
        const wrap = el('div', 'video-wrap')
        const frame = document.createElement('iframe')
        frame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(trailer.key)
        frame.title = m.title + ' trailer'
        frame.allow = 'accelerometer; encrypted-media; picture-in-picture'
        frame.allowFullscreen = true
        frame.loading = 'lazy'
        wrap.appendChild(frame)
        sec.appendChild(wrap)
        body.appendChild(sec)
    }

    // ---------- Cast ----------
    const cast = ((m.credits && m.credits.cast) || []).slice(0, 12)
    if (cast.length) {
        const sec = section('Top cast')
        const grid = el('div', 'cast-grid')
        cast.forEach(p => {
            const card = el('div', 'cast-card')
            if (p.profile_path) {
                const img = el('img')
                img.src = IMG_FACE + p.profile_path
                img.alt = p.name
                img.loading = 'lazy'
                card.appendChild(img)
            } else {
                card.appendChild(el('div', 'no-face', p.name.charAt(0)))
            }
            card.appendChild(el('strong', null, p.name))
            card.appendChild(el('span', null, p.character || ''))
            grid.appendChild(card)
        })
        sec.appendChild(grid)
        body.appendChild(sec)
    }

    // ---------- Facts ----------
    const sec = section('Movie facts')
    const facts = el('dl', 'facts')
    const rows = [
        ['Status', m.status],
        ['Original title', m.original_title],
        ['Original language', m.original_language ? m.original_language.toUpperCase() : null],
        ['Budget', money(m.budget)],
        ['Revenue', money(m.revenue)],
        ['Production', (m.production_companies || []).map(c => c.name).join(', ') || null],
        ['Countries', (m.production_countries || []).map(c => c.name).join(', ') || null],
        ['Spoken languages', (m.spoken_languages || []).map(l => l.english_name).join(', ') || null]
    ]
    rows.forEach(([k, v]) => {
        if (!v) return
        const row = el('div')
        row.appendChild(el('dt', null, k))
        row.appendChild(el('dd', null, v))
        facts.appendChild(row)
    })
    sec.appendChild(facts)
    if (m.homepage) {
        const site = el('a', 'ext-link', 'Official website')
        site.href = m.homepage
        site.target = '_blank'
        site.rel = 'noopener noreferrer'
        sec.appendChild(site)
    }
    body.appendChild(sec)

    // ---------- Reviews ----------
    const reviews = ((m.reviews && m.reviews.results) || []).slice(0, 6)
    const revSec = section('Reviews')
    if (!reviews.length) {
        revSec.appendChild(el('p', 'muted', 'No reviews yet for this movie.'))
    } else {
        reviews.forEach(r => {
            const card = el('article', 'review')
            const top = el('div', 'review-top')
            top.appendChild(el('strong', null, r.author_details && r.author_details.name ? r.author_details.name : r.author))
            const rate = r.author_details && r.author_details.rating
            if (rate) top.appendChild(el('span', 'review-rating', '★ ' + rate + '/10'))
            if (r.created_at) top.appendChild(el('span', 'review-date', r.created_at.slice(0, 10)))
            card.appendChild(top)

            const text = el('p', 'review-text', r.content)
            card.appendChild(text)
            if (r.content.length > 450) {
                text.classList.add('clamped')
                const btn = el('button', 'link-btn', 'Read more')
                btn.type = 'button'
                btn.addEventListener('click', () => {
                    const open = text.classList.toggle('clamped')
                    btn.textContent = open ? 'Read more' : 'Show less'
                })
                card.appendChild(btn)
            }
            revSec.appendChild(card)
        })
    }
    body.appendChild(revSec)

    // ---------- Similar movies ----------
    const similar = ((m.similar && m.similar.results) || []).filter(s => s.poster_path).slice(0, 8)
    if (similar.length) {
        const simSec = section('You might also like')
        const row = el('div', 'similar-row')
        similar.forEach(s => {
            const a = el('a', 'similar-card')
            a.href = 'movie.html?id=' + s.id
            const img = el('img')
            img.src = IMG_FACE + s.poster_path
            img.alt = s.title
            img.loading = 'lazy'
            a.appendChild(img)
            a.appendChild(el('span', null, s.title))
            row.appendChild(a)
        })
        simSec.appendChild(row)
        body.appendChild(simSec)
    }

    const back = el('a', 'btn back-btn', 'Back to movies')
    back.href = 'index.html'
    body.appendChild(back)

    root.appendChild(body)
}
