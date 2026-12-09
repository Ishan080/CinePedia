
const form = document.getElementById('feedbackForm')
const thanks = document.getElementById('thanks')
const stars = document.querySelectorAll('#stars input')
const stubStars = document.getElementById('stubStars')
const stubLabel = document.getElementById('stubLabel')
const stubNo = document.getElementById('stubNo')
const ratingError = document.getElementById('ratingError')
const review = document.getElementById('review')
const count = document.getElementById('count')

const LABELS = ['Walked out', 'Not great', 'Decent', 'Good show', 'Standing ovation']

function paintStars(value) {
    document.querySelectorAll('#stars label').forEach((label, i) => {
        label.classList.toggle('on', i < value)
    })
    stubStars.textContent = '★'.repeat(value) + '☆'.repeat(5 - value)
    stubLabel.textContent = value ? LABELS[value - 1] : 'Not rated yet'
}

stars.forEach(star => {
    star.addEventListener('change', () => {
        paintStars(Number(star.value))
        ratingError.hidden = true
    })
})

review.addEventListener('input', () => {
    count.textContent = review.value.length + ' / 300'
})

function checked(name) {
    return [...form.querySelectorAll('input[name="' + name + '"]:checked')].map(i => i.value)
}

form.addEventListener('submit', (e) => {
    e.preventDefault()

    const rating = checked('rating')[0]
    if (!rating) {
        ratingError.hidden = false
        document.getElementById('stars').scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
    }

    const name = form.name.value.trim()
    const genres = checked('genre')
    const search = checked('search')[0]

    // Front-end only: log the data. Connect this to a backend later to store it.
    console.log({
        rating: Number(rating),
        purpose: checked('purpose'),
        search: search || null,
        genres,
        review: review.value.trim(),
        name,
        email: form.email.value.trim()
    })

    document.getElementById('thanksName').textContent = name ? ', ' + name : ''

    const summary = document.getElementById('summary')
    summary.innerHTML = ''
    const items = ['Rating: ' + LABELS[rating - 1]]
    if (search) items.push('Search: ' + search)
    if (genres.length) items.push('More of: ' + genres.join(', '))
    items.forEach(text => {
        const li = document.createElement('li')
        li.textContent = text
        summary.appendChild(li)
    })

    stubNo.textContent = 'No. MS-' + String(Math.floor(Math.random() * 90000) + 10000)

    form.hidden = true
    thanks.hidden = false
    thanks.scrollIntoView({ behavior: 'smooth', block: 'start' })
})
